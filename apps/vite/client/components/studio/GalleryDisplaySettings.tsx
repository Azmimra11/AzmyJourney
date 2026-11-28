import { ChevronDown } from "lucide-react"
import type { GalleryBlock, MediaAsset } from "../../content/projects"
import { resolveDisplay, type ImageDisplay } from "../../content/imageDisplay"
import { MediaThumb } from "./MediaPicker"
import { ImageDisplayEditor } from "./ImageDisplayEditor"
import { StudioSection } from "./StudioFields"

type Entry = { blockIndex: number; slot: 0 | 1; media: MediaAsset; place: string }

const PLACE: Record<Exclude<GalleryBlock["kind"], "text">, string> = {
  full: "Full-width",
  inset: "Inset",
  pair: "Pair",
}

/** Every image in the gallery, in page order, with where it sits. */
function galleryImages(blocks: GalleryBlock[]): Entry[] {
  const out: Entry[] = []
  blocks.forEach((block, blockIndex) => {
    if (block.kind === "text") return
    if (block.kind === "pair") {
      out.push({ blockIndex, slot: 0, media: block.media[0], place: `${PLACE.pair} · left` })
      out.push({ blockIndex, slot: 1, media: block.media[1], place: `${PLACE.pair} · right` })
    } else {
      out.push({ blockIndex, slot: 0, media: block.media, place: PLACE[block.kind] })
    }
  })
  return out
}

function summary(display: ImageDisplay | undefined) {
  if (!display) return "Site default reveal"
  const d = resolveDisplay(display)
  return `${d.mode === "static" ? "Static" : "Subtle motion"} · ${d.fit[0].toUpperCase()}${d.fit.slice(1)}`
}

/**
 * GALLERY IMAGE SETTINGS — independent display & motion settings for each gallery image.
 * Settings are stored on the image itself (media.display), so they travel with the image
 * when blocks are reordered or duplicated, and never affect the hero or other images.
 */
export function GalleryDisplaySettings({ projectId, blocks, onChange }: { projectId: string; blocks: GalleryBlock[]; onChange: (blocks: GalleryBlock[]) => void }) {
  const images = galleryImages(blocks)

  const setDisplay = (entry: Entry, display: ImageDisplay | undefined) => {
    onChange(
      blocks.map((block, i) => {
        if (i !== entry.blockIndex || block.kind === "text") return block
        const patch = (m: MediaAsset): MediaAsset => {
          const next = { ...m, display }
          if (!display) delete next.display
          return next
        }
        if (block.kind === "pair") {
          return { ...block, media: entry.slot === 0 ? [patch(block.media[0]), block.media[1]] : [block.media[0], patch(block.media[1])] }
        }
        return { ...block, media: patch(block.media) }
      }),
    )
  }

  return (
    <StudioSection
      title="Gallery image settings"
      aside={<p className="text-caption text-muted-foreground" data-oid="44661ec38f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">Display mode, fit and motion for each gallery image on the project page. Every image is configured on its own; layout, order and sizes stay as they are.</p>}
    >
      {images.length === 0 ? (
        <p className="border border-dashed border-border p-ds-md text-caption text-muted-foreground" data-oid="98f8821ad4">This gallery has no images yet. Add media blocks in the Gallery section below.</p>
      ) : (
        <ol className="flex flex-col gap-ds-sm" data-oid="577316d178">
          {images.map((entry, index) => (
            <li key={`${projectId}-${entry.blockIndex}-${entry.slot}`} data-oid="727aa8a2ac" data-oid-shared="true">
              <details className="group border border-border open:border-foreground" data-oid="e615b043f3" data-oid-shared="true">
                <summary className="flex cursor-pointer list-none items-center gap-ds-md p-ds-sm [&::-webkit-details-marker]:hidden" data-oid="bde34a5e4e" data-oid-shared="true">
                  <span className="h-[48px] w-[64px] shrink-0 overflow-hidden border border-border" data-oid="d8201e888b" data-oid-shared="true">
                    <MediaThumb src={entry.media.src} type={entry.media.type} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col" data-oid="bd8b18eb62" data-oid-shared="true">
                    <span className="truncate text-[14px] font-semibold tracking-[-0.01em]" data-oid="cbe217178f" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:c46a6127bc5a|element:span">
                      {`Gallery image ${String(index + 1).padStart(2, "0")}`}
                      <span className="text-muted-foreground" data-oid="4508c2a513" data-oid-shared="true">{` — block ${String(entry.blockIndex + 1).padStart(2, "0")} · ${entry.place}`}</span>
                    </span>
                    <span className="text-caption uppercase text-muted-foreground" data-oid="635521c496" data-oid-shared="true">{summary(entry.media.display)}</span>
                  </span>
                  <ChevronDown className="h-[16px] w-[16px] shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" data-oid="359ccc0f9b" data-oid-shared="true" />
                </summary>
                <div className="border-t border-border p-ds-md" data-oid="b919bb5183" data-oid-shared="true">
                  <ImageDisplayEditor
                    variant="inline"
                    idKey={`${projectId}-g${entry.blockIndex}-${entry.slot}`}
                    media={entry.media}
                    display={entry.media.display}
                    previewRatio={entry.media.ratio || "16/9"}
                    onChange={(display) => setDisplay(entry, display)}
                  />
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
    </StudioSection>
  )
}
