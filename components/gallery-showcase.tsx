"use client"

import { useState } from "react"
import { featuredImageIds, galleryRows, sectionHeaders } from "@/lib/content"
import { AgentNote } from "./agent-note"
import { ImageCarousel } from "./image-carousel"
import { ImageGrid } from "./image-grid"
import { ImageLightbox } from "./image-lightbox"
import { SectionHeader } from "./section-header"

const images = galleryRows.flat()
const featured = featuredImageIds.flatMap((id) => images.filter((image) => image.id === id))

export function GalleryShowcase() {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="space-y-8">
      <SectionHeader {...sectionHeaders.gallery} />

      <AgentNote section="gallery" />

      <section aria-labelledby="carousel-heading">
        <h2 id="carousel-heading" className="sr-only">Carousel</h2>
        <ImageCarousel label="Featured images" images={featured} onOpen={setOpenId} />
      </section>

      <section aria-labelledby="grid-heading" className="pt-8">
        <h2 id="grid-heading" className="mb-5 font-display text-lg text-foreground">All images</h2>
        <ImageGrid rows={galleryRows} onOpen={setOpenId} />
      </section>

      <ImageLightbox images={images} openId={openId} onClose={() => setOpenId(null)} />
    </div>
  )
}
