"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FigmaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
let FigmaService = class FigmaService {
    constructor(cfg) {
        this.cfg = cfg;
        this.baseUrl = "https://api.figma.com/v1";
    }
    get token() {
        const t = this.cfg.get("FIGMA_ACCESS_TOKEN");
        if (!t)
            throw new Error("FIGMA_ACCESS_TOKEN not configured");
        return t;
    }
    get headers() {
        return { "X-Figma-Token": this.token };
    }
    extractFileKey(url) {
        const match = url.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9]+)/);
        if (!match)
            throw new common_1.BadRequestException("Invalid Figma URL format");
        return match[1];
    }
    validateUrl(url) {
        if (!url?.startsWith("https://"))
            return { valid: false, reason: "URL must use HTTPS" };
        if (!url.includes("figma.com"))
            return { valid: false, reason: "Not a Figma URL" };
        try {
            this.extractFileKey(url);
        }
        catch {
            return { valid: false, reason: "Cannot extract file key from URL" };
        }
        return { valid: true };
    }
    async fetchMetadata(url) {
        const fileKey = this.extractFileKey(url);
        try {
            const [fileRes, imagesRes] = await Promise.all([
                axios_1.default.get(`${this.baseUrl}/files/${fileKey}`, { headers: this.headers }),
                axios_1.default.get(`${this.baseUrl}/images/${fileKey}`, {
                    headers: this.headers,
                    params: { scale: 1, format: "png" },
                }).catch(() => null),
            ]);
            const file = fileRes.data;
            const pages = file.document?.children ?? [];
            const frames = [];
            let componentCount = 0;
            for (const page of pages) {
                for (const node of page.children ?? []) {
                    if (node.type === "FRAME" || node.type === "COMPONENT") {
                        frames.push({
                            id: node.id,
                            name: node.name,
                            width: node.absoluteBoundingBox?.width ?? 0,
                            height: node.absoluteBoundingBox?.height ?? 0,
                        });
                    }
                    if (node.type === "COMPONENT" || node.type === "COMPONENT_SET")
                        componentCount++;
                }
            }
            return {
                fileKey,
                name: file.name,
                thumbnailUrl: file.thumbnailUrl ?? "",
                lastModified: file.lastModified,
                version: file.version,
                frameCount: frames.length,
                componentCount: Object.keys(file.components ?? {}).length || componentCount,
                frames: frames.slice(0, 20),
            };
        }
        catch (err) {
            if (axios_1.default.isAxiosError(err) && err.response?.status === 429) {
                const retryAfter = Number(err.response.headers?.["retry-after"] ?? 0);
                let waitMsg;
                if (retryAfter > 3600) {
                    const hours = Math.ceil(retryAfter / 3600);
                    waitMsg = `Your Figma token has been rate-limited for ~${hours} hours. Generate a new Personal Access Token in your Figma account settings and update FIGMA_ACCESS_TOKEN in the backend .env file.`;
                }
                else if (retryAfter > 60) {
                    const mins = Math.ceil(retryAfter / 60);
                    waitMsg = `Please wait ~${mins} minutes and try again.`;
                }
                else if (retryAfter > 0) {
                    waitMsg = `Please wait ${retryAfter} seconds and try again.`;
                }
                else {
                    waitMsg = "Please wait ~60 seconds and try again.";
                }
                throw new common_1.BadRequestException(`Figma API rate limit hit. ${waitMsg}`);
            }
            if (axios_1.default.isAxiosError(err) && err.response?.status === 403) {
                const body = err.response.data;
                if (body?.err?.includes("scope")) {
                    throw new common_1.BadRequestException("Figma token is missing required scopes. Please regenerate your Personal Access Token with 'file_content:read' scope enabled, then update FIGMA_ACCESS_TOKEN in the backend .env file.");
                }
                throw new common_1.BadRequestException("Figma file is not accessible. Please make sure it's set to 'Anyone with link can view'.");
            }
            if (axios_1.default.isAxiosError(err) && err.response?.status === 404) {
                throw new common_1.NotFoundException("Figma file not found. Double-check the URL.");
            }
            throw err;
        }
    }
    async fetchDesignData(fileKey, attempt = 0) {
        try {
            const { data } = await axios_1.default.get(`${this.baseUrl}/files/${fileKey}`, { headers: this.headers });
            return {
                document: data.document,
                styles: data.styles ?? {},
                components: data.components ?? {},
            };
        }
        catch (err) {
            if (axios_1.default.isAxiosError(err) && err.response?.status === 429 && attempt < 4) {
                const waitMs = 15_000 * Math.pow(2, attempt);
                await new Promise((r) => setTimeout(r, waitMs));
                return this.fetchDesignData(fileKey, attempt + 1);
            }
            throw err;
        }
    }
    extractDesignSystem(data) {
        const colors = {};
        const typography = [];
        const spacing = {};
        const shadows = [];
        const radii = {};
        const gradients = [];
        const walk = (node) => {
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
            if (node.type === "TEXT" && node.style) {
                const s = node.style;
                if (s.fontFamily && s.fontSize) {
                    typography.push({
                        name: node.name,
                        fontFamily: s.fontFamily,
                        fontWeight: s.fontWeight ?? 400,
                        fontSize: s.fontSize,
                        lineHeight: s.lineHeightPx ?? s.fontSize * 1.5,
                        letterSpacing: s.letterSpacing ?? 0,
                    });
                }
            }
            if (node.cornerRadius && node.cornerRadius > 0) {
                const key = `radius-${node.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
                radii[key] = `${node.cornerRadius}px`;
            }
            if (node.effects) {
                for (const effect of node.effects) {
                    if (effect.type === "DROP_SHADOW" && effect.color && effect.offset) {
                        const { r, g, b, a } = effect.color;
                        shadows.push(`${effect.offset.x}px ${effect.offset.y}px ${effect.radius ?? 0}px rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a.toFixed(2)})`);
                    }
                }
            }
            if (node.paddingLeft !== undefined) {
                spacing["padding-left"] = `${node.paddingLeft}px`;
                spacing["padding-right"] = `${node.paddingRight ?? 0}px`;
                spacing["padding-top"] = `${node.paddingTop ?? 0}px`;
                spacing["padding-bottom"] = `${node.paddingBottom ?? 0}px`;
            }
            if (node.itemSpacing !== undefined && node.itemSpacing > 0) {
                spacing["gap"] = `${node.itemSpacing}px`;
            }
            node.children?.forEach(walk);
        };
        walk(data.document);
        return {
            colors: this.deduplicateColors(colors),
            typography: this.deduplicateTypography(typography),
            spacing,
            shadows: [...new Set(shadows)],
            radii,
            gradients: [...new Set(gradients)],
        };
    }
    rgbaToHex(r, g, b) {
        const toHex = (n) => Math.round(n * 255).toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }
    deduplicateColors(colors) {
        const seen = new Set();
        const result = {};
        for (const [k, v] of Object.entries(colors)) {
            if (!seen.has(v)) {
                seen.add(v);
                result[k] = v;
            }
        }
        return result;
    }
    deduplicateTypography(tokens) {
        const seen = new Set();
        return tokens.filter((t) => {
            const key = `${t.fontFamily}-${t.fontSize}-${t.fontWeight}`;
            if (seen.has(key))
                return false;
            seen.add(key);
            return true;
        });
    }
};
exports.FigmaService = FigmaService;
exports.FigmaService = FigmaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], FigmaService);
//# sourceMappingURL=figma.service.js.map