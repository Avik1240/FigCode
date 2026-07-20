"use client";

import { ArrowRight, ArrowLeft } from "lucide-react";
import { Button }  from "@/components/ui/Button";
import { Badge }   from "@/components/ui/Badge";
import { cn }      from "@/lib/utils";
import { useGeneratorStore } from "@/store/generatorStore";
import type { Framework, Styling, Animation, IconLib, Charts, StateLib, FormLib, TechStack } from "@/types";

/* ─── Option groups ─── */
const FRAMEWORKS: { value: Framework; label: string; icon: string; desc: string }[] = [
  { value: "html",    label: "HTML/CSS/JS", icon: "🌐", desc: "Vanilla, no framework" },
  { value: "react",   label: "React",       icon: "⚛️", desc: "CRA or Vite" },
  { value: "nextjs",  label: "Next.js",     icon: "▲",  desc: "SSR + App Router" },
  { value: "vue",     label: "Vue 3",       icon: "🟢", desc: "Composition API" },
  { value: "angular", label: "Angular",     icon: "🔺", desc: "v17 Standalone" },
  { value: "svelte",  label: "Svelte",      icon: "🔥", desc: "SvelteKit" },
];

const STYLINGS: { value: Styling; label: string; icon: string }[] = [
  { value: "tailwind",          label: "Tailwind CSS",    icon: "💨" },
  { value: "css",               label: "Plain CSS",       icon: "🎨" },
  { value: "scss",              label: "SCSS",            icon: "🎨" },
  { value: "bootstrap",         label: "Bootstrap 5",     icon: "🅱️" },
  { value: "styled-components", label: "Styled Components",icon: "💅" },
];

const ANIMATIONS: { value: Animation; label: string; desc: string }[] = [
  { value: "none",          label: "None",          desc: "No animation library" },
  { value: "css",           label: "CSS Only",      desc: "Pure CSS animations" },
  { value: "framer-motion", label: "Framer Motion", desc: "Recommended for React" },
  { value: "gsap",          label: "GSAP",          desc: "Professional animations" },
  { value: "aos",           label: "AOS",           desc: "Scroll animations" },
];

const ICONS: { value: IconLib; label: string }[] = [
  { value: "lucide",     label: "Lucide React"   },
  { value: "fontawesome",label: "Font Awesome"   },
  { value: "heroicons",  label: "Heroicons"      },
  { value: "material",   label: "Material Icons" },
  { value: "none",       label: "No Icon Library"},
];

const CHART_LIBS: { value: Charts; label: string }[] = [
  { value: "recharts",  label: "Recharts"   },
  { value: "chartjs",   label: "Chart.js"   },
  { value: "apexcharts",label: "ApexCharts" },
  { value: "echarts",   label: "ECharts"    },
  { value: "amcharts",  label: "amCharts"   },
  { value: "none",      label: "None"       },
];

const STATE_LIBS: { value: StateLib; label: string }[] = [
  { value: "zustand", label: "Zustand"     },
  { value: "redux",   label: "Redux TK"   },
  { value: "context", label: "Context API" },
  { value: "mobx",    label: "MobX"       },
  { value: "none",    label: "None"        },
];

const FORM_LIBS: { value: FormLib; label: string }[] = [
  { value: "react-hook-form", label: "React Hook Form" },
  { value: "formik",          label: "Formik"          },
  { value: "native",          label: "Native HTML"     },
  { value: "none",            label: "None"            },
];

/* ─── OptionGrid ─── */
interface OptionGridProps<T extends string> {
  options: { value: T; label: string; icon?: string; desc?: string }[];
  selected: T;
  onSelect: (v: T) => void;
  cols?: number;
}

function OptionGrid<T extends string>({ options, selected, onSelect, cols = 3 }: OptionGridProps<T>) {
  return (
    <div className={cn("grid gap-2", `grid-cols-${cols}`)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onSelect(o.value)}
          className={cn(
            "relative flex flex-col gap-1 p-3 rounded-xl border text-left transition-all duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
            selected === o.value
              ? "border-brand-500 bg-brand-500/10 shadow-glow-sm"
              : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.10] hover:bg-white/[0.04]"
          )}
        >
          {o.icon && <span className="text-xl leading-none">{o.icon}</span>}
          <span className={cn("text-sm font-medium", selected === o.value ? "text-brand-400" : "text-slate-300")}>
            {o.label}
          </span>
          {o.desc && <span className="text-xs text-slate-600 leading-tight">{o.desc}</span>}
          {selected === o.value && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-500 shadow-glow-sm" />
          )}
        </button>
      ))}
    </div>
  );
}

/* ─── RowOption ─── */
interface RowOptionProps<T extends string> {
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (v: T) => void;
}

function RowOption<T extends string>({ options, selected, onSelect }: RowOptionProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onSelect(o.value)}
          className={cn(
            "px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
            selected === o.value
              ? "border-brand-500 bg-brand-500/10 text-brand-400"
              : "border-white/[0.06] text-slate-400 hover:border-white/[0.10] hover:text-slate-200"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ─── Section ─── */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">{title}</h3>
      {children}
    </div>
  );
}

/* ─── Main ─── */
export function Step2TechStack() {
  const { form, setStack, nextStep, prevStep } = useGeneratorStore();
  const { stack } = form;

  const update = <K extends keyof TechStack>(key: K, val: TechStack[K]) =>
    setStack({ [key]: val });

  // Filter state/form/charts based on framework
  const isReactFamily = ["react","nextjs"].includes(stack.framework);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Choose your tech stack</h1>
        <p className="text-slate-400 mt-1.5 text-sm">
          Configure the framework, styling approach, and libraries for your project.
        </p>
      </div>

      <Section title="Frontend Framework">
        <OptionGrid
          options={FRAMEWORKS}
          selected={stack.framework}
          onSelect={(v) => update("framework", v)}
          cols={3}
        />
      </Section>

      <Section title="Styling Approach">
        <OptionGrid
          options={STYLINGS.map((s) => ({ ...s, icon: undefined }))}
          selected={stack.styling}
          onSelect={(v) => update("styling", v)}
          cols={3}
        />
      </Section>

      <Section title="Animation Library">
        <OptionGrid
          options={ANIMATIONS.map((a) => ({ ...a, icon: undefined }))}
          selected={stack.animation}
          onSelect={(v) => update("animation", v)}
          cols={3}
        />
      </Section>

      <div className="grid sm:grid-cols-2 gap-6">
        <Section title="Icon Library">
          <RowOption options={ICONS} selected={stack.icons} onSelect={(v) => update("icons", v)} />
        </Section>

        <Section title="Chart Library">
          <RowOption options={CHART_LIBS} selected={stack.charts} onSelect={(v) => update("charts", v)} />
        </Section>

        {isReactFamily && (
          <>
            <Section title="State Management">
              <RowOption options={STATE_LIBS} selected={stack.state} onSelect={(v) => update("state", v)} />
            </Section>
            <Section title="Form Library">
              <RowOption options={FORM_LIBS} selected={stack.forms} onSelect={(v) => update("forms", v)} />
            </Section>
          </>
        )}
      </div>

      {/* Summary */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Badge variant="brand">{stack.framework}</Badge>
        <Badge variant="outline">{stack.styling}</Badge>
        {stack.animation !== "none" && <Badge variant="outline">{stack.animation}</Badge>}
        {stack.icons     !== "none" && <Badge variant="outline">{stack.icons}</Badge>}
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="outline" size="lg" onClick={prevStep} className="flex-1">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button variant="brand" size="lg" onClick={nextStep} className="flex-1 group">
          Continue
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </div>
    </div>
  );
}
