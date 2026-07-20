/* ─── Figma ─── */
export interface FigmaMetadata {
  fileKey:     string;
  name:        string;
  thumbnailUrl:string;
  lastModified:string;
  version:     string;
  frameCount:  number;
  componentCount:number;
  frames:      FigmaFrame[];
}

export interface FigmaFrame {
  id:     string;
  name:   string;
  width:  number;
  height: number;
  thumbnail?: string;
}

/* ─── Tech stack ─── */
export type Framework  = "html" | "react" | "nextjs" | "vue" | "angular" | "svelte";
export type Styling    = "css" | "scss" | "tailwind" | "bootstrap" | "styled-components";
export type Animation  = "none" | "css" | "gsap" | "framer-motion" | "aos";
export type IconLib    = "none" | "lucide" | "fontawesome" | "heroicons" | "material";
export type Charts     = "none" | "recharts" | "chartjs" | "apexcharts" | "echarts" | "amcharts";
export type StateLib   = "none" | "zustand" | "redux" | "context" | "mobx";
export type FormLib    = "none" | "react-hook-form" | "formik" | "native";

export interface TechStack {
  framework:  Framework;
  styling:    Styling;
  animation:  Animation;
  icons:      IconLib;
  charts:     Charts;
  state:      StateLib;
  forms:      FormLib;
}

/* ─── Advanced options ─── */
export interface ComponentOptions {
  hasCharts:     boolean;
  hasMaps:       boolean;
  hasTables:     boolean;
  hasForms:      boolean;
  hasCarousels:  boolean;
  hasVideos:     boolean;
  hasAccordions: boolean;
  hasTabs:       boolean;
  hasModals:     boolean;
  hasTimelines:  boolean;
  hasMegaMenus:  boolean;
  hasDarkMode:   boolean;
}

/* ─── Generation ─── */
export type GenerationStatus =
  | "queued"
  | "reading_figma"
  | "extracting_design_system"
  | "detecting_components"
  | "building_structure"
  | "generating_code"
  | "optimizing_assets"
  | "creating_project"
  | "packaging"
  | "completed"
  | "failed";

export interface GenerationStage {
  id:     GenerationStatus;
  label:  string;
  pct:    number;
}

export const GENERATION_STAGES: GenerationStage[] = [
  { id: "queued",                 label: "Queued",                    pct: 0  },
  { id: "reading_figma",          label: "Reading Figma design",       pct: 10 },
  { id: "extracting_design_system",label: "Extracting design system",  pct: 22 },
  { id: "detecting_components",   label: "Detecting components",       pct: 38 },
  { id: "building_structure",     label: "Building responsive structure",pct:52 },
  { id: "generating_code",        label: "Generating code",            pct: 68 },
  { id: "optimizing_assets",      label: "Optimizing assets",          pct: 80 },
  { id: "creating_project",       label: "Creating project structure", pct: 90 },
  { id: "packaging",              label: "Packaging project",          pct: 96 },
  { id: "completed",              label: "Done!",                      pct:100 },
];

export interface GenerationResult {
  id:            string;
  status:        GenerationStatus;
  stage:         GenerationStatus;
  progress:      number;
  error?:        string;
  downloadUrl?:  string;
  previewUrl?:   string;
  files?:        GeneratedFile[];
  scores?:       QualityScores;
  tokenUsage?:   TokenUsage;
  createdAt:     string;
  completedAt?:  string;
}

export interface GeneratedFile {
  path:     string;
  content:  string;
  language: string;
  size:     number;
}

export interface QualityScores {
  pixelAccuracy:  number;
  accessibility:  number;
  performance:    number;
  codeQuality:    number;
}

export interface TokenUsage {
  inputTokens:  number;
  outputTokens: number;
  totalCost:    number;
}

/* ─── Project ─── */
export interface Project {
  id:          string;
  name:        string;
  figmaUrl:    string;
  thumbnail?:  string;
  framework:   Framework;
  styling:     Styling;
  status:      GenerationStatus;
  scores?:     QualityScores;
  createdAt:   string;
  updatedAt:   string;
  versions:    ProjectVersion[];
}

export interface ProjectVersion {
  id:          string;
  projectId:   string;
  versionNum:  number;
  downloadUrl: string;
  scores?:     QualityScores;
  createdAt:   string;
}

/* ─── Generation form ─── */
export interface GenerationForm {
  step:      number;
  figmaUrl:  string;
  metadata?: FigmaMetadata;
  stack:     TechStack;
  options:   ComponentOptions;
  prompt?:   string;
}

export const defaultStack: TechStack = {
  framework: "nextjs",
  styling:   "tailwind",
  animation: "framer-motion",
  icons:     "lucide",
  charts:    "recharts",
  state:     "zustand",
  forms:     "react-hook-form",
};

export const defaultOptions: ComponentOptions = {
  hasCharts: false, hasMaps: false, hasTables: false,
  hasForms: false, hasCarousels: false, hasVideos: false,
  hasAccordions: false, hasTabs: false, hasModals: false,
  hasTimelines: false, hasMegaMenus: false, hasDarkMode: true,
};
