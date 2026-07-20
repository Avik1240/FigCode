"use client";

import { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0e] disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        brand:
          "bg-brand-600 text-white hover:bg-brand-500 shadow-sm hover:shadow-glow-sm",
        outline:
          "border border-white/[0.10] bg-transparent text-slate-300 hover:bg-white/[0.04] hover:border-white/[0.16] hover:text-white",
        ghost:
          "bg-transparent text-slate-400 hover:bg-white/[0.04] hover:text-white",
        danger:
          "bg-red-600 text-white hover:bg-red-500",
        success:
          "bg-green-600 text-white hover:bg-green-500",
        secondary:
          "bg-white/[0.06] text-slate-200 hover:bg-white/[0.10]",
        glass:
          "glass glass-hover text-slate-200",
        link:
          "text-brand-400 underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        xs:  "h-7  px-2.5 text-xs",
        sm:  "h-8  px-3   text-sm",
        md:  "h-9  px-4   text-sm",
        lg:  "h-11 px-6   text-base",
        xl:  "h-12 px-8   text-base",
        icon:"h-9  w-9",
        "icon-sm": "h-7 w-7",
        "icon-lg": "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "secondary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled ?? loading}
        {...props}
      >
        {loading ? (
          <>
            <svg
              className="animate-spin h-4 w-4 shrink-0"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            {children}
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
