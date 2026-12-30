import type React from "react"
import { cn } from "@/lib/utils"
import type { CardFlag, CardStatus, CardVariant } from "@/lib/component-contract"

interface LupoCardProps extends React.HTMLAttributes<HTMLDivElement>, Partial<Record<CardFlag, boolean>> {
  variant?: CardVariant
  status?: CardStatus
}

// The full border comes first: tailwind-merge drops border-l-* when a later class sets every side.
const statusClasses: Record<CardStatus, string> = {
  success: "border border-success/20 border-l-4 border-l-success",
  warning: "border border-warning/20 border-l-4 border-l-warning",
  error: "border border-error/20 border-l-4 border-l-error",
  active: "border border-electric-primary/20 border-l-4 border-l-electric-primary electric-glow",
}

// Patterns fade out toward the left, where text starts, so they never sit behind most of it.
const patternMask = "linear-gradient(to left, black, transparent 60%)"

export function LupoCard({ variant = "surface", status, hover = true, className, children, ...props }: LupoCardProps) {
  const baseClasses =
    "rounded-xl p-6 transition-all duration-200 ease-in-out relative overflow-hidden"

  const hoverClasses = hover
    ? "hover:scale-[1.02] hover:shadow-hover cursor-pointer"
    : ""

  const variantClasses: Record<CardVariant, string> = {
    surface: "bg-background/40 backdrop-blur-sm border border-foreground/10 card-shadow",
    accent: "bg-electric-primary/10 backdrop-blur-sm border border-electric-primary/20 border-l-4 border-l-electric-primary electric-glow",
    grid: "bg-background/40 backdrop-blur-sm border border-foreground/10 card-shadow",
    shimmer: "bg-background/30 backdrop-blur-sm border border-foreground/10 card-shadow",
    "dot-matrix": "bg-background/40 backdrop-blur-sm border border-dashed border-foreground/20 card-shadow",
    status: cn("bg-background/40 backdrop-blur-sm card-shadow", status ? statusClasses[status] : "border border-foreground/10"),
  }

  return (
    <div className={cn(baseClasses, hoverClasses, variantClasses[variant], className)} {...props}>
      {/* Grid pattern */}
      {variant === "grid" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(90deg, color-mix(in oklab, var(--foreground) 20%, transparent) 1px, transparent 1px),
              linear-gradient(color-mix(in oklab, var(--foreground) 20%, transparent) 1px, transparent 1px)
            `,
            backgroundSize: "20px 20px",
            maskImage: patternMask,
          }}
        />
      )}

      {/* Shimmer effect */}
      {variant === "shimmer" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/5 to-transparent skew-x-12 animate-shimmer pointer-events-none"
        />
      )}

      {/* Dot matrix pattern */}
      {variant === "dot-matrix" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle, color-mix(in oklab, var(--foreground) 40%, transparent) 1px, transparent 1px)",
            backgroundSize: "8px 8px",
            maskImage: patternMask,
          }}
        />
      )}

      {children}
    </div>
  )
}
