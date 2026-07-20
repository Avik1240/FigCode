"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap, Code2, Layers, ArrowRight, CheckCircle2, Star,
  Sparkles, Globe, Shield, Cpu, GitBranch, Download,
  Eye, RefreshCw, Terminal, Monitor, Smartphone, Tablet,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LandingNavbar } from "@/components/layout/LandingNavbar";

/* ─── Data ─── */
const FRAMEWORKS = [
  { name: "React",    color: "#61dafb", icon: "⚛️" },
  { name: "Next.js",  color: "#ffffff", icon: "▲" },
  { name: "Vue",      color: "#42b883", icon: "🟢" },
  { name: "Angular",  color: "#dd0031", icon: "🔺" },
  { name: "Svelte",   color: "#ff3e00", icon: "🔥" },
  { name: "HTML/CSS", color: "#e34c26", icon: "🌐" },
];

const FEATURES = [
  {
    icon: <Cpu className="w-5 h-5" />,
    title: "Deep Figma Analysis",
    description: "Extracts every node — typography, spacing, colors, effects, auto-layout, gradients, shadows — with surgical precision.",
  },
  {
    icon: <Layers className="w-5 h-5" />,
    title: "Component Detection",
    description: "Automatically identifies headers, cards, forms, modals, tables, carousels, and 40+ component types. Never duplicates code.",
  },
  {
    icon: <Monitor className="w-5 h-5" />,
    title: "Responsive Engine",
    description: "Generates responsive layouts for 1440px, 1200px, 992px, 768px, 576px, 375px with no horizontal scroll.",
  },
  {
    icon: <Sparkles className="w-5 h-5" />,
    title: "Animation System",
    description: "Detects or infers animations from design intent. Supports GSAP, Framer Motion, AOS, and CSS animations.",
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: "Accessibility First",
    description: "ARIA labels, keyboard navigation, focus states, WCAG AA compliance, and screen reader support out of the box.",
  },
  {
    icon: <Code2 className="w-5 h-5" />,
    title: "Clean Architecture",
    description: "SOLID principles, modular components, design tokens, no inline styles, no magic numbers, semantic HTML.",
  },
];

const STATS = [
  { label: "Visual Accuracy",    value: "95%+",   suffix: "" },
  { label: "Components Detected", value: "40+",    suffix: "" },
  { label: "Frameworks Supported", value: "8",     suffix: "" },
  { label: "Dev Hours Saved",    value: "200+",    suffix: "hrs" },
];

const STEPS = [
  { step: "01", title: "Paste Figma URL",          desc: "Paste any Figma file or frame URL. We validate, fetch metadata, and show a live preview." },
  { step: "02", title: "Choose Your Stack",        desc: "Select framework, styling, animations, icons, state management, and chart libraries." },
  { step: "03", title: "Configure Components",     desc: "Tell us what's in your design: charts, maps, tables, forms, modals, carousels, and more." },
  { step: "04", title: "Download & Deploy",        desc: "Receive a production-ready project. Replace images, connect APIs, deploy. Done." },
];

const REVIEWS = [
  { name: "Sarah Chen",     role: "Senior Frontend Engineer",    avatar: "SC", text: "This saved us 3 weeks on a landing page redesign. The code quality is production-ready, zero cleanup needed.", rating: 5 },
  { name: "Marcus Rivera",  role: "Lead Developer at Startloop", avatar: "MR", text: "Finally, a tool that generates real code. Not just divs with inline styles. Proper components, proper structure.", rating: 5 },
  { name: "Priya Patel",    role: "UI Engineer, Fintech Co.",    avatar: "PP", text: "The responsive breakpoints were perfect. I only had to swap the API calls. Shipped in one day.", rating: 5 },
];

/* ─── Animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" },
  }),
};

/* ─── Page ─── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0e] text-white overflow-x-hidden">
      <LandingNavbar />

      {/* ───── Hero ───── */}
      <section className="relative pt-32 pb-24 px-4">
        {/* Background glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-brand-600/10 blur-[120px]" />
          <div className="absolute top-[10%] right-[15%] w-[400px] h-[400px] rounded-full bg-accent-600/08 blur-[100px]" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <Badge variant="brand" className="mb-6 inline-flex">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Powered by Claude AI • Pixel-Perfect Output
            </Badge>
          </motion.div>

          <motion.h1
            className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] text-balance"
            initial="hidden" animate="visible" variants={fadeUp} custom={1}
          >
            Convert Figma to{" "}
            <span className="gradient-text">Production Code</span>
            <br />in seconds
          </motion.h1>

          <motion.p
            className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed text-balance"
            initial="hidden" animate="visible" variants={fadeUp} custom={2}
          >
            The AI engine reads every node of your Figma design and generates pixel-perfect,
            responsive, accessible frontend code. Replace images, connect APIs, deploy.
            <strong className="text-white"> No layout corrections needed.</strong>
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
            initial="hidden" animate="visible" variants={fadeUp} custom={3}
          >
            <Link href="/generate">
              <Button size="lg" variant="brand" className="group shadow-glow-md">
                <Zap className="w-4 h-4" />
                Start Generating Free
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="#demo">
              <Button size="lg" variant="outline">
                <Eye className="w-4 h-4" />
                View Live Demo
              </Button>
            </Link>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500"
            initial="hidden" animate="visible" variants={fadeUp} custom={4}
          >
            {["No credit card required", "Free tier available", "Export to GitHub", "WCAG AA compliant"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                {t}
              </span>
            ))}
          </motion.div>
        </div>

        {/* ── Hero code preview mockup ── */}
        <motion.div
          className="relative max-w-6xl mx-auto mt-20"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <div className="rounded-2xl border border-white/[0.06] overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.8)]">
            {/* Window chrome */}
            <div className="flex items-center gap-2 px-4 py-3 bg-[#141418] border-b border-white/[0.06]">
              <div className="w-3 h-3 rounded-full bg-red-500/70" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
              <div className="w-3 h-3 rounded-full bg-green-500/70" />
              <span className="ml-3 text-xs text-slate-500 font-mono">figma2code.ai — generate</span>
            </div>
            {/* Split: preview + code */}
            <div className="grid md:grid-cols-2 bg-[#0d0d11]">
              <div className="p-6 border-r border-white/[0.06]">
                <p className="text-xs text-slate-500 font-mono mb-3">// Figma Design</p>
                <div className="rounded-lg overflow-hidden bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-white/[0.06] aspect-video flex items-center justify-center">
                  <div className="text-center space-y-3">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
                      <Layers className="w-7 h-7 text-brand-400" />
                    </div>
                    <p className="text-sm text-slate-400">Dashboard Design</p>
                  </div>
                </div>
              </div>
              <div className="p-6 overflow-auto max-h-80 font-mono text-xs leading-6">
                <p className="text-xs text-slate-500 mb-3">// Generated React Component</p>
                <pre className="text-slate-300" dangerouslySetInnerHTML={{ __html: `<span class="text-purple-400">export function</span> <span class="text-yellow-400">DashboardCard</span>({
  title, value, trend, icon
}: <span class="text-blue-400">DashboardCardProps</span>) {
  <span class="text-purple-400">return</span> (
    <span class="text-green-400">&lt;div</span> className=<span class="text-orange-400">"card group hover:ring-glow"</span><span class="text-green-400">&gt;</span>
      <span class="text-green-400">&lt;div</span> className=<span class="text-orange-400">"flex items-center gap-3"</span><span class="text-green-400">&gt;</span>
        <span class="text-green-400">&lt;div</span> className=<span class="text-orange-400">"icon-wrap"</span><span class="text-green-400">&gt;</span>
          {icon}
        <span class="text-green-400">&lt;/div&gt;</span>
        <span class="text-green-400">&lt;h3</span> className=<span class="text-orange-400">"text-sm font-medium text-slate-400"</span><span class="text-green-400">&gt;</span>
          {title}
        <span class="text-green-400">&lt;/h3&gt;</span>
      <span class="text-green-400">&lt;/div&gt;</span>
      <span class="text-green-400">&lt;p</span> className=<span class="text-orange-400">"text-3xl font-bold mt-2"</span><span class="text-green-400">&gt;</span>
        {value}
      <span class="text-green-400">&lt;/p&gt;</span>
      <span class="text-green-400">&lt;TrendBadge</span> value={trend} <span class="text-green-400">/&gt;</span>
    <span class="text-green-400">&lt;/div&gt;</span>
  )
}` }} />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ───── Stats ───── */}
      <section className="py-16 px-4 border-y border-white/[0.04]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              className="text-center"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <p className="text-4xl font-black gradient-text-brand">{s.value}{s.suffix}</p>
              <p className="text-sm text-slate-500 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ───── Frameworks ───── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Multi-Framework</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">
              Output for every modern stack
            </h2>
            <p className="text-slate-400 mt-3 max-w-xl mx-auto">
              Select your preferred framework and we generate idiomatic, best-practice code for it.
            </p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
            {FRAMEWORKS.map((f, i) => (
              <motion.div
                key={f.name}
                className="card-hover flex flex-col items-center gap-3 p-4 rounded-xl cursor-default"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -4 }}
              >
                <span className="text-3xl">{f.icon}</span>
                <span className="text-xs font-medium text-slate-400">{f.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Simple Process</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">
              From Figma to deployed in{" "}
              <span className="gradient-text">4 steps</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <motion.div
                key={s.step}
                className="relative card p-6 rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                {i < STEPS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 right-[-24px] w-6 border-t border-dashed border-brand-500/30 z-10" />
                )}
                <span className="text-5xl font-black gradient-text-brand opacity-40 leading-none">{s.step}</span>
                <h3 className="mt-3 font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Features ───── */}
      <section id="features" className="py-20 px-4 bg-[#0d0d11]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="brand" className="mb-4">Under the hood</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold">
              The most advanced{" "}
              <span className="gradient-text">Figma AI engine</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="card-hover p-6 rounded-xl group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
              >
                <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4 group-hover:bg-brand-500/20 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Devices preview ───── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="outline" className="mb-4">Responsive</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Every device. Zero effort.
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto mb-12">
            Our responsive engine generates breakpoints for every screen size automatically.
          </p>
          <div className="flex items-end justify-center gap-8">
            <motion.div
              className="card p-4 rounded-xl w-20"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Smartphone className="w-12 h-12 text-brand-400 mx-auto" />
              <p className="text-xs text-slate-500 mt-2">375px</p>
            </motion.div>
            <motion.div
              className="card p-4 rounded-xl w-28"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Tablet className="w-16 h-16 text-brand-400 mx-auto" />
              <p className="text-xs text-slate-500 mt-2">768px</p>
            </motion.div>
            <motion.div
              className="card p-4 rounded-xl w-48"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Monitor className="w-28 h-28 text-brand-400 mx-auto" />
              <p className="text-xs text-slate-500 mt-2">1440px</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───── Reviews ───── */}
      <section className="py-20 px-4 bg-[#0d0d11]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold">
              Loved by developers
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {REVIEWS.map((r, i) => (
              <motion.div
                key={r.name}
                className="card p-6 rounded-xl"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: r.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed mb-5">&ldquo;{r.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-xs font-bold text-brand-400">
                    {r.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── CTA ───── */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            className="relative rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-500/5 to-accent-500/5 p-12 overflow-hidden"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
            <Sparkles className="w-10 h-10 text-brand-400 mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-4">
              Ready to ship{" "}
              <span className="gradient-text">10× faster?</span>
            </h2>
            <p className="text-slate-400 mb-8 text-lg">
              Generate your first project for free. No credit card required.
            </p>
            <Link href="/generate">
              <Button size="lg" variant="brand" className="shadow-glow-md group">
                <Zap className="w-5 h-5" />
                Generate Your First Project
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="border-t border-white/[0.04] py-12 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm">Figma2Code AI</span>
          </div>
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} Figma2Code AI. All rights reserved.</p>
          <div className="flex gap-4 text-sm text-slate-500">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms"   className="hover:text-white transition-colors">Terms</Link>
            <Link href="/docs"    className="hover:text-white transition-colors">Docs</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
