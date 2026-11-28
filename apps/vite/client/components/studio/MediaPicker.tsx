import { useEffect, useRef, useState } from "react"
import { Film, ImagePlus, Images, Upload, X } from "lucide-react"
import { toast } from "sonner"
import { cms, useDraft } from "../../content/cmsStore"
import type { MediaFolder, MediaRecord } from "../../content/cmsTypes"
import { resolveSrc } from "../../lib/media"
import { ACCEPTED_MEDIA, getMediaRecord, isLibraryRef, libraryId, storeUpload, useMediaVersion } from "../../lib/mediaLibrary"

/** Square preview of a library record or any media reference. */
export function MediaThumb({ src, type, className = "h-full w-full" }: { src: string; type: "image" | "video"; className?: string }) {
  useMediaVersion()
  const url = resolveSrc(src)
  if (!url) {
    return (
      <div className={`flex items-center justify-center bg-muted text-muted-foreground ${className}`} data-oid="ac519c34b2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true" data-oid-classname-dynamic="true">
        {type === "video" ? <Film className="h-[18px] w-[18px]" aria-hidden="true" data-oid="ae2e944916" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" /> : <Images className="h-[18px] w-[18px]" aria-hidden="true" data-oid="aaaf6ab7ea" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />}
      </div>
    )
  }
  return type === "video" ? (
    <video src={url} muted playsInline preload="metadata" className={`bg-muted object-cover ${className}`} data-oid="71f85b2e2f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-classname-dynamic="true" />
  ) : (
    <img src={url} alt="" className={`bg-muted object-cover ${className}`} onError={(e) => { e.currentTarget.hidden = true }} data-oid="655f4182ed" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-classname-dynamic="true" />
  )
}

type PickerProps = {
  onClose: () => void
  onPick: (record: MediaRecord) => void
  type?: "image" | "video"
  folder: MediaFolder
}

/** Choose an existing asset from the media library (or upload a new one into it). */
export function MediaPickerDialog({ onClose, onPick, type, folder }: PickerProps) {
  const { media } = useDraft()
  const [query, setQuery] = useState("")
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const list = media.filter((m) => (!type || m.type === type) && m.name.toLowerCase().includes(query.toLowerCase()))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const upload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const record = await storeUpload(file, folder)
      cms.set("media", (l) => [record, ...l])
      onPick(record)
      onClose()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-foreground/40 p-ds-xl" role="dialog" aria-modal="true" aria-label="Media library" onClick={onClose} data-oid="d696034659" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <div data-lenis-prevent className="flex max-h-[85vh] w-full max-w-[1100px] flex-col border border-foreground bg-background" onClick={(e) => e.stopPropagation()} data-oid="dc8f9ef3ed" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <div className="flex items-center justify-between gap-ds-md border-b border-border px-ds-lg py-ds-md" data-oid="beab160c21" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <div data-oid="2bbdeccecb" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <p className="text-label uppercase text-muted-foreground" data-oid="46fd7a884c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Media library</p>
            <h2 className="mt-ds-xs text-[28px] font-semibold tracking-[-0.04em]" data-oid="1d5fa0ed9f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Choose an asset</h2>
          </div>
          <div className="flex items-center gap-ds-sm" data-oid="9598283309" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" aria-label="Search media" className="ds-input w-[220px]" data-oid="3f8c8b4f80" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="ds-button ds-button-primary" data-oid="144212ffb8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false">
              <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="0de16536f2" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
              {busy ? "Uploading…" : "Upload new"}
            </button>
            <input ref={fileRef} type="file" accept={ACCEPTED_MEDIA} className="hidden" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = "" }} data-oid="29ca771a7c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            <button type="button" aria-label="Close" onClick={onClose} className="ds-button ds-button-secondary px-ds-sm" data-oid="954af9dafa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <X className="h-[14px] w-[14px]" aria-hidden="true" data-oid="a37fbafc2a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-ds-lg" data-oid="2e41bda529" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          {list.length === 0 ? (
            <p className="border border-dashed border-border p-ds-xl text-center text-[15px] text-muted-foreground" data-oid="21f63feed8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              {media.length === 0 ? "The library is empty — upload a JPG, PNG, WebP, MP4 or WebM file." : "No assets match."}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-ds-md md:grid-cols-4 xl:grid-cols-5" data-oid="d794185258" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              {list.map((record, index) => (
                <li key={record.id} data-index={index} data-oid="ff23348b3a" data-oid-shared="true">
                  <button type="button" onClick={() => { onPick(record); onClose() }} className="group flex w-full flex-col gap-ds-xs text-left" data-oid="a71921159d" data-oid-shared="true">
                    <div className="aspect-square w-full overflow-hidden border border-border transition-colors duration-200 group-hover:border-foreground" data-oid="160f683fd4" data-oid-shared="true">
                      <MediaThumb src={`media:${record.id}`} type={record.type} />
                    </div>
                    <span className="truncate text-[13px] font-semibold tracking-[-0.01em]" data-oid="2d1991bf92" data-oid-shared="true">{record.name}</span>
                    <span className="text-caption uppercase text-muted-foreground" data-oid="0710ddc874" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:d4439955ae0b|text|expression:648d189cabec">{record.folder} · {record.type}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

/** Display name for a stored reference. */
export function refLabel(src: string) {
  if (!src) return ""
  if (isLibraryRef(src)) return getMediaRecord(libraryId(src))?.name ?? "Library asset (missing)"
  if (src.startsWith("data:")) return "Embedded upload"
  return src
}

/** Compact image picker for a single string reference (favicon, OG image …). */
export function AssetField({ label, value, onChange, folder, hint, square }: { label: string; value: string; onChange: (value: string) => void; folder: MediaFolder; hint?: string; square?: boolean }) {
  const [open, setOpen] = useState(false)
  const [path, setPath] = useState(isLibraryRef(value) ? "" : value)
  useEffect(() => {
    if (!isLibraryRef(value)) setPath(value)
  }, [value])
  return (
    <div className="ds-field" data-oid="61c9bbfa4c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:p|element:div|expression:70c2c2107ff2|expression:a31e5e0e2d01">
      <p className="ds-field-label" data-oid="d2a190feef" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</p>
      <div className="flex items-start gap-ds-md border border-border p-ds-sm" data-oid="43968efd7d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <div className={`${square ? "h-[64px] w-[64px]" : "h-[72px] w-[128px]"} shrink-0 overflow-hidden border border-border`} data-oid="ef1e15faa5" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-classname-dynamic="true">
          <MediaThumb src={value} type="image" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-ds-xs" data-oid="4944acd78d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <p className="truncate text-[13px] font-semibold tracking-[-0.01em]" data-oid="5a7578d2fe" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{value ? refLabel(value) : "No image selected"}</p>
          <input
            type="text"
            value={path}
            placeholder={isLibraryRef(value) ? "Using a library asset — or paste a path / URL" : "path/in/public.png or https://…"}
            onChange={(e) => setPath(e.target.value)}
            onBlur={() => path.trim() !== value && (path.trim() || !isLibraryRef(value)) && onChange(path.trim())}
            className="ds-input"
            aria-label={`${label} path or URL`} data-oid="71a6c3b121" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-attr-dynamic="placeholder"
          />
          <div className="flex flex-wrap gap-ds-xs" data-oid="9a315b4f1f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:button|expression:269b7b61eec0">
            <button type="button" onClick={() => setOpen(true)} className="ds-button ds-button-secondary" data-oid="97d5983890" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <ImagePlus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="589e4e01c1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
              Choose / upload
            </button>
            {value ? (
              <button type="button" onClick={() => { setPath(""); onChange("") }} className="ds-button ds-button-secondary" data-oid="c253a98f6c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {hint ? <p className="text-caption text-muted-foreground" data-oid="41bcbe14bb" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{hint}</p> : null}
      {open ? <MediaPickerDialog type="image" folder={folder} onClose={() => setOpen(false)} onPick={(r) => { setPath(""); onChange(`media:${r.id}`) }} /> : null}
    </div>
  )
}
