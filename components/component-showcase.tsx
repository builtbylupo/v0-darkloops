"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Check, TriangleAlert } from "lucide-react"
import { LupoButton } from "./lupo-button"
import { LupoCard } from "./lupo-card"
import { LupoChip } from "./lupo-chip"
import { SectionHeader } from "./section-header"
import { AgentNote } from "./agent-note"
import { cardDescriptions, sectionHeaders } from "@/lib/content"
import { componentContract, contractEntries, type ButtonFlag, type ChipVariant } from "@/lib/component-contract"

const { LupoButton: button, LupoCard: card, LupoChip: chip } = componentContract

const loadingPreviews = [
  { label: "Save", variant: "primary" },
  { label: "Submit", variant: "accent" },
  { label: "Sync", variant: "secondary" },
] as const

const chipIcons: Partial<Record<ChipVariant, ReactNode>> = {
  success: <Check className="w-3 h-3" />,
  warning: <TriangleAlert className="w-3 h-3" />,
}

function Preview({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-sm text-foreground/65 mb-3">{title}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  )
}

export function ComponentShowcase() {
  const [isToggled, setIsToggled] = useState(false)
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({})

  const simulateLoad = (key: string, ms = 1500) => {
    setLoadingStates((prev) => ({ ...prev, [key]: true }))
    setTimeout(() => setLoadingStates((prev) => ({ ...prev, [key]: false })), ms)
  }

  // Keyed by the contract, so a new flag fails the type check until it has a preview.
  const flagPreviews: Record<ButtonFlag, ReactNode> = {
    loading: (
      <>
        {loadingPreviews.map(({ label, variant }) => (
          <LupoButton
            key={label}
            variant={variant}
            loading={loadingStates[label]}
            onClick={() => simulateLoad(label)}
          >
            {label}
          </LupoButton>
        ))}
        <p className="basis-full text-foreground/65 text-xs">Click to preview loading state</p>
      </>
    ),
    disabled: <LupoButton disabled>{button.variants.primary}</LupoButton>,
    isActive: (
      <LupoButton
        variant="ghost"
        isActive={isToggled}
        onClick={() => setIsToggled((on) => !on)}
        aria-pressed={isToggled}
      >
        Notifications
      </LupoButton>
    ),
    asChild: (
      <LupoButton variant="secondary" asChild>
        <Link href="/getting-started">Getting started</Link>
      </LupoButton>
    ),
  }

  return (
    <div className="space-y-8">
      <SectionHeader {...sectionHeaders.components} />

      <AgentNote section="components" />

      <LupoCard variant="surface" hover={false}>
        <h2 className="font-display text-lg text-foreground mb-5">{button.title}</h2>
        <div className="space-y-6">
          <Preview title="Variants">
            {contractEntries(button.variants).map(([variant, label]) => (
              <LupoButton key={variant} variant={variant}>{label}</LupoButton>
            ))}
          </Preview>
          <Preview title="Sizes">
            {contractEntries(button.sizes).map(([size, label]) => (
              <LupoButton key={size} size={size}>{label}</LupoButton>
            ))}
          </Preview>
          {contractEntries<ButtonFlag, { label: string }>(button.flags).map(([flag, { label }]) => (
            <Preview key={flag} title={label}>{flagPreviews[flag]}</Preview>
          ))}
        </div>
      </LupoCard>

      <LupoCard variant="surface" hover={false}>
        <h2 className="font-display text-lg text-foreground mb-5">{card.title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {contractEntries(card.variants).map(([variant, label]) => (
            <LupoCard
              key={variant}
              variant={variant}
              status={variant === "status" ? "active" : undefined}
              className="p-4"
            >
              <h3 className="text-sm font-medium text-foreground mb-1">{label}</h3>
              <p className="text-foreground/65 text-sm">{cardDescriptions[variant]}</p>
            </LupoCard>
          ))}
        </div>
      </LupoCard>

      <LupoCard variant="surface" hover={false}>
        <h2 className="font-display text-lg text-foreground mb-5">{chip.title}</h2>
        <div className="space-y-6">
          <Preview title="Variants">
            {contractEntries(chip.variants).map(([variant, label]) => (
              <LupoChip key={variant} variant={variant} icon={chipIcons[variant]}>{label}</LupoChip>
            ))}
          </Preview>
          <Preview title="Sizes">
            {contractEntries(chip.sizes).map(([size, label]) => (
              <LupoChip key={size} size={size}>{label}</LupoChip>
            ))}
          </Preview>
        </div>
      </LupoCard>
    </div>
  )
}
