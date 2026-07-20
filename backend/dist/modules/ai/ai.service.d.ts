import { ConfigService } from "@nestjs/config";
import type { DesignSystem, FigmaDesignData } from "../figma/figma.service";
export interface GeneratedFile {
    path: string;
    content: string;
    language: string;
    size: number;
}
export interface GenerationPayload {
    figmaData: FigmaDesignData;
    designSystem: DesignSystem;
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
export interface GenerationOutput {
    files: GeneratedFile[];
    tokenUsage: {
        inputTokens: number;
        outputTokens: number;
        cost: number;
    };
    reviewReport: ReviewReport;
}
export interface ReviewReport {
    pixelAccuracy: number;
    accessibility: number;
    performance: number;
    codeQuality: number;
    issues: ReviewIssue[];
}
export interface ReviewIssue {
    severity: "error" | "warning" | "info";
    file: string;
    message: string;
}
export declare class AiService {
    private readonly cfg;
    private readonly logger;
    private readonly model;
    constructor(cfg: ConfigService);
    generateCode(payload: GenerationPayload, onProgress?: (stage: string, pct: number, msg: string) => void): Promise<GenerationOutput>;
    private generateTemplateFallback;
    private localReview;
    private callGemini;
    private buildTokenPrompt;
    private selfReview;
    private buildFixPrompt;
    private parseReviewReport;
    private parseFiles;
    private detectLang;
}
