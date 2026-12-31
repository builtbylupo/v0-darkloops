import type { GalleryImageItem } from "@/lib/content"
import { cn } from "@/lib/utils"

interface GalleryImageProps {
  image: GalleryImageItem
  /** The `sizes` hint, so phones download the small file. */
  sizes: string
  priority?: boolean
  className?: string
}

export function GalleryImage({ image, sizes, priority = false, className }: GalleryImageProps) {
  const isLandscape = image.width > image.height
  return (
    // next/image is set to unoptimized for this site, so it would not emit the srcset.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/gallery/${image.id}.webp`}
      srcSet={`/gallery/${image.id}-small.webp ${isLandscape ? 800 : 600}w, /gallery/${image.id}.webp ${image.width}w`}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={image.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={cn("bg-foreground/[0.04] object-cover", className)}
    />
  )
}
