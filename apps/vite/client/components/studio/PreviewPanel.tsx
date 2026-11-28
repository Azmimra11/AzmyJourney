import { useEffect, useRef, useState } from "react"
import { Monitor, RotateCw, Smartphone, Tablet, X } from "lucide-react"
import { useDraft } from "../../content/cmsStore"

type Device = "desktop" | "tablet" | "mobile"
const SIZES: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1112 },
  mobile: { width: 390, height: 844 },
}

/**
 * Live preview: the real public site in an iframe, rendering the unsaved draft
 * (same components, typography and animations). Nothing is published.
 */
export function PreviewPanel({ path, onPathChange, onClose }: { path: string; onPathChange: (path: string) => void; onClose: () => void }) {
  const { projects } = useDraft()
  const [device, setDevice] = useState<Device>("desktop")
  const [reloadKey, setReloadKey] = useState(0)
  const [box, setBox] = useState({ width: 0, height: 0 })
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBox({ width: entry.contentRect.width, height: entry.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const size = SIZES[device]
  const scale = box.width ? Math.min(1, box.width / size.width, device !== "desktop" ? box.height / size.height : 1) : 0
  const frameHeight = device === "desktop" && scale ? box.height / scale : size.height
  const base = import.meta.env.BASE_URL.replace(/\/$/, "")
  const src = `${base}${path === "/" ? "/" : path}?preview=draft`
  const visible = projects.filter((p) => !p.hidden)

  return (
    <aside data-lenis-prevent className="flex h-full flex-col border-l border-foreground bg-muted" data-oid="70a34cc0f3" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-wrap items-center justify-between gap-ds-sm border-b border-border bg-background px-ds-md py-ds-sm" data-oid="6f0e1aca54">
        <div className="flex items-center gap-ds-sm" data-oid="9d212a0ace">
          <p className="text-label uppercase" data-oid="20f79ab02e">Live preview</p>
          <span className="text-caption uppercase text-muted-foreground" data-oid="8b24502d09">Draft · not published</span>
        </div>
        <div className="flex items-center gap-ds-xs" data-oid="e8ce556031">
          <select value={path} onChange={(e) => onPathChange(e.target.value)} aria-label="Preview page" className="ds-input h-[32px] w-[190px] py-0 text-[13px]" data-oid="18ecb895f7" data-oid-text-editable="false" data-oid-text-source="element:option|element:option|element:option|expression:ed5822d364e6">
            <option value="/" data-oid="114234fa80">Home</option>
            <option value="/information" data-oid="b6afc81591">Information</option>
            <option value="/contact" data-oid="97d32fb582">Contact</option>
            {visible.map((p) => (
              <option key={p.id} value={`/projects/${p.slug}`} data-oid="cef53149fa" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:e773d3ef6c8c">
                Project — {p.title}
              </option>
            ))}
          </select>
          <div role="group" aria-label="Device" className="flex border border-border" data-oid="8bab0f9b1a">
            <button type="button" aria-pressed={device === "desktop"} aria-label="Desktop" onClick={() => setDevice("desktop")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="79c11cd344">
              <Monitor className="h-[14px] w-[14px]" aria-hidden="true" data-oid="c58cfe0aed" />
            </button>
            <button type="button" aria-pressed={device === "tablet"} aria-label="Tablet" onClick={() => setDevice("tablet")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="8e81ae5ec9">
              <Tablet className="h-[14px] w-[14px]" aria-hidden="true" data-oid="52803fbbd9" />
            </button>
            <button type="button" aria-pressed={device === "mobile"} aria-label="Mobile" onClick={() => setDevice("mobile")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="39cfa3f1e0">
              <Smartphone className="h-[14px] w-[14px]" aria-hidden="true" data-oid="caab960082" />
            </button>
          </div>
          <button type="button" aria-label="Reload preview" onClick={() => setReloadKey((k) => k + 1)} className="ds-button ds-button-secondary px-ds-sm" data-oid="1634e520ab">
            <RotateCw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="2938968935" />
          </button>
          <button type="button" aria-label="Close preview" onClick={onClose} className="ds-button ds-button-secondary px-ds-sm" data-oid="038454e90b">
            <X className="h-[14px] w-[14px]" aria-hidden="true" data-oid="f6431f4c32" />
          </button>
        </div>
      </div>
      <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden" data-oid="0ba6bd3beb">
        {scale ? (
          <div
            className="absolute left-1/2 top-0 origin-top border-x border-border bg-background"
            style={{ width: size.width, height: frameHeight, transform: `translateX(-50%) scale(${scale})` }} data-oid="e0c7cfee0e" data-oid-style-dynamic="width,height,transform"
          >
            <iframe key={`${src}-${device}-${reloadKey}`} src={src} title="Site preview" className="h-full w-full border-0" data-oid="f40e149a59" />
          </div>
        ) : null}
      </div>
      <p className="border-t border-border bg-background px-ds-md py-ds-xs text-caption text-muted-foreground" data-oid="7989387b5e" data-oid-text-editable="false" data-oid-text-source="expression:e203f133a259|text|expression:43511b0cbfef|text">
        {device === "desktop" ? "1440px desktop" : device === "tablet" ? "834px tablet" : "390px mobile"} · {Math.round(scale * 100)}% · Updates as you type
      </p>
    </aside>
  )
}
