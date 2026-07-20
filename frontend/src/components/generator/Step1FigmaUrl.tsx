"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Link2, Loader2, CheckCircle2, AlertCircle, Image as ImageIcon, ArrowRight, Info } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Input }  from "@/components/ui/Input";
import { Card }   from "@/components/ui/Card";
import { Badge }  from "@/components/ui/Badge";
import { useGeneratorStore } from "@/store/generatorStore";
import { isValidFigmaUrl, extractFigmaFileKey } from "@/lib/utils";
import { api } from "@/services/api";
import type { FigmaMetadata } from "@/types";

export function Step1FigmaUrl() {
  const { form, setFigmaUrl, setMetadata, nextStep } = useGeneratorStore();
  const [url, setUrl]       = useState(form.figmaUrl);
  const [loading, setLoad]  = useState(false);
  const [error, setError]   = useState("");
  const [meta, setMeta]     = useState<FigmaMetadata | undefined>(form.metadata);

  const validate = async () => {
    setError("");
    if (!url.trim()) { setError("Please enter a Figma URL"); return; }
    if (!isValidFigmaUrl(url)) { setError("Invalid Figma URL. Expected: https://www.figma.com/design/..."); return; }

    setLoad(true);
    try {
      const data = await api.figma.fetchMetadata(url);
      setMeta(data);
      setFigmaUrl(url);
      setMetadata(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not access Figma file. Check the URL and ensure it's public or you have access.");
    } finally {
      setLoad(false);
    }
  };

  const proceed = () => {
    if (meta) {
      setFigmaUrl(url);
      setMetadata(meta);
      nextStep();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Paste your Figma URL</h1>
        <p className="text-slate-400 mt-1.5 text-sm">
          Enter a public Figma file URL or a specific frame/page URL.
        </p>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            value={url}
            onChange={(e) => { setUrl(e.target.value); setError(""); setMeta(undefined); }}
            onKeyDown={(e) => e.key === "Enter" && validate()}
            placeholder="https://www.figma.com/design/xxxxx/My-Design"
            leftIcon={<Link2 className="w-4 h-4" />}
            error={error}
            disabled={loading}
            aria-label="Figma URL"
          />
        </div>
        <Button
          variant="brand"
          onClick={validate}
          loading={loading}
          disabled={!url.trim() || loading}
          className="shrink-0"
        >
          {loading ? "Fetching…" : "Validate"}
        </Button>
      </div>

      {/* Info hint */}
      <div className="flex items-start gap-2 text-xs text-slate-500 bg-white/[0.02] border border-white/[0.04] rounded-lg p-3">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-brand-400" />
        <span>
          Make sure your Figma file is set to <strong className="text-slate-400">anyone with link can view</strong>.
          We support File, Design, and Prototype URLs.
        </span>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <Card padding="md" className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-lg shimmer" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded shimmer" />
              <div className="h-3 w-1/3 rounded shimmer" />
            </div>
          </div>
        </Card>
      )}

      {/* Metadata preview */}
      {meta && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card padding="md" className="space-y-4">
            {/* Header */}
            <div className="flex items-start gap-4">
              <div className="w-20 h-16 rounded-lg overflow-hidden bg-white/[0.04] border border-white/[0.06] shrink-0 flex items-center justify-center">
                {meta.thumbnailUrl ? (
                  <Image
                    src={meta.thumbnailUrl}
                    alt={meta.name}
                    width={80} height={64}
                    className="object-cover w-full h-full"
                    unoptimized
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-white truncate">{meta.name}</h3>
                  <Badge variant="success">
                    <CheckCircle2 className="w-3 h-3" />
                    Accessible
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Last modified: {new Date(meta.lastModified).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Frames",     value: meta.frameCount },
                { label: "Components", value: meta.componentCount },
                { label: "Version",    value: meta.version },
              ].map((s) => (
                <div key={s.label} className="rounded-lg bg-white/[0.03] border border-white/[0.04] p-3 text-center">
                  <p className="text-lg font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Frame list */}
            {meta.frames.length > 0 && (
              <div>
                <p className="text-xs text-slate-500 mb-2 font-medium">Frames detected</p>
                <div className="space-y-1 max-h-36 overflow-y-auto no-scrollbar">
                  {meta.frames.map((f) => (
                    <div key={f.id} className="flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-white/[0.03] text-xs">
                      <span className="text-slate-300 truncate">{f.name}</span>
                      <span className="text-slate-600 shrink-0 ml-2">{f.width}×{f.height}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/5 border border-red-500/20 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Next button */}
      <Button
        variant="brand"
        size="lg"
        className="w-full group"
        onClick={proceed}
        disabled={!meta}
      >
        Continue to Tech Stack
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </Button>
    </div>
  );
}
