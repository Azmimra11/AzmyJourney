import { useMemo, useRef, useState } from "react"
import { Link2, RefreshCw, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { cms, findStringPaths, mapStrings, useDraft } from "../../content/cmsStore"
import { MEDIA_FOLDERS, type MediaFolder, type MediaRecord } from "../../content/cmsTypes"
import { formatDate } from "../../content/cmsInsights"
import { ACCEPTED_MEDIA, formatBytes, newMediaId, replaceUpload, storeUpload } from "../../lib/mediaLibrary"
import { detectRatio } from "../../lib/media"
import { MediaThumb } from "./MediaPicker"
import { EmptyNote, PanelHeader } from "./StudioKit"

type Filter = "All" | MediaFolder

export function MediaLibraryPanel() {
  const doc = useDraft()
  const { media } = doc
  const [filter, setFilter] = useState<Filter>("All")
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [linkUrl, setLinkUrl] = useState("")
  const uploadRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<HTMLInputElement>(null)
  const replaceTarget = useRef<MediaRecord | null>(null)

  const usage = useMemo(() => {
    const map = new Map<string, string[]>()
    for (const r of media) map.set(r.id, findStringPaths(doc, (s) => s === `media:${r.id}`))
    return map
  }, [doc, media])

  const shown = media.filter((m) => filter === "All" || m.folder === filter)
  const folderTarget: MediaFolder = filter === "All" ? "Other" : filter

  const uploadFiles = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return
    setBusy(true)
    const added: MediaRecord[] = []
    for (const file of Array.from(files)) {
      try {
        added.push(await storeUpload(file, folderTarget))
      } catch (err) {
        toast.error(`${file.name}: ${err instanceof Error ? err.message : "upload failed"}`)
      }
    }
    if (added.length) {
      cms.set("media", (list) => [...added, ...list])
      toast.success(`${added.length} file${added.length > 1 ? "s" : ""} added to the library`)
    }
    setBusy(false)
  }

  const replace = async (file: File | undefined) => {
    const target = replaceTarget.current
    if (!file || !target) return
    setBusy(true)
    try {
      const next = await replaceUpload(target, file)
      // Path-linked assets become stored files; any content pointing at the old path follows along.
      const oldPath = target.src
      cms.update((d) => {
        const swapped = oldPath ? mapStrings(d, (s) => (s === oldPath ? `media:${target.id}` : s)) : d
        return { ...swapped, media: d.media.map((m) => (m.id === target.id ? next : m)) }
      })
      toast.success(`Replaced — ${usage.get(target.id)?.length ?? 0} place(s) updated`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Replace failed")
    } finally {
      setBusy(false)
      replaceTarget.current = null
    }
  }

  const remove = (record: MediaRecord) => {
    const used = usage.get(record.id) ?? []
    const msg = used.length
      ? `“${record.name}” is used in ${used.length} place(s). Those slots will show a placeholder. Delete anyway?`
      : `Delete “${record.name}” from the library?`
    if (!window.confirm(msg)) return
    cms.set("media", (list) => list.filter((m) => m.id !== record.id))
  }

  const addLink = async () => {
    const src = linkUrl.trim()
    if (!src) return
    const type: "image" | "video" = /\.(mp4|webm|mov)(\?|$)/i.test(src) ? "video" : "image"
    const ratio = (await detectRatio(type, src)) ?? "16/9"
    const record: MediaRecord = {
      id: newMediaId(),
      name: src.split("/").pop()?.split("?")[0] || src,
      type,
      mime: type === "video" ? "video/mp4" : "image/*",
      size: 0,
      src,
      ratio,
      folder: type === "video" ? "Videos" : folderTarget,
      uploadedAt: new Date().toISOString(),
    }
    cms.set("media", (list) => [record, ...list])
    setLinkUrl("")
  }

  const update = (id: string, patch: Partial<MediaRecord>) => cms.set("media", (list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)))

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="ae2043a0b1" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <PanelHeader
        eyebrow={`${media.length} assets`}
        title="Media library"
        description="Upload once and reuse anywhere. Replacing a file updates every place that uses it, including the live site straight away. Reordering content never breaks a reference."
        actions={
          <button type="button" disabled={busy} onClick={() => uploadRef.current?.click()} className="ds-button ds-button-primary" data-oid="3a8a434669" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
            <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="1ecb10c5a1" />
            {busy ? "Working…" : "Upload files"}
          </button>
        }
      />
      <input ref={uploadRef} type="file" multiple accept={ACCEPTED_MEDIA} className="hidden" onChange={(e) => { void uploadFiles(e.target.files); e.target.value = "" }} data-oid="6a63f0049c" />
      <input ref={replaceRef} type="file" accept={ACCEPTED_MEDIA} className="hidden" onChange={(e) => { void replace(e.target.files?.[0]); e.target.value = "" }} data-oid="0bdbf5f6c6" />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void uploadFiles(e.dataTransfer.files)
        }}
        data-dragging={dragging}
        className="flex flex-col items-start justify-between gap-ds-md border border-dashed border-border p-ds-lg transition-colors duration-200 data-[dragging=true]:border-foreground data-[dragging=true]:bg-muted md:flex-row md:items-center" data-oid="3279a0d6f8"
      >
        <div data-oid="6e44b306d3">
          <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="61384932f8">Drop files here</p>
          <p className="mt-ds-xs text-caption text-muted-foreground" data-oid="8f970f58bb" data-oid-text-editable="false" data-oid-text-source="text|expression:e7a9513383ea|text">JPG, PNG, WebP, GIF, MP4 and WebM. New uploads go into “{folderTarget}”.</p>
        </div>
        <div className="flex w-full gap-ds-sm md:w-auto" data-oid="a802287509">
          <input type="text" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void addLink()} placeholder="…or link a public path / URL" aria-label="Link a path or URL" className="ds-input min-w-0 flex-1 md:w-[320px]" data-oid="9768a84861" />
          <button type="button" onClick={() => void addLink()} className="ds-button ds-button-secondary" data-oid="c4e75e4752">
            <Link2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="34391fd146" />
            Link
          </button>
        </div>
      </div>

      <div className="ds-tabs" data-oid="64ee8d8254">
        <div role="tablist" aria-label="Folders" className="ds-tab-list flex-wrap" data-oid="97f75031a1">
          {(["All", ...MEDIA_FOLDERS] as Filter[]).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className="ds-tab" data-oid="e755ce5931" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:4a0a19218e08|element:span">
              {f} <span className="text-muted-foreground" data-oid="e6cca95a75" data-oid-shared="true">{f === "All" ? media.length : media.filter((m) => m.folder === f).length}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyNote>{media.length === 0 ? "No media yet. Upload files here or from any image field in Studio." : "Nothing in this folder."}</EmptyNote>
      ) : (
        <ul className="grid grid-cols-1 gap-ds-lg sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" data-oid="b8ed25c7e5">
          {shown.map((record, index) => {
            const used = usage.get(record.id) ?? []
            return (
              <li key={record.id} data-index={index} className="flex flex-col border border-border" data-oid="aac02e4e1b" data-oid-shared="true">
                <div className="aspect-[4/3] w-full overflow-hidden border-b border-border" data-oid="4ab1c79a45" data-oid-shared="true">
                  <MediaThumb src={`media:${record.id}`} type={record.type} />
                </div>
                <div className="flex flex-1 flex-col gap-ds-sm p-ds-md" data-oid="6567866a15" data-oid-shared="true">
                  <input type="text" value={record.name} aria-label="File name" onChange={(e) => update(record.id, { name: e.target.value })} className="ds-input font-semibold" data-oid="4a3618cc06" data-oid-shared="true" />
                  <dl className="grid grid-cols-2 gap-x-ds-md gap-y-ds-xs text-caption" data-oid="a7a37d83f4" data-oid-shared="true">
                    <dt className="uppercase text-muted-foreground" data-oid="e4ee8e9b37" data-oid-shared="true">Type</dt>
                    <dd data-oid="99ea3d8112" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:7fa53a3b8163|text|expression:b7888a8bef71">{record.type === "video" ? "Video" : "Image"} · {record.mime.split("/")[1]?.toUpperCase() || "—"}</dd>
                    <dt className="uppercase text-muted-foreground" data-oid="6f0a2f0580" data-oid-shared="true">Size</dt>
                    <dd data-oid="6ff0fbe048" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:2f794a19c633|text|expression:10ece664f765">{record.src ? "Linked" : formatBytes(record.size)} · {record.ratio}</dd>
                    <dt className="uppercase text-muted-foreground" data-oid="702aaa690f" data-oid-shared="true">Added</dt>
                    <dd data-oid="ba353e45ba" data-oid-shared="true">{formatDate(record.uploadedAt)}</dd>
                  </dl>
                  <select value={record.folder} aria-label="Folder" onChange={(e) => update(record.id, { folder: e.target.value as MediaFolder })} className="ds-input" data-oid="a84d95c4be" data-oid-shared="true">
                    {MEDIA_FOLDERS.map((f) => (
                      <option key={f} value={f} data-oid="fd24cfba05" data-oid-shared="true">
                        {f}
                      </option>
                    ))}
                  </select>
                  <div data-oid="a33793260f" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:p|expression:62d7820cebd8">
                    <p className="text-label uppercase text-muted-foreground" data-oid="b4ea9255ed" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:ba1306fa89d1">Used in {used.length}</p>
                    {used.length ? (
                      <ul className="mt-ds-xs flex flex-col gap-[2px]" data-oid="501c15852a" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:6ba07599281b|expression:c55f5efa2187">
                        {used.slice(0, 4).map((u) => (
                          <li key={u} className="truncate text-caption" data-oid="47fb2cb702" data-oid-shared="true">{u}</li>
                        ))}
                        {used.length > 4 ? <li className="text-caption text-muted-foreground" data-oid="4d0c3c80e0" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:f3512845db2a|text">+{used.length - 4} more</li> : null}
                      </ul>
                    ) : (
                      <p className="mt-ds-xs text-caption text-muted-foreground" data-oid="806004cc94" data-oid-shared="true">Not used yet</p>
                    )}
                  </div>
                  <div className="mt-auto grid grid-cols-2 gap-ds-xs pt-ds-sm" data-oid="aa05acb77f" data-oid-shared="true">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        replaceTarget.current = record
                        replaceRef.current?.click()
                      }}
                      className="ds-button ds-button-secondary justify-center" data-oid="b7f5209906" data-oid-shared="true"
                    >
                      <RefreshCw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="0cea80c30f" data-oid-shared="true" />
                      Replace
                    </button>
                    <button type="button" onClick={() => remove(record)} className="ds-button ds-button-secondary justify-center hover:text-destructive" data-oid="fdcb8acc0d" data-oid-shared="true">
                      <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="7a802a6ca6" data-oid-shared="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
