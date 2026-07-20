import {
  Injectable, NotFoundException, ForbiddenException, Logger,
} from "@nestjs/common";
import { InjectQueue }    from "@nestjs/bullmq";
import { Queue }          from "bullmq";
import { PrismaService }  from "../../common/database/prisma.service";
import { FigmaService }   from "../figma/figma.service";
import { StorageService } from "./storage.service";
import { StartGenerationDto }   from "./dto/start-generation.dto";
import { RegenerateSectionDto } from "./dto/regenerate-section.dto";
import { ExportGithubDto }      from "./dto/export-github.dto";
import simpleGit               from "simple-git";
import * as fs                 from "fs/promises";
import * as path               from "path";
import * as os                 from "os";

@Injectable()
export class GenerationService {
  private readonly logger = new Logger(GenerationService.name);

  constructor(
    private readonly prisma:   PrismaService,
    private readonly figma:    FigmaService,
    private readonly storage:  StorageService,
    @InjectQueue("generation") private readonly queue: Queue,
  ) {
    // Drain stale failed/delayed jobs left over from previous crashes
    // Runs once on startup — fire-and-forget
    Promise.all([
      this.queue.clean(0, 1000, "failed"),
      this.queue.clean(0, 1000, "delayed"),
    ]).catch(() => { /* ignore */ });
  }

  /* ─── Start generation ─── */
  async start(dto: StartGenerationDto, userId: string) {
    // Use pre-fetched metadata if provided (avoids redundant Figma API call)
    const metadata = dto.metadata
      ? (dto.metadata as unknown as Awaited<ReturnType<typeof this.figma.fetchMetadata>>)
      : await this.figma.fetchMetadata(dto.figmaUrl);

    // Create project
    const project = await this.prisma.project.create({
      data: {
        userId,
        name:        metadata.name,
        figmaUrl:    dto.figmaUrl,
        figmaFileKey:metadata.fileKey,
        thumbnailUrl:metadata.thumbnailUrl,
        framework:   dto.stack.framework,
        styling:     dto.stack.styling,
        animation:   dto.stack.animation,
        iconLib:     dto.stack.icons,
        charts:      dto.stack.charts,
        stateLib:    dto.stack.state,
        formLib:     dto.stack.forms,
        prompt:      dto.prompt,
      },
    });

    // Create generation record
    const generation = await this.prisma.generation.create({
      data: {
        projectId:       project.id,
        status:          "QUEUED",
        figmaMetadata:   metadata as never,
        componentOptions:dto.options as never,
      },
    });

    // Enqueue the job
    await this.queue.add(
      "generate",
      {
        generationId:    generation.id,
        projectId:       project.id,
        figmaUrl:        dto.figmaUrl,
        ...dto.stack,
        componentOptions:dto.options,
        userPrompt:      dto.prompt,
      },
      {
        removeOnComplete: 100,
        removeOnFail:     50,
        // attempts is controlled by the module default (1) — no auto-retry.
        // fetchDesignData has its own 429 backoff inside the worker.
      }
    );

    return { id: generation.id, projectId: project.id };
  }

  /* ─── Get status ─── */
  async getStatus(id: string, userId: string) {
    const gen = await this.findAndAuthorize(id, userId);
    const scores = gen.project.pixelAccuracy ? {
      pixelAccuracy: gen.project.pixelAccuracy,
      accessibility: gen.project.accessScore ?? 0,
      performance:   gen.project.perfScore   ?? 0,
      codeQuality:   gen.project.codeScore   ?? 0,
    } : undefined;

    return {
      id:          gen.id,
      status:      gen.status.toLowerCase(),
      stage:       gen.stage?.toLowerCase() ?? "queued",
      progress:    gen.progress,
      error:       gen.errorMessage,
      downloadUrl: gen.downloadUrl,
      scores,
      tokenUsage: {
        inputTokens:  gen.inputTokens,
        outputTokens: gen.outputTokens,
        totalCost:    gen.costUsd,
      },
      createdAt:   gen.createdAt,
      completedAt: gen.completedAt,
    };
  }

  /* ─── Get files ─── */
  async getFiles(id: string, userId: string) {
    const gen = await this.findAndAuthorize(id, userId);

    const files = await this.prisma.generatedFile.findMany({
      where:   { generationId: id },
      orderBy: { path: "asc" },
      select:  { path: true, content: true, language: true, sizeBytes: true },
    });

    return {
      generationId: id,
      files: files.map((f) => ({
        path:     f.path,
        content:  f.content,
        language: f.language,
        size:     f.sizeBytes,
      })),
      scores: gen.project.pixelAccuracy ? {
        pixelAccuracy: gen.project.pixelAccuracy,
        accessibility: gen.project.accessScore ?? 0,
        performance:   gen.project.perfScore   ?? 0,
        codeQuality:   gen.project.codeScore   ?? 0,
      } : undefined,
    };
  }

  /* ─── Download stream ─── */
  async getDownloadStream(id: string, userId: string) {
    const gen = await this.findAndAuthorize(id, userId);
    if (!gen.downloadUrl) throw new NotFoundException("Download not ready yet");

    const stream   = await this.storage.getDownloadStream(gen.downloadUrl);
    const filename = `${gen.project.name.replace(/[^a-zA-Z0-9-]/g, "-")}-${id.slice(0, 8)}.zip`;

    return { stream, filename };
  }

  /* ─── Regenerate section ─── */
  async regenerateSection(id: string, dto: RegenerateSectionDto, userId: string) {
    await this.findAndAuthorize(id, userId);

    // Queue a targeted regeneration job
    await this.queue.add(
      "regenerate-section",
      { generationId: id, section: dto.section, prompt: dto.prompt },
      { attempts: 2, backoff: { type: "fixed", delay: 2000 } }
    );

    return { message: "Section queued for regeneration" };
  }

  /* ─── Export to GitHub ─── */
  async exportToGithub(id: string, dto: ExportGithubDto, userId: string) {
    const gen = await this.findAndAuthorize(id, userId);
    const files = await this.prisma.generatedFile.findMany({ where: { generationId: id } });

    const tmpDir = path.join(os.tmpdir(), `f2c-${id}`);
    await fs.mkdir(tmpDir, { recursive: true });

    try {
      // Write files to temp dir
      for (const f of files) {
        const filePath = path.join(tmpDir, f.path);
        await fs.mkdir(path.dirname(filePath), { recursive: true });
        await fs.writeFile(filePath, f.content, "utf8");
      }

      const git = simpleGit(tmpDir);
      await git.init();
      await git.addConfig("user.email", "figma2code@ai.com");
      await git.addConfig("user.name",  "Figma2Code AI");
      await git.add(".");
      await git.commit(`Initial commit: ${gen.project.name} (generated by Figma2Code AI)`);

      // Note: actual GitHub push would require user's GitHub token (OAuth)
      return {
        message:    "Repository initialized and ready to push",
        localPath:  tmpDir,
        repoName:   dto.repoName,
        commitHash: (await git.log()).latest?.hash ?? "",
      };
    } finally {
      // Clean up in background
      fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  /* ─── Helper: find & authorize ─── */
  private async findAndAuthorize(id: string, userId: string) {
    const gen = await this.prisma.generation.findUnique({
      where:   { id },
      include: { project: true },
    });

    if (!gen)                          throw new NotFoundException(`Generation ${id} not found`);
    if (gen.project.userId !== userId) throw new ForbiddenException("Access denied");

    return gen;
  }
}
