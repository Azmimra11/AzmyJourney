import { useId, useRef, useState, type ReactNode } from "react"
import { Upload, ScanLine, Images } from "lucide-react"
import type { MediaAsset } from "../../content/projects"
import { detectRatio } from "../../lib/media"
import { ACCEPTED_MEDIA, guessFolder, isLibraryRef, storeUpload } from "../../lib/mediaLibrary"
import { cms } from "../../content/cmsStore"
import type { MediaRecord } from "../../content/cmsTypes"
import { MediaPickerDialog, refLabel } from "./MediaPicker"
import { Media } from "../Media"

type TextFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  multiline?: boolean
  rows?: number
}

export function TextField({ label, value, onChange, placeholder, hint, multiline, rows = 4 }: TextFieldProps) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="02f72ee4ef" data-oid-component-root="true" data-oid-text-editable="false" data-oid-text-source="element:label|expression:e6f3baa0cbc9|expression:be6de79fe58f">
      <label htmlFor={id} className="ds-field-label" data-oid="b20e74578b">{label}</label>
      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="ds-input min-h-[96px] resize-y py-ds-sm" data-oid="98c918fa4b" data-oid-attr-dynamic="placeholder"
        />
      ) : (
        <input id={id} type="text" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="ds-input" data-oid="47a961f090" data-oid-attr-dynamic="placeholder" />
      )}
      {hint ? <p className="text-caption text-muted-foreground" data-oid="9aece7d772">{hint}</p> : null}
    </div>
  )
}

type SelectFieldProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function SelectField<T extends string>({ label, value, options, onChange }: SelectFieldProps<T>) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="2792487dfd" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <label htmlFor={id} className="ds-field-label" data-oid="1818e3d3ca" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="ds-input" data-oid="d16a15f111" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        {options.map((o) => (
          <option key={o.value} value={o.value} data-oid="9d5786914f" data-oid-shared="true">{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function StudioSection({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="dd24986415" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-sm" data-oid="12788e66ce" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:h3|expression:b77cad146760">
        <h3 className="text-label uppercase text-muted-foreground" data-oid="251a376201" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{title}</h3>
        {aside}
      </div>
      <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="38714c0970" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{children}</div>
    </section>
  )
}

const RATIO_PRESETS = ["auto", "16/9", "3/2", "16/10", "7/5", "4/3", "1/1", "4/5", "3/4", "2/3", "9/16"]

type MediaFieldProps = {
  label: string
  media: MediaAsset
  onChange: (media: MediaAsset) => void
}

/**
 * Edit one image / video slot. Replacing the file (upload or new path/URL)
 * re-measures the asset so its true aspect ratio is kept automatically —
 * unless "Keep current frame" is on, in which case the new asset is cropped
 * into the existing frame and the layout stays pixel-identical.
 */
export function MediaField({ label, media, onChange }: MediaFieldProps) {
  const isStored = media.src.startsWith("data:") || isLibraryRef(media.src)
  const [pickerOpen, setPickerOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const [keepFrame, setKeepFrame] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [draftSrc, setDraftSrc] = useState(isStored ? "" : media.src)
  const id = useId()

  const set = (patch: Partial<MediaAsset>) => onChange({ ...media, ...patch })

  const applySrc = async (src: string, knownRatio?: string) => {
    if (src === media.src && !knownRatio) return
    if (keepFrame || !src) {
      set({ src })
      return
    }
    if (knownRatio) {
      set({ src, ratio: knownRatio })
      setStatus(`Ratio matched to asset: ${knownRatio}`)
      return
    }
    set({ src })
    setStatus("Measuring asset…")
    const ratio = await detectRatio(media.type, src)
    if (ratio) {
      onChange({ ...media, src, ratio })
      setStatus(`Ratio matched to asset: ${ratio}`)
    } else {
      setStatus("Couldn't load this asset — check the path or URL.")
    }
  }

  const onUpload = async (file: File | undefined) => {
    if (!file) return
    setStatus("Adding to media library…")
    try {
      const record = await storeUpload(file, guessFolder(label, file.type))
      cms.set("media", (list) => [record, ...list])
      applyRecord(record, "Uploaded to the media library")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Upload failed")
    }
  }

  const applyRecord = (record: MediaRecord, verb = "Using library asset") => {
    setDraftSrc("")
    onChange({ ...media, type: record.type, src: `media:${record.id}`, ratio: keepFrame || record.ratio === "auto" ? media.ratio : record.ratio })
    setStatus(keepFrame ? `${verb} — cropped into the current frame.` : `${verb} · ratio ${record.ratio}`)
  }

  const remeasure = async () => {
    setStatus("Measuring asset…")
    const ratio = await detectRatio(media.type, media.src)
    if (ratio) {
      set({ ratio })
      setStatus(`Ratio matched to asset: ${ratio}`)
    } else setStatus("Couldn't load this asset.")
  }

  return (
    <div className="grid grid-cols-1 gap-ds-md border border-border p-ds-md md:grid-cols-[220px_1fr]" data-oid="d39c7f2240" data-oid-component-root="true">
      <div className="flex flex-col gap-ds-sm" data-oid="1b02d066b9" data-oid-text-editable="false">
        <p className="text-label uppercase" data-oid="b40ec1f23d">{label}</p>
        <Media media={media} />
        {status ? <p className="text-caption text-muted-foreground" data-oid="2815b2973d">{status}</p> : null}
      </div>
      <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="d978ac8614" data-oid-text-editable="false">
        <SelectField
          label="Type"
          value={media.type}
          options={[
            { value: "image", label: "Image" },
            { value: "video", label: "Video (MP4 / WebM)" },
          ]}
          onChange={(type) => set({ type })}
        />
        <SelectField
          label="Fit"
          value={media.fit ?? "cover"}
          options={[
            { value: "cover", label: "Cover (fill frame)" },
            { value: "contain", label: "Contain (show whole asset)" },
          ]}
          onChange={(fit) => set({ fit })}
        />
        <div className="ds-field md:col-span-2" data-oid="04db23976e">
          <label htmlFor={id} className="ds-field-label" data-oid="adb8fe490a">File path or URL</label>
          <div className="flex gap-ds-sm" data-oid="c8a2207b6f" data-oid-text-editable="false" data-oid-text-source="element:input|element:button|element:button|expression:7561b9188b05|element:input">
            <input
              id={id}
              type="text"
              value={isStored && !draftSrc ? "" : draftSrc}
              placeholder={isStored ? `Library: ${refLabel(media.src)}` : "projects/my-project/hero.jpg or https://…"}
              onChange={(e) => setDraftSrc(e.target.value)}
              onBlur={() => void applySrc(draftSrc.trim())}
              onKeyDown={(e) => {
                if (e.key === "Enter") void applySrc(draftSrc.trim())
              }}
              className="ds-input min-w-0 flex-1" data-oid="80438a30d3" data-oid-attr-dynamic="placeholder"
            />
            <button type="button" onClick={() => fileRef.current?.click()} className="ds-button ds-button-secondary shrink-0" data-oid="ecb89ba8a3">
              <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="3e651cba7c" />
              Upload
            </button>
            <button type="button" onClick={() => setPickerOpen(true)} className="ds-button ds-button-secondary shrink-0" data-oid="8106d6e12b">
              <Images className="h-[14px] w-[14px]" aria-hidden="true" data-oid="41240f78f3" />
              Library
            </button>
            {pickerOpen ? <MediaPickerDialog folder={guessFolder(label)} onClose={() => setPickerOpen(false)} onPick={(record) => applyRecord(record)} /> : null}
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_MEDIA}
              className="hidden"
              onChange={(e) => {
                void onUpload(e.target.files?.[0])
                e.target.value = ""
              }} data-oid="583b54dd91"
            />
          </div>
        </div>
        <TextField label="Alt text / description" value={media.alt} onChange={(alt) => set({ alt })} placeholder="Describe the image for screen readers" />
        <div className="ds-field" data-oid="c5d8dd369f">
          <label htmlFor={`${id}-ratio`} className="ds-field-label" data-oid="514798d19f">Aspect ratio</label>
          <div className="flex gap-ds-sm" data-oid="aecd30d8cf">
            <input
              id={`${id}-ratio`}
              type="text"
              list={`${id}-ratios`}
              value={media.ratio}
              onChange={(e) => set({ ratio: e.target.value })}
              className="ds-input min-w-0 flex-1" data-oid="a560004d5c"
            />
            <datalist id={`${id}-ratios`} data-oid="4892492f95">
              {RATIO_PRESETS.map((r) => (
                <option key={r} value={r} data-oid="a42d979811" data-oid-shared="true" />
              ))}
            </datalist>
            <button type="button" onClick={() => void remeasure()} className="ds-button ds-button-secondary shrink-0" title="Measure the asset's real proportions" data-oid="782912c0d8">
              <ScanLine className="h-[14px] w-[14px]" aria-hidden="true" data-oid="d61ece3a88" />
              Match
            </button>
          </div>
        </div>
        {media.type === "video" ? (
          <TextField label="Poster frame (path or URL)" value={media.poster ?? ""} onChange={(poster) => set({ poster: poster || undefined })} placeholder="Shown before the video loads" />
        ) : null}
        <label className="flex items-center gap-ds-sm text-caption text-muted-foreground md:col-span-2" data-oid="897d2cd90b">
          <input type="checkbox" checked={keepFrame} onChange={(e) => setKeepFrame(e.target.checked)} data-oid="dddbab11e0" />
          Keep current frame when replacing (crop new asset instead of matching its proportions)
        </label>
      </div>
    </div>
  )
}
