import type { GalleryImageItem } from "@/lib/content"
import { cn } from "@/lib/utils"
import { GalleryImage } from "./gallery-image"

interface ImageGridProps {
  /** Images grouped by desktop row. Each row fills the width with nothing cropped. */
  rows: GalleryImageItem[][]
  onOpen: (id: string) => void
}

export function ImageGrid({ rows, onOpen }: ImageGridProps) {
  // Phones show portraits in pairs, so an odd one out at the end takes the full width.
  const portraits = rows.flat().filter(({ width, height }) => width <= height)
  const unpaired = portraits.length % 2 ? portraits[portraits.length - 1] : undefined

  return (
    <div className="grid grid-flow-dense grid-cols-2 gap-3 sm:flex sm:flex-col sm:gap-4">
      {rows.map((row) => (
        <div key={row[0].id} className="contents sm:flex sm:gap-4">
          {row.map((image) => {
            const ratio = image.width / image.height
            const isWideOnPhone = ratio > 1 || image === unpaired
            return (
              <button
                key={image.id}
                type="button"
                onClick={() => onOpen(image.id)}
                aria-label={`Open ${image.title} full screen`}
                style={{ flexGrow: ratio }}
                className={cn(
                  "group relative overflow-hidden rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-primary sm:basis-0",
                  isWideOnPhone && "col-span-2",
                )}
              >
                <GalleryImage
                  image={image}
                  sizes={isWideOnPhone ? "(min-width: 640px) 620px, 92vw" : "(min-width: 640px) 300px, 46vw"}
                  className="h-auto w-full transition-[scale] duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
