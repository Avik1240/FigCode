"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn }     from "@/lib/utils";
import { useGeneratorStore } from "@/store/generatorStore";
import type { ComponentOptions } from "@/types";

type OptionKey = keyof ComponentOptions;

interface ComponentToggle {
  key:   OptionKey;
  label: string;
  icon:  string;
  desc?: string;
}

const COMPONENT_TOGGLES: ComponentToggle[] = [
  { key: "hasCharts",     label: "Charts & Graphs",  icon: "📊", desc: "ApexCharts, Recharts, ECharts…" },
  { key: "hasMaps",       label: "Maps",             icon: "🗺️", desc: "Google Maps, Mapbox, Leaflet…" },
  { key: "hasTables",     label: "Data Tables",      icon: "📋", desc: "Sortable, filterable tables" },
  { key: "hasForms",      label: "Forms",            icon: "📝", desc: "Complex input forms & validation" },
  { key: "hasCarousels",  label: "Carousels / Sliders",icon: "🎠",desc: "Image sliders, carousels"  },
  { key: "hasVideos",     label: "Video Players",    icon: "🎬", desc: "Embedded video playback" },
  { key: "hasAccordions", label: "Accordions / FAQs",icon: "🪗", desc: "Expand/collapse panels" },
  { key: "hasTabs",       label: "Tabbed Content",   icon: "📑", desc: "Tab navigation patterns" },
  { key: "hasModals",     label: "Modals & Dialogs", icon: "💬", desc: "Overlay dialogs & drawers" },
  { key: "hasTimelines",  label: "Timelines",        icon: "📅", desc: "Vertical & horizontal timelines" },
  { key: "hasMegaMenus",  label: "Mega Menus",       icon: "🍔", desc: "Multi-column navigation menus" },
  { key: "hasDarkMode",   label: "Dark Mode",        icon: "🌙", desc: "Automatic dark/light toggle" },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative w-11 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
        checked ? "bg-brand-500" : "bg-white/[0.10]"
      )}
    >
      <span
        className={cn(
          "absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200",
          checked && "translate-x-5"
        )}
      />
    </button>
  );
}

export function Step3AdvancedOptions() {
  const { form, toggleOption, setPrompt, nextStep, prevStep } = useGeneratorStore();
  const { options, prompt = "" } = form;

  const enabledCount = Object.values(options).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">What's in your design?</h1>
        <p className="text-slate-400 mt-1.5 text-sm">
          Tell us which component types exist in your Figma. We'll use the right libraries for each.
        </p>
      </div>

      {/* Component toggles */}
      <div className="grid sm:grid-cols-2 gap-3">
        {COMPONENT_TOGGLES.map(({ key, label, icon, desc }) => (
          <div
            key={key}
            onClick={() => toggleOption(key)}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-150",
              options[key]
                ? "border-brand-500/40 bg-brand-500/05"
                : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.08]"
            )}
          >
            <span className="text-2xl shrink-0">{icon}</span>
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-medium", options[key] ? "text-brand-400" : "text-slate-300")}>
                {label}
              </p>
              {desc && <p className="text-xs text-slate-600 truncate">{desc}</p>}
            </div>
            <Toggle checked={options[key]} onChange={() => toggleOption(key)} label={label} />
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-600">{enabledCount} component type{enabledCount !== 1 ? "s" : ""} selected</p>

      {/* Custom instruction */}
      <div className="space-y-2">
        <label className="label flex items-center gap-2">
          Custom Instructions
          <span className="text-xs font-normal text-slate-500">(optional)</span>
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={`E.g. "Use Bootstrap instead of Tailwind"\n"Make all cards reusable components"\n"Add loading skeleton states to all data sections"`}
          rows={4}
          className="input resize-none leading-relaxed"
          aria-label="Custom generation instructions"
        />
        <p className="text-xs text-slate-500">
          Describe any specific requirements, patterns, or deviations from the design.
        </p>
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="outline" size="lg" onClick={prevStep} className="flex-1">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button variant="brand" size="lg" onClick={nextStep} className="flex-1 group">
          Generate Project
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
    </div>
  );
}
