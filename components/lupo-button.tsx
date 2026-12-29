import { Children, cloneElement, type ButtonHTMLAttributes, type MouseEvent, type ReactElement, type ReactNode } from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"
import type { ButtonFlag, ButtonSize, ButtonVariant } from "@/lib/component-contract"

interface LupoButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, ButtonFlag>,
    Partial<Record<ButtonFlag, boolean>> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const baseClasses =
  "inline-flex items-center justify-center font-medium transition-all duration-200 ease-in-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-primary disabled:opacity-50 disabled:pointer-events-none relative overflow-hidden select-none"

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-base rounded-xl",
  lg: "px-8 py-3.5 text-lg rounded-xl",
}

const spinnerSizeClasses: Record<ButtonSize, string> = {
  sm: "w-3 h-3",
  md: "w-4 h-4",
  lg: "w-5 h-5",
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "electric-blue-gradient border border-foreground/20 text-background-dark hover:shadow-lg hover:scale-[1.02] blue-glow",
  secondary:
    "bg-background/40 border border-foreground/20 text-foreground hover:border-foreground/40 hover:bg-background/60 hover:scale-[1.02]",
  accent: "bg-electric-primary text-on-electric blue-glow hover:scale-[1.02] hover:brightness-110",
  outlined:
    "bg-transparent border border-dashed border-foreground/25 text-foreground/80 hover:border-foreground/60 hover:text-foreground hover:scale-[1.02]",
  ghost:
    "bg-transparent border border-foreground/20 text-foreground/65 hover:border-foreground/40 hover:text-foreground/80 hover:scale-[1.02]",
  shimmer: "bg-background/30 border border-foreground/20 text-foreground hover:bg-background/50 hover:scale-[1.02]",
  gradient: "electric-gradient neon-glow border border-foreground/30 text-background-dark hover:scale-[1.02]",
}

const activeGhostClasses =
  "bg-electric-primary border-electric-primary text-on-electric hover:border-electric-primary hover:text-on-electric blue-glow"

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("animate-spin-slow", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

function blockClick(event: MouseEvent) {
  event.preventDefault()
  event.stopPropagation()
}

export function LupoButton({
  variant = "primary",
  size = "md",
  isActive = false,
  loading = false,
  disabled = false,
  asChild = false,
  className,
  children,
  ...props
}: LupoButtonProps) {
  // The spinner sits over the label instead of beside it, so the button keeps its
  // width. The label stays in the accessibility tree and keeps the button named.
  const renderContent = (label: ReactNode) => (
    <>
      {variant === "shimmer" && (
        <span
          className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/10 to-transparent animate-shimmer pointer-events-none"
          aria-hidden="true"
        />
      )}
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <Spinner className={spinnerSizeClasses[size]} />
        </span>
      )}
      <span className={cn("inline-flex items-center gap-2", loading && "opacity-0")}>{label}</span>
    </>
  )

  const inert = disabled || loading
  const sharedProps = {
    ...props,
    className: cn(
      baseClasses,
      sizeClasses[size],
      variantClasses[variant],
      variant === "ghost" && isActive && activeGhostClasses,
      loading && "pointer-events-none",
      asChild && disabled && "opacity-50 pointer-events-none",
      className,
    ),
    "aria-busy": loading,
    // Loading uses aria-disabled, not disabled, so keyboard focus stays on the button.
    "aria-disabled": inert || undefined,
    // Capture phase, so it also stops a handler or link on an asChild element.
    ...(inert && { onClickCapture: blockClick }),
  }

  if (asChild) {
    const child = Children.only(children) as ReactElement<{ children?: ReactNode }>
    return (
      <Slot {...sharedProps} {...(disabled && { tabIndex: -1 })}>
        {cloneElement(child, undefined, renderContent(child.props.children))}
      </Slot>
    )
  }

  return (
    <button {...sharedProps} disabled={disabled}>
      {renderContent(children)}
    </button>
  )
}
