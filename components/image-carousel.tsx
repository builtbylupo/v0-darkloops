"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import type { GalleryImageItem } from "@/lib/content"
import { cn } from "@/lib/utils"
import { GalleryImage } from "./gallery-image"
import { RoundButton } from "./round-button"

interface ImageCarouselProps {
  label: string
  images: GalleryImageItem[]
  onOpen: (id: string) => void
}

export function ImageCarousel({ label, images, onOpen }: ImageCarouselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) return
    const update = () => {
      const index = api.selectedScrollSnap()
      setCurrent(index)
      // If a slide has focus, move it along, so Enter opens the slide now showing.
      if (api.containerNode().contains(document.activeElement)) {
        api.slideNodes()[index].querySelector("button")?.focus({ preventScroll: true })
      }
    }
    update()
    api.on("select", update)
    api.on("reInit", update)
    return () => {
      api.off("select", update)
      api.off("reInit", update)
    }
  }, [api])

  const active = images[current]

  return (
    <Carousel
      setApi={setApi}
      aria-label={label}
      opts={{ loop: true, align: "center", breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      className="space-y-5"
    >
      <div className="-mx-4 sm:mx-0 sm:[mask-image:linear-gradient(to_right,transparent,black_9%,black_91%,transparent)]">
        <CarouselContent className="-ml-3 cursor-grab active:cursor-grabbing sm:-ml-4">
          {images.map((image, index) => {
            const isActive = index === current
            return (
              <CarouselItem
                key={image.id}
                aria-label={`${index + 1} of ${images.length}`}
                className="basis-[88%] pl-3 sm:basis-[80%] sm:pl-4"
              >
                <button
                  type="button"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => (isActive ? onOpen(image.id) : api?.scrollTo(index))}
                  aria-label={isActive ? `Open ${image.title} full screen` : `Go to ${image.title}`}
                  className={cn(
                    "block w-full overflow-hidden rounded-2xl transition-[opacity,scale] duration-500 ease-out focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-electric-primary motion-reduce:transition-none",
                    isActive ? "scale-100 opacity-100" : "scale-[0.94] opacity-40",
                  )}
                >
                  <GalleryImage
                    image={image}
                    priority={index === 0}
                    sizes="(min-width: 1008px) 760px, 88vw"
                    className="aspect-video w-full"
                  />
                </button>
              </CarouselItem>
            )
          })}
        </CarouselContent>
      </div>

      <div className="flex items-end justify-between gap-6 sm:px-[10%]">
        <div aria-live="polite" className="min-w-0">
          <p className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{active.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/65 text-pretty">{active.caption}</p>
        </div>
        <div className="flex gap-2">
          <RoundButton aria-label="Previous image" onClick={() => api?.scrollPrev()}>
            <ArrowLeft className="size-4" aria-hidden="true" />
          </RoundButton>
          <RoundButton aria-label="Next image" onClick={() => api?.scrollNext()}>
            <ArrowRight className="size-4" aria-hidden="true" />
          </RoundButton>
        </div>
      </div>

      <div className="flex gap-2 sm:px-[10%]">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => api?.scrollTo(index)}
            aria-label={`Show ${image.title}`}
            aria-current={index === current ? "true" : undefined}
            className="group flex h-6 flex-1 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-primary"
          >
            <span
              className={cn(
                "h-0.5 w-full rounded-full transition-colors duration-300 motion-reduce:transition-none",
                index === current ? "bg-electric-primary" : "bg-foreground/15 group-hover:bg-foreground/40",
              )}
            />
          </button>
        ))}
      </div>
    </Carousel>
  )
}
