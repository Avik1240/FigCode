"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function Select({
  options,
  value: controlledValue,
  defaultValue,
  onChange,
  placeholder = "Select option…",
  label,
  error,
  hint,
  disabled,
  className,
}: SelectProps) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const value = controlledValue ?? internalValue;
  const selected = options.find((o) => o.value === value);

  const handleSelect = (opt: SelectOption) => {
    if (opt.disabled) return;
    setInternalValue(opt.value);
    onChange?.(opt.value);
    setOpen(false);
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {label && <label className="label">{label}</label>}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "input flex items-center justify-between text-left",
          !value && "text-slate-500",
          error  && "border-red-500/60 focus:border-red-500",
          open   && "border-brand-500 ring-1 ring-brand-500/30"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 truncate">
          {selected?.icon}
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            className="absolute z-50 w-full mt-1 rounded-lg border border-white/[0.08] bg-[#1c1c22] shadow-lg overflow-auto max-h-60 focus:outline-none"
            initial={{ opacity: 0, y: -4, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0,  scaleY: 1    }}
            exit={{   opacity: 0, y: -4,  scaleY: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ transformOrigin: "top" }}
          >
            {options.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={opt.value === value}
                onClick={() => handleSelect(opt)}
                className={cn(
                  "flex items-center justify-between gap-3 px-3 py-2.5 text-sm cursor-pointer",
                  "transition-colors duration-100",
                  opt.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-white/[0.06]",
                  opt.value === value && "text-brand-400"
                )}
              >
                <span className="flex items-center gap-2">
                  {opt.icon}
                  <span>
                    <span className="block font-medium">{opt.label}</span>
                    {opt.description && (
                      <span className="block text-xs text-slate-500 mt-0.5">{opt.description}</span>
                    )}
                  </span>
                </span>
                {opt.value === value && <Check className="w-4 h-4 shrink-0" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {error && <p className="mt-1.5 text-xs text-red-400" role="alert">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
