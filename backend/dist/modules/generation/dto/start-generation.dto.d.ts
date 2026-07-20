export declare class TechStackDto {
    framework: string;
    styling: string;
    animation: string;
    icons: string;
    charts?: string;
    state?: string;
    forms?: string;
}
export declare class StartGenerationDto {
    figmaUrl: string;
    stack: TechStackDto;
    options?: Record<string, boolean>;
    prompt?: string;
    metadata?: Record<string, unknown>;
}
