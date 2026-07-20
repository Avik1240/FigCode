"use client";

import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;       // 0–100
  max?: number;
  variant?: "brand" | "success" | "warning" | "danger" | "gradient";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  variant = "brand",
  size = "md",
  showLabel,
  label,
  animated = false,
  className,
}: ProgressProps) {
  const pct = Math.round((value / max) * 100);

  const trackH = {
    sm:  "h-1",
    md:  "h-2",
    lg:  "h-3",
  }[size];

  const barColor = {
    brand:   "bg-brand-500",
    success: "bg-green-500",
    warning: "bg-yellow-500",
    danger:  "bg-red-500",
    gradient:"bg-gradient-to-r from-brand-500 to-accent-500",
  }[variant];

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className="text-xs text-slate-400">{label}</span>}
          {showLabel && <span className="text-xs font-medium text-slate-300">{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className={cn(
          "w-full rounded-full bg-white/[0.06] overflow-hidden",
          trackH
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            barColor,
            animated && "relative after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-white/20 after:to-transparent after:animate-shimmer"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ─── Step progress indicator ─── */
interface StepProgressProps {
  steps: string[];
  current: number;
  className?: string;
}

export function StepProgress({ steps, current, className }: StepProgressProps) {
  return (
    <div className={cn("flex items-center gap-0", className)}>
      {steps.map((step, i) => {
        const done    = i < current;
        const active  = i === current;
        const pending = i > current;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  "w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all duration-300",
                  done    && "border-brand-500 bg-brand-500 text-white",
                  active  && "border-brand-400 bg-brand-500/10 text-brand-400 ring-4 ring-brand-500/20",
                  pending && "border-white/[0.10] bg-transparent text-slate-600"
                )}
              >
                {done ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <span className={cn(
                "text-xs font-medium whitespace-nowrap",
                done   && "text-brand-400",
                active && "text-white",
                pending&& "text-slate-600"
              )}>
                {step}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn(
                "flex-1 h-px mx-2 mb-5 transition-all duration-300",
                i < current ? "bg-brand-500" : "bg-white/[0.06]"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}
