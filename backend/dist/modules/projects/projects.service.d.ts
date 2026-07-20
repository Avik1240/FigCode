import { PrismaService } from "../../common/database/prisma.service";
export declare class ProjectsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    list(userId: string, page?: number, limit?: number): Promise<{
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
    get(id: string, userId: string): Promise<{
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
    delete(id: string, userId: string): Promise<{
        message: string;
    }>;
    getVersions(id: string, userId: string): Promise<{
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
