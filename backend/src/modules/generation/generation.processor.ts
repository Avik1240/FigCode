import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger }                from "@nestjs/common";
import { EventEmitter2 }         from "@nestjs/event-emitter";
import { Job }                   from "bullmq";
import { PrismaService }         from "../../common/database/prisma.service";
import { FigmaService }          from "../figma/figma.service";
import { AiService }             from "../ai/ai.service";
import { StorageService }        from "./storage.service";
import { GenerationStatus }      from "@prisma/client";
import archiver = require("archiver");
import { Writable, PassThrough } from "stream";

export interface GenerationJobData {
  generationId: string;
  projectId:    string;
  figmaUrl:     string;
  framework:    string;
  styling:      string;
  animation:    string;
  icons:        string;
  charts:       string;
  state:        string;
  forms:        string;
  componentOptions: Record<string, boolean>;
  userPrompt?:  string;
}

@Processor("generation")
export class GenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(GenerationProcessor.name);

  constructor(
    private readonly prisma:   PrismaService,
    private readonly figma:    FigmaService,
    private readonly ai:       AiService,
    private readonly storage:  StorageService,
    private readonly events:   EventEmitter2,
  ) {
    super();
  }

  async process(job: Job<GenerationJobData>): Promise<void> {
    const { generationId } = job.data;
    this.logger.log(`Processing generation ${generationId}`);

    const emit = async (stage: GenerationStatus, pct: number, msg: string) => {
      await this.prisma.generation.update({
        where: { id: generationId },
        data:  { status: stage, stage: stage, progress: pct },
      });

      await this.prisma.generationLog.create({
        data: { generationId, level: "info", message: msg },
      });

      // Notify via WebSocket — fire NestJS EventEmitter so the gateway can broadcast
      this.events.emit("generation.progress", { generationId, stage, progress: pct, message: msg });
      job.updateProgress({ stage, progress: pct, message: msg });
    };

    try {
      // ── Stage 1: Reading Figma ──
      await emit("READING_FIGMA", 10, "Connecting to Figma API…");
      const figmaData = await this.figma.fetchDesignData(
        this.figma.extractFileKey(job.data.figmaUrl)
      );

      // ── Stage 2: Design system ──
      await emit("EXTRACTING_DESIGN_SYSTEM", 22, "Extracting design system tokens…");
      const designSystem = this.figma.extractDesignSystem(figmaData);

      // ── Stage 3: Detect components ──
      await emit("DETECTING_COMPONENTS", 38, "Detecting component types…");
      // (Integrated into AI generation)

      // ── Stage 4: Build structure ──
      await emit("BUILDING_STRUCTURE", 52, "Planning responsive structure…");

      // ── Stage 5: Generate code ──
      await emit("GENERATING_CODE", 55, "Generating code with Claude AI…");

      const output = await this.ai.generateCode(
        {
          figmaData,
          designSystem,
          framework:        job.data.framework,
          styling:          job.data.styling,
          animation:        job.data.animation,
          icons:            job.data.icons,
          charts:           job.data.charts,
          state:            job.data.state,
          forms:            job.data.forms,
          componentOptions: job.data.componentOptions,
          userPrompt:       job.data.userPrompt,
        },
        async (stage, pct, msg) => {
          await emit(stage.toUpperCase() as GenerationStatus, pct, msg);
        }
      );

      // ── Stage 6: Optimize ──
      await emit("OPTIMIZING_ASSETS", 80, "Optimizing and validating…");

      // Save generated files to DB
      await this.prisma.generatedFile.createMany({
        data: output.files.map((f) => ({
          generationId,
          path:     f.path,
          content:  f.content,
          language: f.language,
          sizeBytes:f.size,
        })),
      });

      // ── Stage 7: Create project zip ──
      await emit("CREATING_PROJECT", 90, "Creating project archive…");
      const zipBuffer = await this.createZip(output.files);

      // ── Stage 8: Upload to S3 ──
      await emit("PACKAGING", 96, "Uploading to storage…");
      const downloadUrl = await this.storage.uploadZip(generationId, zipBuffer);

      // ── Complete ──
      const review = output.reviewReport;
      await this.prisma.generation.update({
        where: { id: generationId },
        data: {
          status:      "COMPLETED",
          stage:       "COMPLETED",
          progress:    100,
          downloadUrl,
          completedAt: new Date(),
          inputTokens:  output.tokenUsage.inputTokens,
          outputTokens: output.tokenUsage.outputTokens,
          costUsd:      output.tokenUsage.cost,
        },
      });

      // Update project scores
      await this.prisma.project.update({
        where: { id: job.data.projectId },
        data: {
          pixelAccuracy: review.pixelAccuracy,
          accessScore:   review.accessibility,
          perfScore:     review.performance,
          codeScore:     review.codeQuality,
        },
      });

      this.logger.log(`Generation ${generationId} completed successfully`);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Generation ${generationId} failed: ${msg}`);

      await this.prisma.generation.update({
        where: { id: generationId },
        data: {
          status:       "FAILED",
          errorMessage: msg,
        },
      });

      throw error; // BullMQ will handle retry
    }
  }

  /* ─── Create ZIP archive ─── */
  private async createZip(files: { path: string; content: string }[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const archive = archiver("zip", { zlib: { level: 9 } });
      const chunks:   Buffer[] = [];
      const passthrough = new PassThrough();

      passthrough.on("data",  (c: Buffer) => chunks.push(c));
      passthrough.on("end",   () => resolve(Buffer.concat(chunks)));
      passthrough.on("error", reject);

      archive.pipe(passthrough);
      archive.on("error", reject);

      for (const file of files) {
        archive.append(file.content, { name: file.path });
      }

      archive.finalize();
    });
  }
}
