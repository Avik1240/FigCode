import axios, { type AxiosInstance, type AxiosError } from "axios";
import type {
  FigmaMetadata, GenerationResult, Project, TechStack,
  ComponentOptions,
} from "@/types";

/* ─── Axios instance ─── */
const http: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001",
  timeout: 30_000,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// Request: attach auth token
http.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: normalise errors
http.interceptors.response.use(
  (res) => res,
  (err: AxiosError<{ message?: unknown }>) => {
    const raw = err.response?.data?.message ?? err.message ?? "An unexpected error occurred";
    const msg = Array.isArray(raw) ? raw.join("; ") : String(raw);
    return Promise.reject(new Error(msg));
  }
);

/* ─── Figma API ─── */
const figma = {
  fetchMetadata: async (url: string): Promise<FigmaMetadata> => {
    const { data } = await http.post<FigmaMetadata>("/figma/metadata", { url }, {
      timeout: 90_000, // 90s — Figma API can be slow on first hit
    });
    return data;
  },
  validateUrl: async (url: string): Promise<{ valid: boolean; reason?: string }> => {
    const { data } = await http.post("/figma/validate", { url });
    return data;
  },
};

/* ─── Generation API ─── */
interface StartGenerationPayload {
  figmaUrl:  string;
  stack:     TechStack;
  options:   ComponentOptions;
  prompt?:   string;
  metadata?: Record<string, unknown>;
}

const generation = {
  start: async (payload: StartGenerationPayload): Promise<{ id: string }> => {
    const { data } = await http.post<{ id: string }>("/generation/start", payload, {
      timeout: 120_000, // 2 min — Neon cold start + Figma API can be slow
    });
    return data;
  },

  getStatus: async (id: string): Promise<GenerationResult> => {
    const { data } = await http.get<GenerationResult>(`/generation/${id}`);
    return data;
  },

  getFiles: async (id: string) => {
    const { data } = await http.get(`/generation/${id}/files`);
    return data;
  },

  downloadZip: (id: string): void => {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/generation/${id}/download`;
    window.open(url, "_blank");
  },

  regenerateSection: async (id: string, section: string, prompt: string) => {
    const { data } = await http.post(`/generation/${id}/regenerate`, { section, prompt });
    return data;
  },

  exportToGithub: async (id: string, repoName: string, isPrivate: boolean) => {
    const { data } = await http.post(`/generation/${id}/github`, { repoName, isPrivate });
    return data;
  },
};

/* ─── Projects API ─── */
const projects = {
  list: async (page = 1, limit = 20): Promise<{ items: Project[]; total: number }> => {
    const { data } = await http.get("/projects", { params: { page, limit } });
    return data;
  },

  get: async (id: string): Promise<Project> => {
    const { data } = await http.get<Project>(`/projects/${id}`);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await http.delete(`/projects/${id}`);
  },

  getVersions: async (id: string) => {
    const { data } = await http.get(`/projects/${id}/versions`);
    return data;
  },
};

/* ─── Auth API ─── */
const auth = {
  login: async (email: string, password: string) => {
    const { data } = await http.post("/auth/login", { email, password });
    return data;
  },
  register: async (name: string, email: string, password: string) => {
    const { data } = await http.post("/auth/register", { name, email, password });
    return data;
  },
  logout: async () => {
    await http.post("/auth/logout");
    if (typeof window !== "undefined") localStorage.removeItem("auth_token");
  },
  me: async () => {
    const { data } = await http.get("/auth/me");
    return data;
  },
};

/* ─── Exports ─── */
export const api = { figma, generation, projects, auth };
export { http };
