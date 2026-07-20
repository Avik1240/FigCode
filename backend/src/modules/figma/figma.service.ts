import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";

/* ─── Types ─── */
export interface FigmaFrame {
  id:     string;
  name:   string;
  width:  number;
  height: number;
  thumbnail?: string;
}

export interface FigmaMetadata {
  fileKey:        string;
  name:           string;
  thumbnailUrl:   string;
  lastModified:   string;
  version:        string;
  frameCount:     number;
  componentCount: number;
  frames:         FigmaFrame[];
}

export interface FigmaDesignData {
  document:   FigmaNode;
  styles:     Record<string, FigmaStyle>;
  components: Record<string, FigmaComponent>;
}

export interface FigmaNode {
  id:         string;
  name:       string;
  type:       string;
  children?:  FigmaNode[];
  fills?:     FigmaPaint[];
  strokes?:   FigmaPaint[];
  effects?:   FigmaEffect[];
  style?:     FigmaTextStyle;
  absoluteBoundingBox?: { x: number; y: number; width: number; height: number };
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
  type:    string;
  color?:  { r: number; g: number; b: number; a: number };
  gradientStops?: { color: { r: number; g: number; b: number; a: number }; position: number }[];
}

export interface FigmaEffect {
  type:     string;
  radius?:  number;
  spread?:  number;
  color?:   { r: number; g: number; b: number; a: number };
  offset?:  { x: number; y: number };
}

export interface FigmaTextStyle {
  fontFamily?:    string;
  fontWeight?:    number;
  fontSize?:      number;
  lineHeightPx?:  number;
  letterSpacing?: number;
  textAlignHorizontal?: string;
}

export interface FigmaStyle {
  name:        string;
  styleType:   string;
  description: string;
}

export interface FigmaComponent {
  name:        string;
  description: string;
}

/* ─── Extracted Design System ─── */
export interface DesignSystem {
  colors:     Record<string, string>;
  typography: TypographyToken[];
  spacing:    Record<string, string>;
  shadows:    string[];
  radii:      Record<string, string>;
  gradients:  string[];
}

export interface TypographyToken {
  name:        string;
  fontFamily:  string;
  fontWeight:  number;
  fontSize:    number;
  lineHeight:  number;
  letterSpacing:number;
}

@Injectable()
export class FigmaService {
  private readonly baseUrl = "https://api.figma.com/v1";

  constructor(private readonly cfg: ConfigService) {}

  private get token(): string {
    const t = this.cfg.get<string>("FIGMA_ACCESS_TOKEN");
    if (!t) throw new Error("FIGMA_ACCESS_TOKEN not configured");
    return t;
  }

  private get headers() {
    return { "X-Figma-Token": this.token };
  }

  /* ─── Extract file key from URL ─── */
  extractFileKey(url: string): string {
    const match = url.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/);
    if (!match) throw new BadRequestException("Invalid Figma URL format");
    return match[1];
  }

  /* ─── Validate URL ─── */
  validateUrl(url: string): { valid: boolean; reason?: string } {
    if (!url?.startsWith("https://")) return { valid: false, reason: "URL must use HTTPS" };
    if (!url.includes("figma.com"))   return { valid: false, reason: "Not a Figma URL" };
    try { this.extractFileKey(url); }
    catch { return { valid: false, reason: "Cannot extract file key from URL" }; }
    return { valid: true };
  }

  /* ─── Fetch file metadata — retries on 429 with exponential backoff ─── */
  async fetchMetadata(url: string): Promise<FigmaMetadata> {
    const fileKey = this.extractFileKey(url);

    try {
      const [fileRes, imagesRes] = await Promise.all([
        axios.get(`${this.baseUrl}/files/${fileKey}`, { headers: this.headers }),
        axios.get(`${this.baseUrl}/images/${fileKey}`, {
          headers: this.headers,
          params: { scale: 1, format: "png" },
        }).catch(() => null),
      ]);

      const file = fileRes.data;
      const pages = file.document?.children ?? [];

      // Collect top-level frames from all pages
      const frames: FigmaFrame[] = [];
      let componentCount = 0;

      for (const page of pages) {
        for (const node of page.children ?? []) {
          if (node.type === "FRAME" || node.type === "COMPONENT") {
            frames.push({
              id:     node.id,
              name:   node.name,
              width:  node.absoluteBoundingBox?.width  ?? 0,
              height: node.absoluteBoundingBox?.height ?? 0,
            });
          }
          if (node.type === "COMPONENT" || node.type === "COMPONENT_SET") componentCount++;
        }
      }

      return {
        fileKey,
        name:           file.name,
        thumbnailUrl:   file.thumbnailUrl ?? "",
        lastModified:   file.lastModified,
        version:        file.version,
        frameCount:     frames.length,
        componentCount: Object.keys(file.components ?? {}).length || componentCount,
        frames:         frames.slice(0, 20),
      };
    } catch (err: unknown) {
      // For the metadata/validate step we fail-fast on 429 — the frontend has a
      // 30s HTTP timeout and a 15s+ backoff would exceed it.  Show a clear message
      // so the user knows to wait before retrying.
      if (axios.isAxiosError(err) && err.response?.status === 429) {
        const retryAfter = Number(err.response.headers?.["retry-after"] ?? 0);
        let waitMsg: string;
        if (retryAfter > 3600) {
          const hours = Math.ceil(retryAfter / 3600);
          waitMsg = `Your Figma token has been rate-limited for ~${hours} hours. Generate a new Personal Access Token in your Figma account settings and update FIGMA_ACCESS_TOKEN in the backend .env file.`;
        } else if (retryAfter > 60) {
          const mins = Math.ceil(retryAfter / 60);
          waitMsg = `Please wait ~${mins} minutes and try again.`;
        } else if (retryAfter > 0) {
          waitMsg = `Please wait ${retryAfter} seconds and try again.`;
        } else {
          waitMsg = "Please wait ~60 seconds and try again.";
        }
        throw new BadRequestException(
          `Figma API rate limit hit. ${waitMsg}`
        );
      }
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        const body = err.response.data as { err?: string } | undefined;
        if (body?.err?.includes("scope")) {
          throw new BadRequestException(
            "Figma token is missing required scopes. Please regenerate your Personal Access Token with 'file_content:read' scope enabled, then update FIGMA_ACCESS_TOKEN in the backend .env file."
          );
        }
        throw new BadRequestException(
          "Figma file is not accessible. Please make sure it's set to 'Anyone with link can view'."
        );
      }
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        throw new NotFoundException("Figma file not found. Double-check the URL.");
      }
      throw err;
    }
  }

  /* ─── Fetch full design data — retries on 429 with exponential backoff ─── */
  async fetchDesignData(fileKey: string, attempt = 0): Promise<FigmaDesignData> {
    try {
      const { data } = await axios.get(
        `${this.baseUrl}/files/${fileKey}`,
        { headers: this.headers }
      );
      return {
        document:   data.document,
        styles:     data.styles     ?? {},
        components: data.components ?? {},
      };
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 429 && attempt < 4) {
        const waitMs = 15_000 * Math.pow(2, attempt); // 15s, 30s, 60s, 120s
        await new Promise((r) => setTimeout(r, waitMs));
        return this.fetchDesignData(fileKey, attempt + 1);
      }
      throw err;
    }
  }

  /* ─── Extract design system tokens from a Figma file ─── */
  extractDesignSystem(data: FigmaDesignData): DesignSystem {
    const colors:     Record<string, string> = {};
    const typography: TypographyToken[]      = [];
    const spacing:    Record<string, string> = {};
    const shadows:    string[]               = [];
    const radii:      Record<string, string> = {};
    const gradients:  string[]               = [];

    const walk = (node: FigmaNode) => {
      // Colors from fills
      if (node.fills) {
        for (const fill of node.fills) {
          if (fill.type === "SOLID" && fill.color) {
            const hex = this.rgbaToHex(fill.color.r, fill.color.g, fill.color.b);
            const key = node.name.toLowerCase().replace(/[^a-z0-9]/g, "-");
            colors[key] = hex;
          }
          if (fill.type === "GRADIENT_LINEAR" && fill.gradientStops) {
            const stops = fill.gradientStops
              .map((s) => `${this.rgbaToHex(s.color.r, s.color.g, s.color.b)} ${Math.round(s.position * 100)}%`)
              .join(", ");
            gradients.push(`linear-gradient(${stops})`);
          }
        }
      }

      // Typography from text nodes
      if (node.type === "TEXT" && node.style) {
        const s = node.style;
        if (s.fontFamily && s.fontSize) {
          typography.push({
            name:        node.name,
            fontFamily:  s.fontFamily,
            fontWeight:  s.fontWeight ?? 400,
            fontSize:    s.fontSize,
            lineHeight:  s.lineHeightPx ?? s.fontSize * 1.5,
            letterSpacing: s.letterSpacing ?? 0,
          });
        }
      }

      // Border radius
      if (node.cornerRadius && node.cornerRadius > 0) {
        const key = `radius-${node.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
        radii[key] = `${node.cornerRadius}px`;
      }

      // Effects → shadows
      if (node.effects) {
        for (const effect of node.effects) {
          if (effect.type === "DROP_SHADOW" && effect.color && effect.offset) {
            const { r, g, b, a } = effect.color;
            shadows.push(
              `${effect.offset.x}px ${effect.offset.y}px ${effect.radius ?? 0}px rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},${a.toFixed(2)})`
            );
          }
        }
      }

      // Spacing from padding
      if (node.paddingLeft !== undefined) {
        spacing["padding-left"]  = `${node.paddingLeft}px`;
        spacing["padding-right"] = `${node.paddingRight ?? 0}px`;
        spacing["padding-top"]   = `${node.paddingTop ?? 0}px`;
        spacing["padding-bottom"]= `${node.paddingBottom ?? 0}px`;
      }
      if (node.itemSpacing !== undefined && node.itemSpacing > 0) {
        spacing["gap"] = `${node.itemSpacing}px`;
      }

      node.children?.forEach(walk);
    };

    walk(data.document);

    return {
      colors:     this.deduplicateColors(colors),
      typography: this.deduplicateTypography(typography),
      spacing,
      shadows:    [...new Set(shadows)],
      radii,
      gradients:  [...new Set(gradients)],
    };
  }

  private rgbaToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => Math.round(n * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private deduplicateColors(colors: Record<string, string>): Record<string, string> {
    const seen = new Set<string>();
    const result: Record<string, string> = {};
    for (const [k, v] of Object.entries(colors)) {
      if (!seen.has(v)) { seen.add(v); result[k] = v; }
    }
    return result;
  }

  private deduplicateTypography(tokens: TypographyToken[]): TypographyToken[] {
    const seen = new Set<string>();
    return tokens.filter((t) => {
      const key = `${t.fontFamily}-${t.fontSize}-${t.fontWeight}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}
