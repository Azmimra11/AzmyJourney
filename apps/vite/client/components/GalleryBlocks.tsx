import type { GalleryBlock, MediaAsset } from "../content/projects"
import { Media } from "./Media"
import { ProjectImage } from "./ProjectImage"
import { Reveal } from "./Reveal"

/**
 * One gallery image. With Studio display settings it renders through ProjectImage at the
 * image's own aspect ratio (same dimensions as before); otherwise the default scroll reveal.
 */
function GalleryMedia({ media, speed }: { media: MediaAsset; speed?: number }) {
  if (media.display) return <ProjectImage media={media} display={media.display} ratio={media.ratio || "16/9"} />
  return <Media media={media} scroll="reveal" speed={speed} />
}

/** Renders a project's gallery blocks — full-bleed, inset, pairs and text plates. */
export function GalleryBlocks({ blocks }: { blocks: GalleryBlock[] }) {
  return (
    <div data-design-id="section:gallery" className="flex flex-col gap-[20px] md:gap-ds-2xl" data-oid="b2780015c4" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {blocks.map((block, index) => {
        if (block.kind === "text") {
          return (
            <Reveal key={index} className="grid grid-cols-1 px-ds-md py-ds-2xl md:grid-cols-4 md:px-[20px] md:py-ds-3xl">
              <p data-type-role="section-heading" className="text-[36px] font-semibold leading-[1] tracking-[-0.045em] md:col-span-3 md:col-start-2 md:text-[72px]" data-oid="c61c233576" data-oid-shared="true">{block.text}</p>
            </Reveal>
          )
        }
        if (block.kind === "pair") {
          return (
            <Reveal key={index} className="px-ds-md md:px-[20px]">
              <div className="grid grid-cols-1 gap-[20px] md:grid-cols-2" data-oid="0e6409162d" data-oid-shared="true">
                <GalleryMedia media={block.media[0]} speed={0.7} />
                <GalleryMedia media={block.media[1]} speed={1.3} />
              </div>
              {block.caption ? <p data-type-role="caption" className="mt-ds-sm text-label uppercase text-muted-foreground" data-oid="3f61c07edf" data-oid-shared="true">{block.caption}</p> : null}
            </Reveal>
          )
        }
        if (block.kind === "inset") {
          return (
            <Reveal key={index} className="grid grid-cols-1 px-ds-md md:grid-cols-4 md:px-[20px]">
              <div className="md:col-span-2 md:col-start-2" data-oid="1408fc2fd3" data-oid-shared="true" data-oid-text-editable="false">
                <GalleryMedia media={block.media} />
                {block.caption ? <p data-type-role="caption" className="mt-ds-sm text-label uppercase text-muted-foreground" data-oid="db14c8edb9" data-oid-shared="true">{block.caption}</p> : null}
              </div>
            </Reveal>
          )
        }
        return (
          <Reveal key={index} className="px-ds-md md:px-[20px]">
            <GalleryMedia media={block.media} speed={1.2} />
            {block.caption ? <p data-type-role="caption" className="mt-ds-sm text-label uppercase text-muted-foreground" data-oid="e44d90aeae" data-oid-shared="true">{block.caption}</p> : null}
          </Reveal>
        )
      })}
    </div>
  )
}
