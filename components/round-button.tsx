import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Icon-only control shared by the carousel and the lightbox. Always pass an aria-label. */
export function RoundButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-foreground/15 text-foreground/80 transition-colors duration-200 hover:border-foreground/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-primary motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}
