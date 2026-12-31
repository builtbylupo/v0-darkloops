"use client"

import Link from "next/link"
import Image from "next/image"
import { LupoCard } from "@/components/lupo-card"
import { Navigation } from "@/components/navigation"
import { logoFiles } from "@/lib/content"
import { cn } from "@/lib/utils"

export default function GettingStartedPage() {
  const handleSectionChange = () => {
    // Empty handler for consistency with Navigation props but no behavior needed for this page
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation activeSection="getting-started" onSectionChange={handleSectionChange} />

      <main className="max-w-[1008px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="space-y-12">
          <header className="space-y-4">
            <h1 className="font-display text-4xl font-semibold text-foreground tracking-tight">
              Getting Started
            </h1>
            <p className="text-foreground/65 text-lg max-w-2xl leading-relaxed">
              Welcome to the DarkLup Design System. This guide provides quick steps to start building, and specialized instructions for AI agents processing this documentation.
            </p>
          </header>

          <section aria-labelledby="screenshots" className="space-y-6">
            <h2 id="screenshots" className="font-display text-2xl font-medium text-foreground mb-4">
              Screenshots
            </h2>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[5fr_2fr]">
              <LupoCard variant="surface" className="space-y-4">
                <h3 className="text-foreground font-medium">Web View</h3>
                <div className="relative aspect-[16/10] rounded-lg overflow-hidden border border-foreground/10">
                  <Image
                    src="/images/screenshot-web.webp"
                    alt="DarkLup home page on desktop, dark theme"
                    fill
                    className="object-cover"
                  />
                </div>
              </LupoCard>
              <LupoCard variant="surface" className="space-y-4">
                <h3 className="text-foreground font-medium">Mobile View</h3>
                <div className="relative aspect-[390/844] w-full max-w-[200px] mx-auto rounded-lg overflow-hidden border border-foreground/10">
                  <Image
                    src="/images/screenshot-mobile.webp"
                    alt="DarkLup home page on a phone, dark theme"
                    fill
                    className="object-cover"
                  />
                </div>
              </LupoCard>
            </div>
          </section>

          <section aria-labelledby="logos" className="space-y-6">
            <h2 id="logos" className="font-display text-2xl font-medium text-foreground mb-4">
              Logos
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {logoFiles.map(({ file, label, surface }) => (
                <li key={file} className="overflow-hidden rounded-xl border border-foreground/10">
                  <div className={cn("flex h-40 items-center justify-center px-8", surface)}>
                    <Image src={`/logos/${file}`} alt={`DarkLup logo, ${label.toLowerCase()}`} width={160} height={40} className="h-10 w-auto" />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-foreground/10 px-4 py-3 text-sm">
                    <span className="text-foreground">{label}</span>
                    <a href={`/logos/${file}`} download className="text-electric-primary underline-offset-4 hover:underline" aria-label={`Download the ${label.toLowerCase()} logo as SVG`}>
                      Download SVG
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="human-instructions" className="space-y-6">
            <h2 id="human-instructions" className="font-display text-2xl font-medium text-foreground mb-4">
              For Humans
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <LupoCard variant="surface">
                <h3 className="text-foreground font-medium mb-2">1. Explore the primitives</h3>
                <p className="text-foreground/65 text-sm leading-relaxed">
                  Start by reviewing the Components section to familiarize yourself with the building blocks of the system.
                </p>
              </LupoCard>
              <LupoCard variant="surface">
                <h3 className="text-foreground font-medium mb-2">2. Apply the theme</h3>
                <p className="text-foreground/65 text-sm leading-relaxed">
                  Use the defined color and typography tokens. Never hardcode colors; rely on semantic tokens like <code className="bg-foreground/10 px-1 py-0.5 rounded">bg-background</code> and <code className="bg-foreground/10 px-1 py-0.5 rounded">text-electric-primary</code>.
                </p>
              </LupoCard>
            </div>
          </section>

          <section aria-labelledby="agent-instructions" className="space-y-6">
            <h2 id="agent-instructions" className="font-display text-2xl font-medium text-foreground mb-4">
              For AI Agents
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <LupoCard variant="surface">
                <h3 className="text-foreground font-medium mb-2">1. Read the spec</h3>
                <p className="text-foreground/65 text-sm leading-relaxed">
                  The <Link href="/#components" className="text-electric-primary underline underline-offset-4 hover:text-foreground transition-colors">Components section</Link> lists every prop and value for <code className="bg-foreground/10 px-1 py-0.5 rounded">LupoButton</code>, <code className="bg-foreground/10 px-1 py-0.5 rounded">LupoCard</code> and <code className="bg-foreground/10 px-1 py-0.5 rounded">LupoChip</code>, as text and as JSON.
                </p>
              </LupoCard>
              <LupoCard variant="surface">
                <h3 className="text-foreground font-medium mb-2">2. Stay within it</h3>
                <p className="text-foreground/65 text-sm leading-relaxed">
                  Use only the documented variants and tokens. If a request needs something the spec doesn&apos;t cover, say so and ask instead of inventing a variant.
                </p>
              </LupoCard>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
