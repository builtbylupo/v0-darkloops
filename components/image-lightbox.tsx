"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, X } from "lucide-react"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { GalleryImageItem } from "@/lib/content"
import { GalleryImage } from "./gallery-image"
import { RoundButton } from "./round-button"

interface ImageLightboxProps {
  images: GalleryImageItem[]
  /** Id of the image to open on, or null when closed. */
  openId: string | null
  onClose: () => void
}

export function ImageLightbox({ images, openId, onClose }: ImageLightboxProps) {
  // The dialog has no trigger of its own, so remember what opened it and hand focus back.
  const openerRef = useRef<HTMLElement | null>(null)

  return (
    <Dialog open={openId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={() => {
          openerRef.current = document.activeElement as HTMLElement | null
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          openerRef.current?.focus()
        }}
        className="block h-dvh w-screen max-w-none rounded-none border-0 bg-background p-0 sm:max-w-none"
      >
        {openId && <LightboxSlides images={images} startIndex={images.findIndex(({ id }) => id === openId)} />}
      </DialogContent>
    </Dialog>
  )
}

function LightboxSlides({ images, startIndex }: { images: GalleryImageItem[]; startIndex: number }) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(startIndex)

  useEffect(() => {
    if (!api) return
    const update = () => setCurrent(api.selectedScrollSnap())
    api.on("select", update)
    return () => {
      api.off("select", update)
    }
  }, [api])

  const active = images[current]

  return (
    <Carousel
      setApi={setApi}
      aria-label="Full screen images"
      opts={{ loop: true, startIndex, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      className="flex h-full flex-col [&_[data-slot=carousel-content]]:min-h-0 [&_[data-slot=carousel-content]]:flex-1"
    >
      <div className="flex items-center justify-between p-4 sm:px-6">
        <p className="text-sm tabular-nums text-foreground/65">
          {current + 1} of {images.length}
        </p>
        <DialogClose asChild>
          <RoundButton aria-label="Close">
            <X className="size-4" aria-hidden="true" />
          </RoundButton>
        </DialogClose>
      </div>

      <CarouselContent className="ml-0 h-full">
        {images.map((image, index) => (
          <CarouselItem
            key={image.id}
            aria-label={`${index + 1} of ${images.length}`}
            aria-hidden={index !== current}
            className="flex h-full items-center justify-center px-4 sm:px-6"
          >
            <GalleryImage
              image={image}
              priority={index === startIndex}
              sizes="100vw"
              className="h-auto max-h-full w-auto max-w-full rounded-xl object-contain"
            />
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="flex items-end justify-between gap-6 p-4 pb-6 sm:px-6">
        <div aria-live="polite" className="min-w-0">
          <DialogTitle className="font-display text-2xl font-semibold tracking-tight text-foreground">
            {active.title}
          </DialogTitle>
          <DialogDescription className="mt-1.5 text-sm leading-relaxed text-foreground/65">
            {active.caption}
          </DialogDescription>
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
    </Carousel>
  )
}
