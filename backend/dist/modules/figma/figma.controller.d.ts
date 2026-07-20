import { FigmaService } from "./figma.service";
declare class FetchMetadataDto {
    url: string;
}
declare class ValidateUrlDto {
    url: string;
}
export declare class FigmaController {
    private readonly figma;
    constructor(figma: FigmaService);
    fetchMetadata(dto: FetchMetadataDto): Promise<import("./figma.service").FigmaMetadata>;
    validateUrl(dto: ValidateUrlDto): {
        valid: boolean;
        reason?: string;
    };
}
export {};
