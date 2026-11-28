import { ArrowDown, ArrowUp, Copy, Trash2 } from "lucide-react"
import type { GalleryBlock, MediaAsset } from "../../content/projects"
import { MediaField, TextField } from "./StudioFields"

const emptyMedia = (ratio = "3/2"): MediaAsset => ({ type: "image", src: "", alt: "", ratio })

const BLOCK_LABELS: Record<GalleryBlock["kind"], string> = {
  full: "Full-width media",
  inset: "Inset media (centered, 2 columns)",
  pair: "Pair — two media side by side",
  text: "Statement text plate",
}

type Props = {
  projectId: string
  blocks: GalleryBlock[]
  onChange: (blocks: GalleryBlock[]) => void
}

export function GalleryEditor({ projectId, blocks, onChange }: Props) {
  const update = (index: number, block: GalleryBlock) => onChange(blocks.map((b, i) => (i === index ? block : b)))
  const remove = (index: number) => onChange(blocks.filter((_, i) => i !== index))
  const duplicate = (index: number) => {
    const next = [...blocks]
    next.splice(index + 1, 0, structuredClone(blocks[index]))
    onChange(next)
  }
  const move = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= blocks.length) return
    const next = [...blocks]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    onChange(next)
  }
  const add = (kind: GalleryBlock["kind"]) => {
    const block: GalleryBlock =
      kind === "text"
        ? { kind: "text", text: "A single line that frames the work." }
        : kind === "pair"
          ? { kind: "pair", media: [emptyMedia("4/5"), emptyMedia("4/5")] }
          : { kind, media: emptyMedia(kind === "full" ? "16/9" : "3/2") }
    onChange([...blocks, block])
  }

  return (
    <div className="flex flex-col gap-ds-md" data-oid="6f876e694c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="expression:29f8ec24b764|element:ol|element:div">
      {blocks.length === 0 ? (
        <p className="border border-dashed border-border p-ds-md text-caption text-muted-foreground" data-oid="be637213f2">No gallery blocks yet. Add one below — it renders with the existing project template and scroll reveals.</p>
      ) : null}

      <ol className="flex flex-col gap-ds-md" data-oid="a8a7e78f03">
        {blocks.map((block, index) => (
          <li key={`${projectId}-${index}-${block.kind}`} className="flex flex-col gap-ds-md border border-border p-ds-md" data-oid="c833612c9e" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:fe825fa72726">
            <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="4a28d75ac7" data-oid-shared="true" data-oid-instance-targetable="true">
              <p className="text-label uppercase" data-oid="1c53d2a7a5" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:aeb1b4ddaa5b|text|expression:631cce000841">
                {String(index + 1).padStart(2, "0")} — {BLOCK_LABELS[block.kind]}
              </p>
              <div className="flex items-center gap-ds-xs" data-oid="fc50b1eafb" data-oid-shared="true" data-oid-instance-targetable="true">
                <button type="button" aria-label="Move block up" disabled={index === 0} onClick={() => move(index, -1)} className="ds-button ds-button-secondary px-ds-sm" data-oid="ee07c487e3" data-oid-shared="true" data-oid-instance-targetable="true">
                  <ArrowUp className="h-[14px] w-[14px]" aria-hidden="true" data-oid="f7b451876d" data-oid-shared="true" data-oid-instance-targetable="true" />
                </button>
                <button type="button" aria-label="Move block down" disabled={index === blocks.length - 1} onClick={() => move(index, 1)} className="ds-button ds-button-secondary px-ds-sm" data-oid="d842ed1b28" data-oid-shared="true" data-oid-instance-targetable="true">
                  <ArrowDown className="h-[14px] w-[14px]" aria-hidden="true" data-oid="cfda8882c1" data-oid-shared="true" data-oid-instance-targetable="true" />
                </button>
                <button type="button" aria-label="Duplicate block" onClick={() => duplicate(index)} className="ds-button ds-button-secondary px-ds-sm" data-oid="ac0b12c770" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Copy className="h-[14px] w-[14px]" aria-hidden="true" data-oid="ee03d3a69f" data-oid-shared="true" data-oid-instance-targetable="true" />
                </button>
                <button type="button" aria-label="Remove block" onClick={() => remove(index)} className="ds-button ds-button-secondary px-ds-sm" data-oid="b421a13dc3" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="8ff59d6bed" data-oid-shared="true" data-oid-instance-targetable="true" />
                </button>
              </div>
            </div>

            {block.kind === "text" ? (
              <TextField label="Statement" multiline rows={2} value={block.text} onChange={(text) => update(index, { ...block, text })} />
            ) : block.kind === "pair" ? (
              <>
                <MediaField label="Left" media={block.media[0]} onChange={(m) => update(index, { ...block, media: [m, block.media[1]] })} />
                <MediaField label="Right" media={block.media[1]} onChange={(m) => update(index, { ...block, media: [block.media[0], m] })} />
                <TextField label="Caption" value={block.caption ?? ""} onChange={(caption) => update(index, { ...block, caption: caption || undefined })} />
              </>
            ) : (
              <>
                <MediaField label="Media" media={block.media} onChange={(media) => update(index, { ...block, media })} />
                <TextField label="Caption" value={block.caption ?? ""} onChange={(caption) => update(index, { ...block, caption: caption || undefined })} />
              </>
            )}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-ds-sm" data-oid="7f53d31aad">
        <button type="button" onClick={() => add("full")} className="ds-button ds-button-secondary" data-oid="8e8817a476">+ Full media</button>
        <button type="button" onClick={() => add("inset")} className="ds-button ds-button-secondary" data-oid="a811da6793">+ Inset media</button>
        <button type="button" onClick={() => add("pair")} className="ds-button ds-button-secondary" data-oid="e7e850ed10">+ Pair</button>
        <button type="button" onClick={() => add("text")} className="ds-button ds-button-secondary" data-oid="f4ecad318a">+ Text plate</button>
      </div>
    </div>
  )
}
