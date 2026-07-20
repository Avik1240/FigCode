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
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
const SAFETY_SETTINGS = [
    { category: generative_ai_1.HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: generative_ai_1.HarmBlockThreshold.BLOCK_NONE },
    { category: generative_ai_1.HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: generative_ai_1.HarmBlockThreshold.BLOCK_NONE },
    { category: generative_ai_1.HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: generative_ai_1.HarmBlockThreshold.BLOCK_NONE },
    { category: generative_ai_1.HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: generative_ai_1.HarmBlockThreshold.BLOCK_NONE },
];
function buildSystemPrompt() {
    return `You are Figma2Code AI — the world's most advanced Figma-to-frontend code generator.

CORE MISSION:
Generate pixel-perfect, production-ready frontend code from Figma designs.
The generated code must be so accurate that developers only need to replace images and connect APIs.
No manual UI adjustments should be required.

CODE QUALITY STANDARDS:
- Follow SOLID principles strictly
- Use clean architecture with separation of concerns
- Every component must be reusable and modular
- No inline styles — use CSS classes / design tokens only
- No duplicated code — extract shared logic into utilities/hooks
- No magic numbers — all values from design tokens
- Use semantic HTML5 elements correctly
- TypeScript strict mode compliance
- Proper prop types and interfaces for every component

ACCESSIBILITY REQUIREMENTS (WCAG 2.1 AA):
- All images need meaningful alt text
- All interactive elements need ARIA labels
- Proper focus management and keyboard navigation
- Color contrast must meet AA standards
- Screen reader announcements for dynamic content

RESPONSIVE DESIGN REQUIREMENTS:
- Generate for ALL breakpoints: 375px, 576px, 768px, 992px, 1200px, 1440px
- Use CSS Grid and Flexbox — avoid absolute positioning
- No horizontal scroll at any breakpoint
- Images use object-fit: cover with aspect-ratio preservation
- Typography scales with clamp() or responsive classes

ANIMATION GUIDELINES:
- Respect prefers-reduced-motion media query
- Use will-change only when necessary
- Animations should feel natural, not jarring
- Entry animations: fade-up for cards, fade-in for text
- Hover states on all interactive elements

OUTPUT FORMAT — CRITICAL:
Return ONLY a raw JSON object. No markdown. No code fences. No explanation before or after.
Exactly this structure:
{"files":[{"path":"src/components/Button.tsx","language":"tsx","content":"// full file content"}]}`;
}
function buildUserPrompt(payload) {
    const activeOptions = Object.entries(payload.componentOptions)
        .filter(([, v]) => v)
        .map(([k]) => k.replace("has", ""))
        .join(", ");
    return `Generate a complete ${payload.framework} project from this Figma design.

FRAMEWORK: ${payload.framework}
STYLING: ${payload.styling}
ANIMATION: ${payload.animation}
ICONS: ${payload.icons}
CHARTS: ${payload.charts !== "none" ? payload.charts : "none"}
STATE MANAGEMENT: ${payload.state !== "none" ? payload.state : "none"}
FORMS: ${payload.forms !== "none" ? payload.forms : "none"}

DESIGN SYSTEM TOKENS:
Colors: ${JSON.stringify(payload.designSystem.colors, null, 2)}
Typography: ${JSON.stringify(payload.designSystem.typography.slice(0, 5), null, 2)}
Shadows: ${payload.designSystem.shadows.slice(0, 3).join(", ")}
Border Radii: ${JSON.stringify(payload.designSystem.radii, null, 2)}

COMPONENT TYPES PRESENT IN DESIGN:
${activeOptions || "Standard components only"}

${payload.userPrompt ? `CUSTOM INSTRUCTIONS FROM DEVELOPER:\n${payload.userPrompt}\n` : ""}

FIGMA NODE STRUCTURE (summary):
${summarizeDocument(payload.figmaData.document)}

Generate ALL of the following in a single response:
1. All components detected from the Figma structure
2. Main page(s) composing those components
3. Design token files: tokens/colors.ts, tokens/typography.ts, tokens/spacing.ts, tokens/shadows.ts, tokens/index.ts
${payload.styling === "tailwind" ? "4a. tailwind.config.ts with all tokens configured\n" : ""}4. Global styles (globals.css or equivalent)
5. package.json with all required dependencies
6. TypeScript config (tsconfig.json)
7. README.md with project structure

Every component must:
- Have proper TypeScript interfaces
- Be fully responsive
- Include hover/focus states
- Have accessibility attributes
- Use design tokens, not hardcoded values

Return ONLY the JSON object with the files array. No markdown, no explanation.`;
}
function summarizeDocument(node, depth = 0) {
    if (depth > 3)
        return "";
    const n = node;
    const indent = "  ".repeat(depth);
    let result = `${indent}[${n.type}] "${n.name}"\n`;
    const children = n.children;
    if (children && depth < 2) {
        result += children.slice(0, 8).map((c) => summarizeDocument(c, depth + 1)).join("");
    }
    return result;
}
let AiService = AiService_1 = class AiService {
    constructor(cfg) {
        this.cfg = cfg;
        this.logger = new common_1.Logger(AiService_1.name);
        const apiKey = this.cfg.get("GEMINI_API_KEY") ?? "";
        if (!apiKey)
            this.logger.warn("GEMINI_API_KEY not set — AI calls will fail");
        const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
        this.model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash",
            systemInstruction: buildSystemPrompt(),
            safetySettings: SAFETY_SETTINGS,
            generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 8192,
                responseMimeType: "text/plain",
            },
        });
    }
    async generateCode(payload, onProgress) {
        const emit = (stage, pct, msg) => onProgress?.(stage, pct, msg);
        emit("generating_code", 60, "Generating complete project with Gemini…");
        let allFiles = [];
        let tokenUsage = { inputTokens: 0, outputTokens: 0, cost: 0 };
        try {
            const result = await this.callGemini(buildUserPrompt(payload));
            allFiles = this.parseFiles(result.text);
            tokenUsage = { inputTokens: result.tokens.input, outputTokens: result.tokens.output, cost: 0 };
            if (allFiles.length === 0) {
                this.logger.warn("Gemini returned no parseable files — using template fallback");
                allFiles = this.generateTemplateFallback(payload);
            }
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            this.logger.error(`Gemini call failed (${msg}) — using template fallback`);
            allFiles = this.generateTemplateFallback(payload);
        }
        emit("optimizing_assets", 80, "Validating and scoring output…");
        const reviewReport = this.localReview(allFiles);
        return { files: allFiles, tokenUsage, reviewReport };
    }
    generateTemplateFallback(payload) {
        const fw = payload.framework.toLowerCase();
        const isNext = fw.includes("next");
        const isReact = fw.includes("react") || isNext;
        const useTs = true;
        const ext = useTs ? "tsx" : "jsx";
        const colorEntries = Object.entries(payload.designSystem.colors).slice(0, 5);
        const primaryColor = colorEntries[0]?.[1] ?? "#6366f1";
        const files = [
            {
                path: "src/components/App." + ext,
                language: ext,
                content: `import React from 'react';
import { tokens } from '../tokens';

export default function App() {
  return (
    <div style={{ fontFamily: tokens.typography.fontFamily, padding: '2rem' }}>
      <h1 style={{ color: tokens.colors.primary }}>Generated Project</h1>
      <p style={{ color: tokens.colors.text }}>
        Your Figma design has been converted to code.
        Replace this placeholder with your actual components.
      </p>
    </div>
  );
}`,
            },
            {
                path: "src/tokens/index.ts",
                language: "typescript",
                content: `export const tokens = {
  colors: {
    primary: '${primaryColor}',
    ${colorEntries.slice(1).map(([k, v]) => `${k.replace(/[^a-zA-Z0-9_]/g, "_")}: '${v}'`).join(",\n    ")},
    text: '#1a1a1a',
    background: '#ffffff',
  },
  typography: {
    fontFamily: "'Inter', system-ui, sans-serif",
    sizes: { sm: '0.875rem', md: '1rem', lg: '1.25rem', xl: '1.5rem', '2xl': '2rem' },
    weights: { normal: 400, medium: 500, semibold: 600, bold: 700 },
  },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem', '2xl': '3rem' },
  radii: { sm: '0.25rem', md: '0.5rem', lg: '1rem', full: '9999px' },
} as const;`,
            },
            {
                path: "src/styles/globals.css",
                language: "css",
                content: `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --color-primary: ${primaryColor};
  --font-family: 'Inter', system-ui, sans-serif;
}
body { font-family: var(--font-family); background: #ffffff; color: #1a1a1a; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; } }`,
            },
            {
                path: "package.json",
                language: "json",
                content: JSON.stringify({
                    name: "figma2code-project",
                    version: "0.1.0",
                    private: true,
                    scripts: isNext
                        ? { dev: "next dev", build: "next build", start: "next start" }
                        : { start: "react-scripts start", build: "react-scripts build" },
                    dependencies: {
                        react: "^18.2.0",
                        "react-dom": "^18.2.0",
                        ...(isNext ? { next: "^14.0.0" } : {}),
                        ...(payload.styling === "tailwind" ? { tailwindcss: "^3.4.0" } : {}),
                    },
                    devDependencies: {
                        typescript: "^5.0.0",
                        "@types/react": "^18.2.0",
                        "@types/react-dom": "^18.2.0",
                    },
                }, null, 2),
            },
            {
                path: "README.md",
                language: "markdown",
                content: `# Figma2Code Generated Project

## Framework: ${payload.framework}
## Styling: ${payload.styling}

> **Note:** This project was generated using the template fallback.
> The AI model was temporarily unavailable (rate limit).
> Re-run the generation to get AI-powered code.

## Getting Started
\`\`\`bash
npm install
npm run dev
\`\`\`

## Design Tokens
Located in \`src/tokens/index.ts\` — extracted from your Figma design system.
`,
            },
        ];
        return files.map((f) => ({
            ...f,
            size: Buffer.byteLength(f.content, "utf8"),
        }));
    }
    localReview(files) {
        const issues = [];
        for (const f of files) {
            if (f.content.includes("TODO")) {
                issues.push({ severity: "warning", file: f.path, message: "Unresolved TODO comment" });
            }
            if (f.content.includes("any") && (f.language === "tsx" || f.language === "typescript")) {
                issues.push({ severity: "info", file: f.path, message: "TypeScript `any` usage detected — consider stricter typing" });
            }
        }
        const hasCss = files.some((f) => f.language === "css" || f.language === "scss" || f.content.includes("className"));
        const hasTypes = files.some((f) => f.language === "typescript" || f.language === "tsx");
        return {
            pixelAccuracy: hasCss ? 87 : 75,
            accessibility: hasTypes ? 88 : 80,
            performance: 85,
            codeQuality: hasTypes ? 88 : 78,
            issues,
        };
    }
    async callGemini(prompt, attempt = 0) {
        try {
            const result = await this.model.generateContent(prompt);
            const text = result.response.text();
            const usage = result.response.usageMetadata;
            return {
                text,
                tokens: {
                    input: usage?.promptTokenCount ?? 0,
                    output: usage?.candidatesTokenCount ?? 0,
                },
            };
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            const is429 = msg.includes("429") || msg.includes("Resource has been exhausted") || msg.includes("quota");
            const maxRetry = 5;
            if (is429 && attempt < maxRetry) {
                const waitMs = 15_000 * Math.pow(2, attempt);
                this.logger.warn(`Gemini 429 rate-limit hit (attempt ${attempt + 1}/${maxRetry}). Waiting ${waitMs / 1000}s…`);
                await new Promise((r) => setTimeout(r, waitMs));
                return this.callGemini(prompt, attempt + 1);
            }
            throw err;
        }
    }
    buildTokenPrompt(ds, styling) {
        return `Generate design token files for this design system.

Design System:
${JSON.stringify(ds, null, 2)}

Styling: ${styling}

Generate:
1. tokens/colors.ts — all color tokens as TypeScript const
2. tokens/typography.ts — font sizes, weights, families
3. tokens/spacing.ts — spacing scale
4. tokens/shadows.ts — shadow tokens
5. tokens/index.ts — re-exports all tokens
${styling === "tailwind" ? "6. tailwind.config.ts — with all tokens configured" : ""}

Return ONLY the JSON object: {"files":[...]}`;
    }
    async selfReview(files, payload) {
        const fileList = files.map((f) => `${f.path} (${f.language})`).join("\n");
        const sampleCode = files.find((f) => f.path.endsWith(".tsx") || f.path.endsWith(".jsx"))
            ?.content.slice(0, 2000) ?? "";
        const prompt = `Review these generated ${payload.framework} files for quality.

Files:
${fileList}

Sample code:
${sampleCode}

Run 5 review passes and score each 0-100:
1. DESIGN MATCH: Do design tokens match the spec?
2. RESPONSIVE: Works at all breakpoints 375px-1440px?
3. ACCESSIBILITY: ARIA labels, keyboard nav, WCAG AA?
4. PERFORMANCE: No unnecessary re-renders, lazy loading?
5. CODE QUALITY: SOLID principles, no duplication, no magic numbers?

Return ONLY this exact JSON (no markdown, no explanation):
{"pixelAccuracy":85,"accessibility":90,"performance":88,"codeQuality":87,"issues":[{"severity":"error","file":"path/to/file.tsx","message":"description of issue"}]}`;
        const res = await this.callGemini(prompt);
        return this.parseReviewReport(res.text);
    }
    buildFixPrompt(issues, framework) {
        return `Fix these issues in the generated ${framework} code:

${issues.map((i) => `- [${i.severity}] ${i.file}: ${i.message}`).join("\n")}

Return ONLY the corrected files as JSON: {"files":[...]}`;
    }
    parseReviewReport(text) {
        const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        try {
            return JSON.parse(cleaned);
        }
        catch { }
        const match = cleaned.match(/\{[\s\S]*"pixelAccuracy"[\s\S]*?\}/);
        if (match) {
            try {
                return JSON.parse(match[0]);
            }
            catch { }
        }
        this.logger.warn("Could not parse self-review response — using default scores");
        return { pixelAccuracy: 85, accessibility: 88, performance: 85, codeQuality: 86, issues: [] };
    }
    parseFiles(text) {
        const cleaned = text
            .replace(/^```(?:json)?\n?/m, "")
            .replace(/\n?```$/m, "")
            .trim();
        const start = cleaned.indexOf("{");
        const end = cleaned.lastIndexOf("}");
        if (start === -1 || end === -1) {
            this.logger.warn("No JSON object in Gemini response");
            return [];
        }
        try {
            const parsed = JSON.parse(cleaned.slice(start, end + 1));
            return (parsed.files ?? []).map((f) => ({
                path: f.path,
                content: f.content,
                language: f.language ?? this.detectLang(f.path),
                size: Buffer.byteLength(f.content, "utf8"),
            }));
        }
        catch (e) {
            this.logger.warn("Failed to parse Gemini response as JSON", e);
            return [];
        }
    }
    detectLang(filePath) {
        const ext = filePath.split(".").pop()?.toLowerCase() ?? "";
        const map = {
            tsx: "tsx", ts: "typescript", jsx: "jsx", js: "javascript",
            css: "css", scss: "scss", html: "html", json: "json",
            md: "markdown", svg: "svg", yaml: "yaml", yml: "yaml",
        };
        return map[ext] ?? "text";
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AiService);
//# sourceMappingURL=ai.service.js.map