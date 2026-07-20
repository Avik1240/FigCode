"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap, FolderOpen, Clock, TrendingUp, Plus,
  Code2, Download, Eye, ArrowRight,
} from "lucide-react";
import { Button }  from "@/components/ui/Button";
import { Badge }   from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";

/* ─── Mock data ─── */
const STATS = [
  { label: "Total Projects",     value: "12",   change: "+3 this week", icon: FolderOpen,  color: "text-brand-400",   bg: "bg-brand-500/10"   },
  { label: "Generations Today",  value: "4",    change: "+2 vs yesterday", icon: Zap,      color: "text-yellow-400",  bg: "bg-yellow-500/10"  },
  { label: "Avg Pixel Accuracy", value: "95.2%",change: "+0.8% vs last month", icon: TrendingUp, color: "text-green-400", bg: "bg-green-500/10" },
  { label: "Hours Saved",        value: "128h", change: "this month",   icon: Clock,       color: "text-purple-400",  bg: "bg-purple-500/10"  },
];

const RECENT_PROJECTS = [
  { id: "1", name: "E-Commerce Dashboard",   framework: "Next.js",  style: "Tailwind", status: "completed", score: 96, time: "2h ago",   thumb: "🛒" },
  { id: "2", name: "SaaS Landing Page",      framework: "React",    style: "Tailwind", status: "completed", score: 94, time: "1d ago",   thumb: "🚀" },
  { id: "3", name: "CRM Application",        framework: "Vue",      style: "SCSS",     status: "completed", score: 92, time: "3d ago",   thumb: "📊" },
  { id: "4", name: "Mobile App UI",          framework: "Next.js",  style: "Tailwind", status: "generating",score: 0,  time: "Just now", thumb: "📱" },
];

const ACTIVITY = [
  { icon: "✅", text: "Generated E-Commerce Dashboard (Next.js)",     time: "2 hours ago" },
  { icon: "⬇️", text: "Downloaded SaaS Landing Page ZIP",             time: "5 hours ago" },
  { icon: "🔄", text: "Regenerated Hero section of CRM Application",  time: "1 day ago" },
  { icon: "🚀", text: "Exported Portfolio Site to GitHub",             time: "2 days ago" },
];

const fadeUp = {
  hidden:  { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.4, delay: i * 0.08, ease: "easeOut" },
  }),
};

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8 max-w-7xl">
      {/* Header */}
      <motion.div
        className="flex items-center justify-between"
        initial="hidden" animate="visible" variants={fadeUp} custom={0}
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Good morning, Nisarg 👋</h1>
          <p className="text-slate-400 text-sm mt-1">Here's what's happening with your projects.</p>
        </div>
        <Link href="/generate">
          <Button variant="brand" className="shadow-glow-sm">
            <Plus className="w-4 h-4" />
            New Generation
          </Button>
        </Link>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial="hidden" animate="visible" variants={fadeUp} custom={i + 1}
          >
            <Card padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
              <p className="text-xs text-green-400">{s.change}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main content */}
      <div className="grid xl:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <motion.div
          className="xl:col-span-2"
          initial="hidden" animate="visible" variants={fadeUp} custom={5}
        >
          <Card padding="none" className="overflow-hidden">
            <CardHeader className="p-6 pb-0">
              <CardTitle>Recent Projects</CardTitle>
              <Link href="/dashboard/projects">
                <Button variant="ghost" size="sm" className="text-brand-400">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <div className="divide-y divide-white/[0.04]">
              {RECENT_PROJECTS.map((p) => (
                <div key={p.id} className="flex items-center gap-4 p-5 hover:bg-white/[0.02] transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-xl shrink-0">
                    {p.thumb}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{p.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-slate-500">{p.framework}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-xs text-slate-500">{p.style}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-xs text-slate-600">{p.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {p.status === "generating" ? (
                      <Badge variant="warning">Generating…</Badge>
                    ) : (
                      <div className="text-right">
                        <p className="text-sm font-bold text-brand-400">{p.score}%</p>
                        <p className="text-2xs text-slate-600">accuracy</p>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <Link href={`/preview/${p.id}`}>
                        <Button variant="ghost" size="icon-sm" aria-label="Preview">
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Download"
                        onClick={() => window.open(`/api/generation/${p.id}/download`)}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Sidebar widgets */}
        <motion.div
          className="space-y-4"
          initial="hidden" animate="visible" variants={fadeUp} custom={6}
        >
          {/* Usage */}
          <Card padding="md" className="space-y-4">
            <CardTitle className="text-sm">Monthly Usage</CardTitle>
            <div className="space-y-3">
              <Progress value={60} showLabel label="Generations (3/5)" variant="gradient" />
              <Progress value={34} showLabel label="AI Tokens"         variant="brand" />
              <Progress value={18} showLabel label="Storage (180MB/1GB)" variant="success" />
            </div>
            <Link href="/dashboard/billing">
              <Button variant="outline" size="sm" className="w-full">Upgrade Plan</Button>
            </Link>
          </Card>

          {/* Token cost */}
          <Card padding="md">
            <CardTitle className="text-sm mb-3">This Month's Cost</CardTitle>
            <p className="text-3xl font-black text-white">$0.00</p>
            <p className="text-xs text-slate-500 mt-1">Free tier · resets June 30</p>
            <div className="mt-3 space-y-1.5 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Input tokens</span><span>48,230</span>
              </div>
              <div className="flex justify-between">
                <span>Output tokens</span><span>122,580</span>
              </div>
            </div>
          </Card>

          {/* Activity feed */}
          <Card padding="md">
            <CardTitle className="text-sm mb-3">Recent Activity</CardTitle>
            <div className="space-y-3">
              {ACTIVITY.map((a, i) => (
                <div key={i} className="flex gap-2.5 text-xs">
                  <span className="text-base leading-none shrink-0 mt-0.5">{a.icon}</span>
                  <div>
                    <p className="text-slate-300 leading-relaxed">{a.text}</p>
                    <p className="text-slate-600 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
