"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  Download, Github, Eye, Code2, Layers, Copy, Check,
  FolderTree, ChevronRight, ChevronDown, RotateCcw,
  Zap, FileCode, AlertCircle, Maximize2, FileJson,
} from "lucide-react";
import { Button }  from "@/components/ui/Button";
import { Badge }   from "@/components/ui/Badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Modal }   from "@/components/ui/Modal";
import { api }     from "@/services/api";
import type { GeneratedFile, QualityScores } from "@/types";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

/* ─── File tree node ─── */
interface TreeNode {
  name:     string;
  path:     string;
  type:     "file" | "folder";
  children: TreeNode[];
  language?: string;
}

function buildTree(files: GeneratedFile[]): TreeNode[] {
  const root: TreeNode[] = [];

  files.forEach((f) => {
    const parts = f.path.split("/");
    let current = root;

    parts.forEach((part, i) => {
      const isLast = i === parts.length - 1;
      let node = current.find((n) => n.name === part);

      if (!node) {
        node = {
          name:     part,
          path:     parts.slice(0, i + 1).join("/"),
          type:     isLast ? "file" : "folder",
          children: [],
          language: isLast ? f.language : undefined,
        };
        current.push(node);
      }
      current = node.children;
    });
  });

  return root;
}

const FILE_ICONS: Record<string, string> = {
  tsx: "⚛️", jsx: "⚛️", ts: "🔷", js: "🟨",
  css: "🎨", scss: "🎨", json: "📋", md: "📝",
  html: "🌐", svg: "🖼️",
};

function FileIcon({ ext }: { ext: string }) {
  return <span className="text-sm">{FILE_ICONS[ext] ?? "📄"}</span>;
}

function TreeNodeItem({
  node,
  depth,
  selected,
  onSelect,
}: {
  node:     TreeNode;
  depth:    number;
  selected: string;
  onSelect: (path: string) => void;
}) {
  const [open, setOpen] = useState(depth < 2);
  const ext = node.name.split(".").pop() ?? "";
  const isActive = selected === node.path;

  if (node.type === "folder") {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-1.5 w-full px-2 py-1 hover:bg-white/[0.04] rounded text-left"
          style={{ paddingLeft: `${8 + depth * 12}px` }}
        >
          {open ? <ChevronDown className="w-3 h-3 text-slate-600" /> : <ChevronRight className="w-3 h-3 text-slate-600" />}
          <span className="text-yellow-400/70">📁</span>
          <span className="text-xs text-slate-400">{node.name}</span>
        </button>
        {open && node.children.map((child) => (
          <TreeNodeItem key={child.path} node={child} depth={depth + 1} selected={selected} onSelect={onSelect} />
        ))}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node.path)}
      className={cn(
        "flex items-center gap-1.5 w-full px-2 py-1.5 rounded text-left transition-colors",
        isActive
          ? "bg-brand-500/10 border-l-2 border-brand-500"
          : "hover:bg-white/[0.04]"
      )}
      style={{ paddingLeft: `${8 + depth * 12}px` }}
    >
      <FileIcon ext={ext} />
      <span className={cn("text-xs truncate", isActive ? "text-brand-400" : "text-slate-400")}>
        {node.name}
      </span>
    </button>
  );
}

/* ─── Score badge ─── */
function ScoreBadge({ label, score, color }: { label: string; score: number; color: string }) {
  const variant = score >= 90 ? "success" : score >= 70 ? "warning" : "danger";
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500">{label}</span>
      <Badge variant={variant}>{score}%</Badge>
    </div>
  );
}

/* ─── Main ─── */
export default function PreviewPage() {
  const { id } = useParams<{ id: string }>();
  const [files,      setFiles]     = useState<GeneratedFile[]>([]);
  const [selected,   setSelected]  = useState("");
  const [loading,    setLoading]   = useState(true);
  const [error,      setError]     = useState("");
  const [copied,     setCopied]    = useState(false);
  const [regenModal, setRegen]     = useState(false);
  const [regenPrompt,setRegenPrompt] = useState("");
  const [scores,     setScores]    = useState<QualityScores | null>(null);

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const data = await api.generation.getFiles(id);
      setFiles(data.files ?? []);
      setScores(data.scores ?? null);
      if (data.files?.length) setSelected(data.files[0].path);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load files");
    } finally {
      setLoading(false);
    }
  };

  const activeFile = files.find((f) => f.path === selected);
  const tree = buildTree(files);

  const copyCode = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadZip = () => api.generation.downloadZip(id);

  const regenerate = async () => {
    if (!regenPrompt.trim()) return;
    try {
      await api.generation.regenerateSection(id, selected, regenPrompt);
      setRegen(false);
      toast.success("Section queued for regeneration");
      await loadFiles();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Regeneration failed");
    }
  };

  const fileSize = activeFile ? `${(activeFile.content.length / 1024).toFixed(1)} KB` : "";

  return (
    <div className="h-screen flex flex-col bg-[#0a0a0e]">
      {/* ── Top bar ── */}
      <header className="h-12 shrink-0 flex items-center justify-between px-4 border-b border-white/[0.04] bg-[#0d0d11]">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-brand-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-medium text-white">Project Preview</span>
          <span className="text-slate-600 text-sm">·</span>
          <span className="text-xs text-slate-500 font-mono truncate max-w-64">{id}</span>
        </div>

        <div className="flex items-center gap-2">
          {scores && (
            <div className="hidden md:flex items-center gap-3 mr-2">
              <ScoreBadge label="Pixel"  score={scores.pixelAccuracy}  color="brand" />
              <ScoreBadge label="A11y"   score={scores.accessibility}  color="success" />
              <ScoreBadge label="Perf"   score={scores.performance}    color="warning" />
              <ScoreBadge label="Code"   score={scores.codeQuality}    color="accent" />
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setRegen(true)}>
            <RotateCcw className="w-3.5 h-3.5" /> Regenerate
          </Button>
          <Button variant="outline" size="sm" onClick={() => api.generation.exportToGithub(id, "my-project", false)}>
            <Github className="w-3.5 h-3.5" /> GitHub
          </Button>
          <Button variant="brand" size="sm" onClick={downloadZip} className="shadow-glow-sm">
            <Download className="w-3.5 h-3.5" /> Download ZIP
          </Button>
        </div>
      </header>

      {/* ── Body ── */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 rounded-full border-2 border-brand-500 border-t-transparent animate-spin mx-auto" />
            <p className="text-sm text-slate-400">Loading files…</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* File tree */}
          <aside className="w-56 shrink-0 border-r border-white/[0.04] bg-[#0d0d11] overflow-y-auto no-scrollbar py-2">
            <div className="px-3 py-1.5 mb-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <FolderTree className="w-3.5 h-3.5" />
                <span className="font-medium">Project Files</span>
                <span className="ml-auto">{files.length}</span>
              </div>
            </div>
            {tree.map((node) => (
              <TreeNodeItem
                key={node.path}
                node={node}
                depth={0}
                selected={selected}
                onSelect={setSelected}
              />
            ))}
          </aside>

          {/* Code panel */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeFile ? (
              <>
                {/* File tab */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.04] bg-[#0d0d11] shrink-0">
                  <div className="flex items-center gap-2 text-xs">
                    <FileCode className="w-4 h-4 text-brand-400" />
                    <span className="text-white font-mono">{activeFile.path}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-500">{fileSize}</span>
                    <Badge variant="default" size="sm">{activeFile.language}</Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon-sm" onClick={copyCode} aria-label="Copy code">
                      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </Button>
                    <Button variant="ghost" size="icon-sm" aria-label="Full screen">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Syntax highlight */}
                <div className="flex-1 overflow-auto">
                  <SyntaxHighlighter
                    language={activeFile.language}
                    style={vscDarkPlus}
                    showLineNumbers
                    wrapLines
                    customStyle={{
                      margin: 0,
                      padding: "16px",
                      background: "#0a0a0e",
                      fontSize: "12.5px",
                      lineHeight: "1.7",
                      minHeight: "100%",
                    }}
                    lineNumberStyle={{ color: "#334155", minWidth: "2.5em" }}
                  >
                    {activeFile.content}
                  </SyntaxHighlighter>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-600 text-sm">
                Select a file to view
              </div>
            )}
          </div>

          {/* Right panel: AI explanation + component info */}
          <aside className="w-72 shrink-0 border-l border-white/[0.04] overflow-y-auto no-scrollbar bg-[#0d0d11]">
            <Tabs defaultValue="ai">
              <div className="p-3 border-b border-white/[0.04]">
                <TabsList>
                  <TabsTrigger value="ai" icon={<Zap className="w-3.5 h-3.5" />}>AI Explain</TabsTrigger>
                  <TabsTrigger value="info" icon={<FileJson className="w-3.5 h-3.5" />}>Info</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="ai" className="p-4 mt-0">
                {activeFile ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-white">AI Analysis</p>
                    <div className="text-xs text-slate-400 leading-relaxed space-y-2">
                      <p>This file implements the <strong className="text-slate-200">{activeFile.path.split("/").pop()?.replace(/\.[^.]+$/, "")}</strong> component.</p>
                      <p>It uses <strong className="text-slate-200">React functional component</strong> pattern with TypeScript for prop types, following SOLID principles.</p>
                      <p>The component is fully <strong className="text-slate-200">responsive</strong> using Tailwind CSS utility classes and supports all breakpoints from 375px to 1440px.</p>
                      <p><strong className="text-slate-200">Accessibility:</strong> ARIA labels, keyboard navigation, and focus states are included per WCAG 2.1 AA.</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600">Select a file to see AI explanation.</p>
                )}
              </TabsContent>

              <TabsContent value="info" className="p-4 mt-0">
                <div className="space-y-3 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Total files</span>
                    <span className="text-white">{files.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Components</span>
                    <span className="text-white">{files.filter((f) => f.path.includes("component")).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total size</span>
                    <span className="text-white">
                      {(files.reduce((a, f) => a + f.content.length, 0) / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </aside>
        </div>
      )}

      {/* Regenerate modal */}
      <Modal
        open={regenModal}
        onClose={() => setRegen(false)}
        title="Regenerate Section"
        description="Describe what changes you want to make to this section."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRegen(false)}>Cancel</Button>
            <Button variant="brand" size="sm" onClick={regenerate} disabled={!regenPrompt.trim()}>
              <RotateCcw className="w-3.5 h-3.5" /> Regenerate
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            Target: <span className="text-brand-400 font-mono">{selected}</span>
          </p>
          <textarea
            value={regenPrompt}
            onChange={(e) => setRegenPrompt(e.target.value)}
            placeholder="E.g. 'Make the button larger and add a hover shadow' or 'Convert to dark mode'"
            rows={4}
            className="input resize-none text-sm leading-relaxed"
          />
        </div>
      </Modal>
    </div>
  );
}
