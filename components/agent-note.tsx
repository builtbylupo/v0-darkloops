"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { Terminal, Copy, Check, ChevronDown } from "lucide-react"
import { formatSpec } from "@/lib/component-contract"
import { agentNotes } from "@/lib/content"
import { cn } from "@/lib/utils"

type CopyTarget = "spec" | "prompt"

/**
 * Agent-directed callout: a slim bar that expands to the directive and spec.
 * Closed on phones and open from the md breakpoint until someone toggles it.
 * Width is owned here (not by callers) so every instance renders identically
 * across sections. The text and JSON stay in the DOM while closed, so an agent
 * reading the page still gets them.
 */
export function AgentNote({ section }: { section: keyof typeof agentNotes }) {
  const note = agentNotes[section]
  const contentId = useId()
  const [copied, setCopied] = useState<CopyTarget | null>(null)
  // null until mounted: CSS picks the default for the viewport, so nothing jumps on load.
  const [isOpen, setIsOpen] = useState<boolean | null>(null)

  useEffect(() => {
    setIsOpen(window.matchMedia("(min-width: 48rem)").matches)
  }, [])

  const copy = useCallback(async (target: CopyTarget, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(target)
      setTimeout(() => setCopied((current) => (current === target ? null : current)), 2000)
    } catch {
      // Clipboard unavailable
    }
  }, [])

  if (!note) return null

  const specText = formatSpec(note.usage)

  return (
    <aside
      aria-label="Agent context"
      data-agent-note={section}
      className="mx-auto w-full max-w-3xl rounded-xl border border-foreground/10 bg-background"
    >
      <div className="flex items-center gap-3 pr-3">
        <h2 className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen ?? false}
            aria-controls={contentId}
            className="flex min-h-12 w-full items-center gap-2.5 rounded-xl pl-4 text-left font-mono text-xs uppercase tracking-wider text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-electric-primary"
          >
            <Terminal className="size-4 shrink-0 text-electric-primary" aria-hidden="true" />
            For the agent
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-foreground/65 transition-transform duration-200 motion-reduce:transition-none",
                isOpen === null ? "md:rotate-180" : isOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        </h2>
        {note.prompt && (
          <CopyButton
            label="Copy prompt"
            copied={copied === "prompt"}
            onClick={() => copy("prompt", note.prompt as string)}
          />
        )}
      </div>

      <div
        id={contentId}
        className={cn(
          "border-t border-foreground/10 px-4 pb-4 pt-3",
          isOpen === null ? "hidden md:block" : !isOpen && "hidden",
        )}
      >
        <p className="text-sm leading-relaxed text-foreground/75 text-pretty">{note.directive}</p>

        <div className="mb-2 mt-3 flex items-center justify-between gap-3">
          <h3 className="font-mono text-xs uppercase tracking-wider text-foreground/65">Spec</h3>
          <CopyButton label="Copy spec" copied={copied === "spec"} onClick={() => copy("spec", specText)} />
        </div>
        <dl className="flex flex-col gap-1 font-mono text-xs leading-relaxed">
          {note.usage.map((fact) => (
            <div key={fact.key} className="flex flex-col sm:flex-row sm:gap-2">
              <dt className="shrink-0 font-medium text-foreground">{fact.key}:</dt>
              <dd className="min-w-0 break-words text-foreground/75">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <script
        type="application/json"
        data-agent-context={section}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(note) }}
      />

      <p className="sr-only" role="status" aria-live="polite">
        {copied === "spec" ? "Spec copied to clipboard" : copied === "prompt" ? "Prompt copied to clipboard" : ""}
      </p>
    </aside>
  )
}

function CopyButton({ label, copied, onClick }: { label: string; copied: boolean; onClick: () => void }) {
  const Icon = copied ? Check : Copy
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-xs transition-colors",
        copied
          ? "border-success/40 bg-success/15 text-success"
          : "border-electric-primary/20 bg-electric-primary/[0.06] text-electric-primary hover:border-electric-primary/40 hover:bg-electric-primary/10 hover:text-electric-primary",
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {copied ? "Copied" : label}
    </button>
  )
}
