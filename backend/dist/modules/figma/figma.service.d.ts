import { ConfigService } from "@nestjs/config";
export interface FigmaFrame {
    id: string;
    name: string;
    width: number;
    height: number;
    thumbnail?: string;
}
export interface FigmaMetadata {
    fileKey: string;
    name: string;
    thumbnailUrl: string;
    lastModified: string;
    version: string;
    frameCount: number;
    componentCount: number;
    frames: FigmaFrame[];
}
export interface FigmaDesignData {
    document: FigmaNode;
    styles: Record<string, FigmaStyle>;
    components: Record<string, FigmaComponent>;
}
export interface FigmaNode {
    id: string;
    name: string;
    type: string;
    children?: FigmaNode[];
    fills?: FigmaPaint[];
    strokes?: FigmaPaint[];
    effects?: FigmaEffect[];
    style?: FigmaTextStyle;
    absoluteBoundingBox?: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    paddingLeft?: number;
    paddingRight?: number;
    paddingTop?: number;
    paddingBottom?: number;
    layoutMode?: "HORIZONTAL" | "VERTICAL" | "NONE";
    primaryAxisSizingMode?: string;
    counterAxisSizingMode?: string;
    itemSpacing?: number;
    cornerRadius?: number;
    opacity?: number;
    visible?: boolean;
}
export interface FigmaPaint {
    type: string;
    color?: {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    gradientStops?: {
        color: {
            r: number;
            g: number;
            b: number;
            a: number;
        };
        position: number;
    }[];
}
export interface FigmaEffect {
    type: string;
    radius?: number;
    spread?: number;
    color?: {
        r: number;
        g: number;
        b: number;
        a: number;
    };
    offset?: {
        x: number;
        y: number;
    };
}
export interface FigmaTextStyle {
    fontFamily?: string;
    fontWeight?: number;
    fontSize?: number;
    lineHeightPx?: number;
    letterSpacing?: number;
    textAlignHorizontal?: string;
}
export interface FigmaStyle {
    name: string;
    styleType: string;
    description: string;
}
export interface FigmaComponent {
    name: string;
    description: string;
}
export interface DesignSystem {
    colors: Record<string, string>;
    typography: TypographyToken[];
    spacing: Record<string, string>;
    shadows: string[];
    radii: Record<string, string>;
    gradients: string[];
}
export interface TypographyToken {
    name: string;
    fontFamily: string;
    fontWeight: number;
    fontSize: number;
    lineHeight: number;
    letterSpacing: number;
}
export declare class FigmaService {
    private readonly cfg;
    private readonly baseUrl;
    constructor(cfg: ConfigService);
    private get token();
    private get headers();
    extractFileKey(url: string): string;
    validateUrl(url: string): {
        valid: boolean;
        reason?: string;
    };
    fetchMetadata(url: string): Promise<FigmaMetadata>;
    fetchDesignData(fileKey: string, attempt?: number): Promise<FigmaDesignData>;
    extractDesignSystem(data: FigmaDesignData): DesignSystem;
    private rgbaToHex;
    private deduplicateColors;
    private deduplicateTypography;
}
