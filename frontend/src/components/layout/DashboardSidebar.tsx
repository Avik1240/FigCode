"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Zap, LayoutDashboard, FolderOpen, Settings, CreditCard,
  History, BookOpen, HelpCircle, LogOut, ChevronRight,
  Plus, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const NAV_ITEMS = [
  { href: "/dashboard",          icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/projects", icon: FolderOpen,      label: "Projects",  badge: "12" },
  { href: "/dashboard/history",  icon: History,         label: "History" },
  { href: "/dashboard/settings", icon: Settings,        label: "Settings" },
  { href: "/dashboard/billing",  icon: CreditCard,      label: "Billing" },
];

const HELP_ITEMS = [
  { href: "/docs",    icon: BookOpen,    label: "Documentation" },
  { href: "/support", icon: HelpCircle,  label: "Support" },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 h-screen sticky top-0 flex flex-col border-r border-white/[0.04] bg-[#0d0d11] overflow-hidden">
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-white/[0.04]">
        <Link href="/" className="flex items-center gap-2 font-bold text-white">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center shadow-glow-sm">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm">
            Figma2Code <span className="gradient-text-brand">AI</span>
          </span>
        </Link>
      </div>

      {/* New project CTA */}
      <div className="px-3 pt-4 pb-2">
        <Link href="/generate">
          <Button variant="brand" size="sm" className="w-full justify-start shadow-glow-sm">
            <Plus className="w-4 h-4" />
            New Generation
          </Button>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 overflow-y-auto no-scrollbar space-y-0.5">
        <p className="px-3 py-1.5 text-2xs font-semibold text-slate-600 uppercase tracking-wider">
          Main
        </p>
        {NAV_ITEMS.map(({ href, icon: Icon, label, badge }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}>
              <div className={cn(active ? "nav-item-active" : "nav-item")}>
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{label}</span>
                {badge && (
                  <Badge size="sm" variant="default">{badge}</Badge>
                )}
                {active && <ChevronRight className="w-3 h-3 opacity-50" />}
              </div>
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="px-3 py-1.5 text-2xs font-semibold text-slate-600 uppercase tracking-wider">
            Help
          </p>
          {HELP_ITEMS.map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href}>
              <div className="nav-item">
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </div>
            </Link>
          ))}
        </div>
      </nav>

      {/* Usage widget */}
      <div className="px-3 pb-3">
        <div className="card p-3 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span className="text-xs font-medium text-slate-300">Free Plan</span>
            </div>
            <span className="text-xs text-slate-500">3 / 5 left</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div className="h-full w-[60%] rounded-full bg-brand-500" />
          </div>
          <Link href="/dashboard/billing">
            <Button variant="outline" size="xs" className="w-full">Upgrade to Pro</Button>
          </Link>
        </div>
      </div>

      {/* User profile */}
      <div className="border-t border-white/[0.04] p-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-xs font-bold text-brand-400 shrink-0">
            NG
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">Nisarg Gajjar</p>
            <p className="text-2xs text-slate-500 truncate">nisarg@silvertouch.com</p>
          </div>
          <Button variant="ghost" size="icon-sm" aria-label="Sign out">
            <LogOut className="w-3.5 h-3.5 text-slate-500" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
