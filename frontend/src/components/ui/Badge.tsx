import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-medium transition-colors",
  {
    variants: {
      variant: {
        default:  "bg-white/[0.08] text-slate-300 border border-white/[0.06]",
        brand:    "bg-brand-500/10 text-brand-400 border border-brand-500/20",
        outline:  "border border-white/[0.10] text-slate-400",
        success:  "bg-green-500/10 text-green-400 border border-green-500/20",
        warning:  "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
        danger:   "bg-red-500/10 text-red-400 border border-red-500/20",
        accent:   "bg-purple-500/10 text-purple-400 border border-purple-500/20",
        info:     "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      },
      size: {
        sm: "px-2 py-0.5 text-2xs",
        md: "px-2.5 py-0.5 text-xs",
        lg: "px-3 py-1 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props} />
  );
}
