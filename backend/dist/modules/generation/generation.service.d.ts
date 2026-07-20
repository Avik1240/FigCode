import { Queue } from "bullmq";
import { PrismaService } from "../../common/database/prisma.service";
import { FigmaService } from "../figma/figma.service";
import { StorageService } from "./storage.service";
import { StartGenerationDto } from "./dto/start-generation.dto";
import { RegenerateSectionDto } from "./dto/regenerate-section.dto";
import { ExportGithubDto } from "./dto/export-github.dto";
export declare class GenerationService {
    private readonly prisma;
    private readonly figma;
    private readonly storage;
    private readonly queue;
    private readonly logger;
    constructor(prisma: PrismaService, figma: FigmaService, storage: StorageService, queue: Queue);
    start(dto: StartGenerationDto, userId: string): Promise<{
        id: string;
        projectId: string;
    }>;
    getStatus(id: string, userId: string): Promise<{
        id: string;
        status: string;
        stage: string;
        progress: number;
        error: string | null;
        downloadUrl: string | null;
        scores: {
            pixelAccuracy: number;
            accessibility: number;
            performance: number;
            codeQuality: number;
        } | undefined;
        tokenUsage: {
            inputTokens: number;
            outputTokens: number;
            totalCost: number;
        };
        createdAt: Date;
        completedAt: Date | null;
    }>;
    getFiles(id: string, userId: string): Promise<{
        generationId: string;
        files: {
            path: string;
            content: string;
            language: string;
            size: number;
        }[];
        scores: {
            pixelAccuracy: number;
            accessibility: number;
            performance: number;
            codeQuality: number;
        } | undefined;
    }>;
    getDownloadStream(id: string, userId: string): Promise<{
        stream: import("stream").Readable;
        filename: string;
    }>;
    regenerateSection(id: string, dto: RegenerateSectionDto, userId: string): Promise<{
        message: string;
    }>;
    exportToGithub(id: string, dto: ExportGithubDto, userId: string): Promise<{
        message: string;
        localPath: string;
        repoName: string;
        commitHash: string;
    }>;
    private findAndAuthorize;
}
