"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GenerationProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const prisma_service_1 = require("../../common/database/prisma.service");
const figma_service_1 = require("../figma/figma.service");
const ai_service_1 = require("../ai/ai.service");
const storage_service_1 = require("./storage.service");
const archiver = require("archiver");
const stream_1 = require("stream");
let GenerationProcessor = GenerationProcessor_1 = class GenerationProcessor extends bullmq_1.WorkerHost {
    constructor(prisma, figma, ai, storage, events) {
        super();
        this.prisma = prisma;
        this.figma = figma;
        this.ai = ai;
        this.storage = storage;
        this.events = events;
        this.logger = new common_1.Logger(GenerationProcessor_1.name);
    }
    async process(job) {
        const { generationId } = job.data;
        this.logger.log(`Processing generation ${generationId}`);
        const emit = async (stage, pct, msg) => {
            await this.prisma.generation.update({
                where: { id: generationId },
                data: { status: stage, stage: stage, progress: pct },
            });
            await this.prisma.generationLog.create({
                data: { generationId, level: "info", message: msg },
            });
            this.events.emit("generation.progress", { generationId, stage, progress: pct, message: msg });
            job.updateProgress({ stage, progress: pct, message: msg });
        };
        try {
            await emit("READING_FIGMA", 10, "Connecting to Figma API…");
            const figmaData = await this.figma.fetchDesignData(this.figma.extractFileKey(job.data.figmaUrl));
            await emit("EXTRACTING_DESIGN_SYSTEM", 22, "Extracting design system tokens…");
            const designSystem = this.figma.extractDesignSystem(figmaData);
            await emit("DETECTING_COMPONENTS", 38, "Detecting component types…");
            await emit("BUILDING_STRUCTURE", 52, "Planning responsive structure…");
            await emit("GENERATING_CODE", 55, "Generating code with Claude AI…");
            const output = await this.ai.generateCode({
                figmaData,
                designSystem,
                framework: job.data.framework,
                styling: job.data.styling,
                animation: job.data.animation,
                icons: job.data.icons,
                charts: job.data.charts,
                state: job.data.state,
                forms: job.data.forms,
                componentOptions: job.data.componentOptions,
                userPrompt: job.data.userPrompt,
            }, async (stage, pct, msg) => {
                await emit(stage.toUpperCase(), pct, msg);
            });
            await emit("OPTIMIZING_ASSETS", 80, "Optimizing and validating…");
            await this.prisma.generatedFile.createMany({
                data: output.files.map((f) => ({
                    generationId,
                    path: f.path,
                    content: f.content,
                    language: f.language,
                    sizeBytes: f.size,
                })),
            });
            await emit("CREATING_PROJECT", 90, "Creating project archive…");
            const zipBuffer = await this.createZip(output.files);
            await emit("PACKAGING", 96, "Uploading to storage…");
            const downloadUrl = await this.storage.uploadZip(generationId, zipBuffer);
            const review = output.reviewReport;
            await this.prisma.generation.update({
                where: { id: generationId },
                data: {
                    status: "COMPLETED",
                    stage: "COMPLETED",
                    progress: 100,
                    downloadUrl,
                    completedAt: new Date(),
                    inputTokens: output.tokenUsage.inputTokens,
                    outputTokens: output.tokenUsage.outputTokens,
                    costUsd: output.tokenUsage.cost,
                },
            });
            await this.prisma.project.update({
                where: { id: job.data.projectId },
                data: {
                    pixelAccuracy: review.pixelAccuracy,
                    accessScore: review.accessibility,
                    perfScore: review.performance,
                    codeScore: review.codeQuality,
                },
            });
            this.logger.log(`Generation ${generationId} completed successfully`);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : "Unknown error";
            this.logger.error(`Generation ${generationId} failed: ${msg}`);
            await this.prisma.generation.update({
                where: { id: generationId },
                data: {
                    status: "FAILED",
                    errorMessage: msg,
                },
            });
            throw error;
        }
    }
    async createZip(files) {
        return new Promise((resolve, reject) => {
            const archive = archiver("zip", { zlib: { level: 9 } });
            const chunks = [];
            const passthrough = new stream_1.PassThrough();
            passthrough.on("data", (c) => chunks.push(c));
            passthrough.on("end", () => resolve(Buffer.concat(chunks)));
            passthrough.on("error", reject);
            archive.pipe(passthrough);
            archive.on("error", reject);
            for (const file of files) {
                archive.append(file.content, { name: file.path });
            }
            archive.finalize();
        });
    }
};
exports.GenerationProcessor = GenerationProcessor;
exports.GenerationProcessor = GenerationProcessor = GenerationProcessor_1 = __decorate([
    (0, bullmq_1.Processor)("generation"),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        figma_service_1.FigmaService,
        ai_service_1.AiService,
        storage_service_1.StorageService,
        event_emitter_1.EventEmitter2])
], GenerationProcessor);
//# sourceMappingURL=generation.processor.js.map