import { ProjectsService } from "./projects.service";
import type { User } from "@prisma/client";
export declare class ProjectsController {
    private readonly service;
    constructor(service: ProjectsService);
    list(user: User, page: number, limit: number): Promise<{
        data: ({
            generations: {
                id: string;
                status: import(".prisma/client").$Enums.GenerationStatus;
                downloadUrl: string | null;
                completedAt: Date | null;
            }[];
        } & {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            thumbnailUrl: string | null;
            framework: string;
            styling: string;
            animation: string;
            charts: string | null;
            figmaUrl: string;
            prompt: string | null;
            figmaFileKey: string | null;
            iconLib: string | null;
            stateLib: string | null;
            formLib: string | null;
            pixelAccuracy: number | null;
            accessScore: number | null;
            perfScore: number | null;
            codeScore: number | null;
            userId: string;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    }>;
    get(id: string, user: User): Promise<{
        generations: {
            id: string;
            createdAt: Date;
            status: import(".prisma/client").$Enums.GenerationStatus;
            downloadUrl: string | null;
            inputTokens: number;
            outputTokens: number;
            costUsd: number;
            completedAt: Date | null;
        }[];
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        thumbnailUrl: string | null;
        framework: string;
        styling: string;
        animation: string;
        charts: string | null;
        figmaUrl: string;
        prompt: string | null;
        figmaFileKey: string | null;
        iconLib: string | null;
        stateLib: string | null;
        formLib: string | null;
        pixelAccuracy: number | null;
        accessScore: number | null;
        perfScore: number | null;
        codeScore: number | null;
        userId: string;
    }>;
    delete(id: string, user: User): Promise<{
        message: string;
    }>;
    versions(id: string, user: User): Promise<{
        id: string;
        createdAt: Date;
        pixelAccuracy: number | null;
        accessScore: number | null;
        perfScore: number | null;
        codeScore: number | null;
        downloadUrl: string;
        projectId: string;
        versionNum: number;
    }[]>;
}
