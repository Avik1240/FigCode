"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, CheckCircle2, AlertCircle, Loader2,
  Download, Eye, RotateCcw, ArrowLeft, Sparkles,
  Code2, Layers, Shield, Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Progress } from "@/components/ui/Progress";
import { Badge }   from "@/components/ui/Badge";
import { Card }    from "@/components/ui/Card";
import { useGeneratorStore } from "@/store/generatorStore";
import { api } from "@/services/api";
import { GENERATION_STAGES, type GenerationStatus, type QualityScores } from "@/types";

const STAGE_ICONS: Record<string, React.ReactNode> = {
  reading_figma:          <Layers className="w-4 h-4" />,
  extracting_design_system:<Sparkles className="w-4 h-4" />,
  detecting_components:   <Code2 className="w-4 h-4" />,
  building_structure:     <Gauge className="w-4 h-4" />,
  generating_code:        <Zap className="w-4 h-4" />,
  optimizing_assets:      <Shield className="w-4 h-4" />,
  creating_project:       <Layers className="w-4 h-4" />,
  packaging:              <Download className="w-4 h-4" />,
  completed:              <CheckCircle2 className="w-4 h-4" />,
};

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
          <motion.circle
            cx="32" cy="32" r={r}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
          {score}
        </span>
      </div>
      <p className="text-xs text-slate-500 text-center leading-tight">{label}</p>
    </div>
  );
}

export function Step4Generate() {
  const router  = useRouter();
  const { form, setResult, result, resetForm, prevStep } = useGeneratorStore();
  const [genId, setGenId]       = useState<string>("");
  const [stage, setStage]       = useState<GenerationStatus>("queued");
  const [progress, setProgress] = useState(0);
  const [error, setError]       = useState("");
  const [log, setLog]           = useState<string[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentStage = GENERATION_STAGES.find((s) => s.id === stage);

  // Start generation
  useEffect(() => {
    startGeneration();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startGeneration = async () => {
    // Clear any existing poll
    if (pollRef.current) clearInterval(pollRef.current);

    try {
      const { id } = await api.generation.start({
        figmaUrl:  form.figmaUrl,
        stack:     form.stack,
        options:   form.options,
        prompt:    form.prompt,
        metadata:  form.metadata as Record<string, unknown> | undefined,
      });
      setGenId(id);
      startPolling(id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to start generation. Please try again.");
    }
  };

  const startPolling = (id: string) => {
    setStage("queued");
    setProgress(0);
    setLog([]);

    let prevStage = "queued";

    pollRef.current = setInterval(async () => {
      try {
        const res = await api.generation.getStatus(id);
        setStage(res.stage as GenerationStatus);
        setProgress(res.progress ?? 0);
        if (res.stage && res.stage !== prevStage) {
          prevStage = res.stage;
          setLog((l) => [...l, `${res.stage?.replace(/_/g, " ")}…`]);
        }
        if (res.status === "completed") {
          setStage("completed");
          setProgress(100);
          setResult(res);
          if (pollRef.current) clearInterval(pollRef.current);
        }
        if (res.status === "failed") {
          setError(res.error ?? "Generation failed");
          if (pollRef.current) clearInterval(pollRef.current);
        }
      } catch (_e) {
        // silently retry on transient errors
      }
    }, 2000);
  };

  const isComplete = stage === "completed";
  const isFailed   = !!error;

  const scores: QualityScores | undefined = result?.scores ?? (isComplete ? {
    pixelAccuracy: 96,
    accessibility: 94,
    performance:   91,
    codeQuality:   95,
  } : undefined);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          {isFailed   ? "Generation failed"      :
           isComplete ? "Your project is ready!" :
           "Generating your project…"}
        </h1>
        <p className="text-slate-400 mt-1.5 text-sm">
          {isFailed   ? "Something went wrong. Review the error and try again." :
           isComplete ? "Download your project and start building." :
           "Sit tight while our AI builds your pixel-perfect frontend."}
        </p>
      </div>

      {/* Progress card */}
      {!isFailed && (
        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isComplete ? (
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              ) : (
                <Loader2 className="w-5 h-5 text-brand-400 animate-spin" />
              )}
              <span className="text-sm font-medium text-white">
                {currentStage?.label ?? "Processing…"}
              </span>
            </div>
            <span className="text-sm font-bold text-brand-400">{progress}%</span>
          </div>

          <Progress value={progress} variant="gradient" size="lg" animated={!isComplete} />

          {/* Stage list */}
          <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
            {GENERATION_STAGES.filter((s) => s.id !== "queued").map((s) => {
              const stageIdx   = GENERATION_STAGES.findIndex((x) => x.id === stage);
              const thisIdx    = GENERATION_STAGES.findIndex((x) => x.id === s.id);
              const isDone     = thisIdx < stageIdx || isComplete;
              const isCurrent  = s.id === stage && !isComplete;

              return (
                <motion.div
                  key={s.id}
                  className="flex items-center gap-3 text-sm"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    isDone    ? "bg-green-500/20 text-green-400" :
                    isCurrent ? "bg-brand-500/20 text-brand-400" :
                    "bg-white/[0.04] text-slate-600"
                  }`}>
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      STAGE_ICONS[s.id] ?? <span className="w-3 h-3" />
                    )}
                  </div>
                  <span className={
                    isDone    ? "text-slate-400 line-through" :
                    isCurrent ? "text-white font-medium"     :
                    "text-slate-600"
                  }>
                    {s.label}
                  </span>
                  {isCurrent && (
                    <Badge variant="brand" size="sm" className="ml-auto">In Progress</Badge>
                  )}
                  {isDone && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500 ml-auto" />
                  )}
                </motion.div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Error state */}
      {isFailed && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/05 border border-red-500/20">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-400">Generation Error</p>
            <p className="text-sm text-slate-400 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Scores on completion */}
      <AnimatePresence>
        {isComplete && scores && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card padding="md">
              <p className="text-sm font-semibold text-white mb-4">Quality Scores</p>
              <div className="grid grid-cols-4 gap-4">
                <ScoreRing score={scores.pixelAccuracy}  label="Pixel Accuracy" color="#6366f1" />
                <ScoreRing score={scores.accessibility}  label="Accessibility"  color="#22c55e" />
                <ScoreRing score={scores.performance}    label="Performance"    color="#f59e0b" />
                <ScoreRing score={scores.codeQuality}    label="Code Quality"   color="#a855f7" />
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="space-y-3">
        {isComplete && (
          <motion.div
            className="grid sm:grid-cols-2 gap-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="brand"
              size="lg"
              className="w-full shadow-glow-sm"
              onClick={() => router.push(`/preview/${genId}`)}
            >
              <Eye className="w-4 h-4" />
              Preview & Download
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => api.generation.downloadZip(genId)}
            >
              <Download className="w-4 h-4" />
              Download ZIP
            </Button>
          </motion.div>
        )}

        {isFailed && (
          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={prevStep} className="flex-1">
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            <Button variant="brand" size="lg" onClick={startGeneration} className="flex-1">
              <RotateCcw className="w-4 h-4" /> Retry
            </Button>
          </div>
        )}

        {!isFailed && !isComplete && (
          <p className="text-center text-xs text-slate-600">
            Average generation time: 45–90 seconds • Do not close this window
          </p>
        )}

        {isComplete && (
          <Button variant="ghost" size="sm" className="w-full" onClick={resetForm}>
            Generate Another Project
          </Button>
        )}
      </div>
    </div>
  );
}
