import { StreamableFile } from "@nestjs/common";
import { Response } from "express";
import { GenerationService } from "./generation.service";
import { StartGenerationDto } from "./dto/start-generation.dto";
import { RegenerateSectionDto } from "./dto/regenerate-section.dto";
import { ExportGithubDto } from "./dto/export-github.dto";
import type { User } from "@prisma/client";
export declare class GenerationController {
    private readonly service;
    constructor(service: GenerationService);
    start(dto: StartGenerationDto, user: User): Promise<{
        id: string;
        projectId: string;
    }>;
    getStatus(id: string, user: User): Promise<{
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
    getFiles(id: string, user: User): Promise<{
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
    download(id: string, user: User, res: Response): Promise<StreamableFile>;
    regenerate(id: string, dto: RegenerateSectionDto, user: User): Promise<{
        message: string;
    }>;
    exportGithub(id: string, dto: ExportGithubDto, user: User): Promise<{
        message: string;
        localPath: string;
        repoName: string;
        commitHash: string;
    }>;
}
