"use client";

import { createContext, useContext, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/* ─── Context ─── */
interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}
const TabsContext = createContext<TabsContextValue>({
  active: "",
  setActive: () => {},
});

/* ─── Root ─── */
interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ defaultValue, value, onValueChange, children, className }: TabsProps) {
  const [internalActive, setInternalActive] = useState(defaultValue);
  const active = value ?? internalActive;

  const setActive = (id: string) => {
    setInternalActive(id);
    onValueChange?.(id);
  };

  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

/* ─── List ─── */
export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1 rounded-lg bg-white/[0.04] border border-white/[0.06] p-1",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ─── Trigger ─── */
interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function TabsTrigger({ value, children, className, icon }: TabsTriggerProps) {
  const { active, setActive } = useContext(TabsContext);
  const isActive = active === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-controls={`tabpanel-${value}`}
      id={`tab-${value}`}
      onClick={() => setActive(value)}
      className={cn(
        "relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md",
        "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
        isActive ? "text-white" : "text-slate-400 hover:text-slate-200"
      )}
    >
      {isActive && (
        <motion.div
          layoutId="tabs-active-bg"
          className="absolute inset-0 rounded-md bg-white/[0.08] border border-white/[0.08]"
          transition={{ type: "spring", duration: 0.3, bounce: 0.1 }}
        />
      )}
      <span className="relative z-10 flex items-center gap-2">
        {icon}
        {children}
      </span>
    </button>
  );
}

/* ─── Content ─── */
interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function TabsContent({ value, children, className }: TabsContentProps) {
  const { active } = useContext(TabsContext);
  if (active !== value) return null;

  return (
    <motion.div
      role="tabpanel"
      id={`tabpanel-${value}`}
      aria-labelledby={`tab-${value}`}
      className={cn("mt-4", className)}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
