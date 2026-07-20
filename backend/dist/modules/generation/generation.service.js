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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var GenerationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GenerationService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const prisma_service_1 = require("../../common/database/prisma.service");
const figma_service_1 = require("../figma/figma.service");
const storage_service_1 = require("./storage.service");
const simple_git_1 = require("simple-git");
const fs = require("fs/promises");
const path = require("path");
const os = require("os");
let GenerationService = GenerationService_1 = class GenerationService {
    constructor(prisma, figma, storage, queue) {
        this.prisma = prisma;
        this.figma = figma;
        this.storage = storage;
        this.queue = queue;
        this.logger = new common_1.Logger(GenerationService_1.name);
        Promise.all([
            this.queue.clean(0, 1000, "failed"),
            this.queue.clean(0, 1000, "delayed"),
        ]).catch(() => { });
    }
    async start(dto, userId) {
        const metadata = dto.metadata
            ? dto.metadata
            : await this.figma.fetchMetadata(dto.figmaUrl);
        const project = await this.prisma.project.create({
            data: {
                userId,
                name: metadata.name,
                figmaUrl: dto.figmaUrl,
                figmaFileKey: metadata.fileKey,
                thumbnailUrl: metadata.thumbnailUrl,
                framework: dto.stack.framework,
                styling: dto.stack.styling,
                animation: dto.stack.animation,
                iconLib: dto.stack.icons,
                charts: dto.stack.charts,
                stateLib: dto.stack.state,
                formLib: dto.stack.forms,
                prompt: dto.prompt,
            },
        });
        const generation = await this.prisma.generation.create({
            data: {
                projectId: project.id,
                status: "QUEUED",
                figmaMetadata: metadata,
                componentOptions: dto.options,
            },
        });
        await this.queue.add("generate", {
            generationId: generation.id,
            projectId: project.id,
            figmaUrl: dto.figmaUrl,
            ...dto.stack,
            componentOptions: dto.options,
            userPrompt: dto.prompt,
        }, {
            removeOnComplete: 100,
            removeOnFail: 50,
        });
        return { id: generation.id, projectId: project.id };
    }
    async getStatus(id, userId) {
        const gen = await this.findAndAuthorize(id, userId);
        const scores = gen.project.pixelAccuracy ? {
            pixelAccuracy: gen.project.pixelAccuracy,
            accessibility: gen.project.accessScore ?? 0,
            performance: gen.project.perfScore ?? 0,
            codeQuality: gen.project.codeScore ?? 0,
        } : undefined;
        return {
            id: gen.id,
            status: gen.status.toLowerCase(),
            stage: gen.stage?.toLowerCase() ?? "queued",
            progress: gen.progress,
            error: gen.errorMessage,
            downloadUrl: gen.downloadUrl,
            scores,
            tokenUsage: {
                inputTokens: gen.inputTokens,
                outputTokens: gen.outputTokens,
                totalCost: gen.costUsd,
            },
            createdAt: gen.createdAt,
            completedAt: gen.completedAt,
        };
    }
    async getFiles(id, userId) {
        const gen = await this.findAndAuthorize(id, userId);
        const files = await this.prisma.generatedFile.findMany({
            where: { generationId: id },
            orderBy: { path: "asc" },
            select: { path: true, content: true, language: true, sizeBytes: true },
        });
        return {
            generationId: id,
            files: files.map((f) => ({
                path: f.path,
                content: f.content,
                language: f.language,
                size: f.sizeBytes,
            })),
            scores: gen.project.pixelAccuracy ? {
                pixelAccuracy: gen.project.pixelAccuracy,
                accessibility: gen.project.accessScore ?? 0,
                performance: gen.project.perfScore ?? 0,
                codeQuality: gen.project.codeScore ?? 0,
            } : undefined,
        };
    }
    async getDownloadStream(id, userId) {
        const gen = await this.findAndAuthorize(id, userId);
        if (!gen.downloadUrl)
            throw new common_1.NotFoundException("Download not ready yet");
        const stream = await this.storage.getDownloadStream(gen.downloadUrl);
        const filename = `${gen.project.name.replace(/[^a-zA-Z0-9-]/g, "-")}-${id.slice(0, 8)}.zip`;
        return { stream, filename };
    }
    async regenerateSection(id, dto, userId) {
        await this.findAndAuthorize(id, userId);
        await this.queue.add("regenerate-section", { generationId: id, section: dto.section, prompt: dto.prompt }, { attempts: 2, backoff: { type: "fixed", delay: 2000 } });
        return { message: "Section queued for regeneration" };
    }
    async exportToGithub(id, dto, userId) {
        const gen = await this.findAndAuthorize(id, userId);
        const files = await this.prisma.generatedFile.findMany({ where: { generationId: id } });
        const tmpDir = path.join(os.tmpdir(), `f2c-${id}`);
        await fs.mkdir(tmpDir, { recursive: true });
        try {
            for (const f of files) {
                const filePath = path.join(tmpDir, f.path);
                await fs.mkdir(path.dirname(filePath), { recursive: true });
                await fs.writeFile(filePath, f.content, "utf8");
            }
            const git = (0, simple_git_1.default)(tmpDir);
            await git.init();
            await git.addConfig("user.email", "figma2code@ai.com");
            await git.addConfig("user.name", "Figma2Code AI");
            await git.add(".");
            await git.commit(`Initial commit: ${gen.project.name} (generated by Figma2Code AI)`);
            return {
                message: "Repository initialized and ready to push",
                localPath: tmpDir,
                repoName: dto.repoName,
                commitHash: (await git.log()).latest?.hash ?? "",
            };
        }
        finally {
            fs.rm(tmpDir, { recursive: true, force: true }).catch(() => { });
        }
    }
    async findAndAuthorize(id, userId) {
        const gen = await this.prisma.generation.findUnique({
            where: { id },
            include: { project: true },
        });
        if (!gen)
            throw new common_1.NotFoundException(`Generation ${id} not found`);
        if (gen.project.userId !== userId)
            throw new common_1.ForbiddenException("Access denied");
        return gen;
    }
};
exports.GenerationService = GenerationService;
exports.GenerationService = GenerationService = GenerationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, bullmq_1.InjectQueue)("generation")),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        figma_service_1.FigmaService,
        storage_service_1.StorageService,
        bullmq_2.Queue])
], GenerationService);
//# sourceMappingURL=generation.service.js.map