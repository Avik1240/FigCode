import { WorkerHost } from "@nestjs/bullmq";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Job } from "bullmq";
import { PrismaService } from "../../common/database/prisma.service";
import { FigmaService } from "../figma/figma.service";
import { AiService } from "../ai/ai.service";
import { StorageService } from "./storage.service";
export interface GenerationJobData {
    generationId: string;
    projectId: string;
    figmaUrl: string;
    framework: string;
    styling: string;
    animation: string;
    icons: string;
    charts: string;
    state: string;
    forms: string;
    componentOptions: Record<string, boolean>;
    userPrompt?: string;
}
export declare class GenerationProcessor extends WorkerHost {
    private readonly prisma;
    private readonly figma;
    private readonly ai;
    private readonly storage;
    private readonly events;
    private readonly logger;
    constructor(prisma: PrismaService, figma: FigmaService, ai: AiService, storage: StorageService, events: EventEmitter2);
    process(job: Job<GenerationJobData>): Promise<void>;
    private createZip;
}
