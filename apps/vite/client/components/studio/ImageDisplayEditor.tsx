import { useId, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { Crosshair, Monitor, RotateCcw, Smartphone } from "lucide-react"
import type { MediaAsset } from "../../content/projects"
import {
  DEFAULT_DISPLAY,
  MOTION_PRESETS,
  resolveDisplay,
  type DisplayFit,
  type DisplayMode,
  type ImageDisplay,
  type MotionEasing,
  type MotionSettings,
} from "../../content/imageDisplay"
import { resolveSrc } from "../../lib/media"
import { useMediaVersion } from "../../lib/mediaLibrary"
import { ProjectImage } from "../ProjectImage"
import { StudioSection } from "./StudioFields"

function Slider({ label, value, min, max, step, unit = "", disabled, onChange }: { label: string; value: number; min: number; max: number; step: number; unit?: string; disabled?: boolean; onChange: (v: number) => void }) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="89343433b6" data-oid-instance-targetable="true" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
      <div className="flex items-baseline justify-between gap-ds-sm" data-oid="0da9f0dce6" data-oid-instance-targetable="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <label htmlFor={id} className="ds-field-label" data-oid="2a4ae2ae04" data-oid-instance-targetable="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
        <output htmlFor={id} className="text-caption tabular-nums text-muted-foreground" data-oid="45dc6a3261" data-oid-instance-targetable="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:aa2d8f587bfb|expression:0df9eea0bad5">
          {Number.isInteger(step) ? value : value.toFixed(step < 0.1 ? 2 : 1)}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-foreground disabled:opacity-30" data-oid="feb63c15ae" data-oid-instance-targetable="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true"
      />
    </div>
  )
}

const EASINGS: { value: MotionEasing; label: string }[] = [
  { value: "sine.inOut", label: "Gentle (sine in-out)" },
  { value: "power1.out", label: "Soft ease-out" },
  { value: "power2.out", label: "Smooth ease-out" },
  { value: "none", label: "Linear" },
]

type EditorProps = {
  /** Section title (section variant) — e.g. "Hero photo settings". */
  title?: string
  description?: ReactNode
  media: MediaAsset
  display: ImageDisplay | undefined
  onChange: (display: ImageDisplay | undefined) => void
  /** Unique key for radio-group names. */
  idKey: string
  /** "inline" renders without the StudioSection frame (used per gallery image). */
  variant?: "section" | "inline"
  /** Preview frame ratio. Gallery images pass their own ratio so the preview matches the page. */
  previewRatio?: string
}

function Shell({ inline, title, aside, children }: { inline: boolean; title: string; aside: ReactNode; children: ReactNode }) {
  if (inline) return <div className="flex flex-col gap-ds-md" data-oid="207e10da41" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">{children}</div>
  return (
    <StudioSection title={title} aside={aside}>
      {children}
    </StudioSection>
  )
}

/**
 * Display mode, fit / focal point, motion and live preview for ONE image.
 * Used for the project's Hero photo and for every gallery image independently.
 */
export function ImageDisplayEditor({ title = "Image display & motion settings", description, media, display, onChange, idKey, variant = "section", previewRatio }: EditorProps) {
  useMediaVersion()
  const custom = display !== undefined
  const d = resolveDisplay(display)
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop")
  const set = (patch: Partial<ImageDisplay>) => onChange({ ...d, ...patch })
  const setMotion = (patch: Partial<MotionSettings>) => onChange({ ...d, motion: { ...d.motion, ...patch, preset: "custom" } })
  const applyPreset = (preset: keyof typeof MOTION_PRESETS) => onChange({ ...d, motion: { preset, ...MOTION_PRESETS[preset] } })

  const thumbSrc = resolveSrc(media.src)
  const mediaRatio = media.ratio && media.ratio !== "auto" ? media.ratio : "16/9"
  const frameRatio = previewRatio ? (previewRatio === "auto" ? "16/9" : previewRatio) : device === "mobile" ? "390/700" : d.mode === "static" || !custom ? "16/9" : "16/8"

  const pickFocus = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    set({ focusX: Math.min(100, Math.max(0, x)), focusY: Math.min(100, Math.max(0, y)) })
  }

  return (
    <Shell
      inline={variant === "inline"}
      title={title}
      aside={<p className="text-caption text-muted-foreground" data-oid="7a6b42d002" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">{description ?? "How this image appears on the public site. Settings belong to this image only."}</p>}
    >
      <div className="flex flex-wrap items-center justify-between gap-ds-sm border border-border p-ds-md" data-oid="720c3138c8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:p|expression:ce29a0687cb0">
        <p className="text-[14px] font-semibold tracking-[-0.01em]" data-oid="de92a71765" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          {custom ? "Custom display settings are active for this image." : "Using the site's default reveal animation."}
        </p>
        {custom ? (
          <button type="button" onClick={() => onChange(undefined)} className="ds-button ds-button-secondary" data-oid="6948c8ee13" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="ee278cdc39" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            Reset to site default
          </button>
        ) : (
          <button type="button" onClick={() => onChange({ ...DEFAULT_DISPLAY })} className="ds-button ds-button-primary" data-oid="51dcbd5ca5" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            Customise this image
          </button>
        )}
      </div>

      <fieldset disabled={!custom} className="flex flex-col gap-ds-lg disabled:pointer-events-none disabled:opacity-40" data-oid="7ef2db879c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:2a90fd55f497">
        {/* Display mode */}
        <div className="flex flex-col gap-ds-sm" data-oid="59d6582595" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <p className="ds-field-label" data-oid="dcda4ad8a9" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Display mode</p>
          <div role="radiogroup" aria-label="Display mode" className="ds-radio-group grid grid-cols-1 gap-ds-sm md:grid-cols-2" data-oid="8f9e254625" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <label className="ds-radio flex cursor-pointer items-start gap-ds-sm border border-border p-ds-md has-[:checked]:border-foreground" data-oid="c73f21740c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <input type="radio" name={`mode-${idKey}`} checked={d.mode === "static"} onChange={() => set({ mode: "static" as DisplayMode })} className="mt-[3px]" data-oid="de34c9a6b4" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
              <span className="flex flex-col gap-ds-xs" data-oid="8b3a425abe" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                <span className="text-[15px] font-semibold tracking-[-0.01em]" data-oid="73019a9412" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Static</span>
                <span className="text-caption text-muted-foreground" data-oid="18c730f2df" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">No animation. The image stays perfectly still while scrolling.</span>
              </span>
            </label>
            <label className="ds-radio flex cursor-pointer items-start gap-ds-sm border border-border p-ds-md has-[:checked]:border-foreground" data-oid="5bb792a57f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <input type="radio" name={`mode-${idKey}`} checked={d.mode === "motion"} onChange={() => set({ mode: "motion" as DisplayMode })} className="mt-[3px]" data-oid="27730113fb" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
              <span className="flex flex-col gap-ds-xs" data-oid="82a50b0c83" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                <span className="text-[15px] font-semibold tracking-[-0.01em]" data-oid="749c70056e" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Subtle motion</span>
                <span className="text-caption text-muted-foreground" data-oid="5c3ab98d58" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Gentle zoom, parallax and drift tied to scroll. Edges are protected so nothing important is hidden.</span>
              </span>
            </label>
          </div>
        </div>

        {/* Fit + focal point */}
        <div className="grid grid-cols-1 gap-ds-lg xl:grid-cols-[minmax(0,1fr)_260px]" data-oid="1796ea649c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <div className="flex flex-col gap-ds-md" data-oid="bba77208ff" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <div className="flex flex-col gap-ds-sm" data-oid="12080f59a7" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <p className="ds-field-label" data-oid="708ec112ac" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Image fit</p>
              <div role="radiogroup" aria-label="Image fit" className="ds-radio-group grid grid-cols-1 gap-ds-sm md:grid-cols-3" data-oid="b6f1eb3231" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                {([
                  { value: "contain", title: "Contain", text: "Whole image, never cropped." },
                  { value: "cover", title: "Cover", text: "Fills the frame; crops only when needed." },
                  { value: "custom", title: "Custom", text: "Set focal point and scale yourself." },
                ] as { value: DisplayFit; title: string; text: string }[]).map((option) => (
                  <label key={option.value} className="ds-radio flex cursor-pointer items-start gap-ds-sm border border-border p-ds-sm has-[:checked]:border-foreground" data-oid="9e02778de5" data-oid-shared="true">
                    <input type="radio" name={`fit-${idKey}`} checked={d.fit === option.value} onChange={() => set({ fit: option.value })} className="mt-[3px]" data-oid="b03adaf2b3" data-oid-shared="true" />
                    <span className="flex flex-col" data-oid="e50d6488ac" data-oid-shared="true">
                      <span className="text-[14px] font-semibold tracking-[-0.01em]" data-oid="471d12d412" data-oid-shared="true">{option.title}</span>
                      <span className="text-caption text-muted-foreground" data-oid="433a926389" data-oid-shared="true">{option.text}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-3" data-oid="2177e99717" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <Slider label="Horizontal position" value={d.focusX} min={0} max={100} step={1} unit="%" onChange={(focusX) => set({ focusX })} />
              <Slider label="Vertical position" value={d.focusY} min={0} max={100} step={1} unit="%" onChange={(focusY) => set({ focusY })} />
              <Slider label="Image scale" value={d.scale} min={1} max={2} step={0.01} unit="×" disabled={d.fit !== "custom"} onChange={(scale) => set({ scale })} />
            </div>
            <p className="text-caption text-muted-foreground" data-oid="3f6e017f2d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Position works with every fit; scale applies to Custom. Drag on the image to place the focal point.</p>
          </div>

          <div className="flex flex-col gap-ds-xs" data-oid="7181b359cd" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <p className="ds-field-label flex items-center gap-ds-xs" data-oid="629e5442a9" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <Crosshair className="h-[12px] w-[12px]" aria-hidden="true" data-oid="c8c26dafde" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
              Focal point
            </p>
            <div
              role="slider"
              aria-label="Focal point"
              aria-valuetext={`${d.focusX}% horizontal, ${d.focusY}% vertical`}
              tabIndex={0}
              onPointerDown={pickFocus}
              onPointerMove={pickFocus}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 10 : 2
                if (e.key === "ArrowLeft") set({ focusX: Math.max(0, d.focusX - step) })
                else if (e.key === "ArrowRight") set({ focusX: Math.min(100, d.focusX + step) })
                else if (e.key === "ArrowUp") set({ focusY: Math.max(0, d.focusY - step) })
                else if (e.key === "ArrowDown") set({ focusY: Math.min(100, d.focusY + step) })
                else return
                e.preventDefault()
              }}
              className="relative w-full cursor-crosshair touch-none select-none overflow-hidden border border-border bg-muted"
              style={{ aspectRatio: mediaRatio }} data-oid="c26c061726" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:25e7fead97a6|element:span" data-oid-style-dynamic="aspectRatio"
            >
              {thumbSrc && media.type === "image" ? <img src={thumbSrc} alt="" draggable={false} className="pointer-events-none h-full w-full object-contain" data-oid="720e931a88" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" /> : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground/60 outline outline-1 outline-foreground"
                style={{ left: `${d.focusX}%`, top: `${d.focusY}%` }} data-oid="9eadbc075c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-style-dynamic="left,top"
              />
            </div>
          </div>
        </div>

        {/* Motion */}
        {d.mode === "motion" ? (
          <div className="flex flex-col gap-ds-md border-t border-border pt-ds-md" data-oid="ca28e1a008" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="5f89571ff4" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <p className="ds-field-label" data-oid="a703c042bc" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Motion settings</p>
              <div role="group" aria-label="Motion presets" className="flex flex-wrap gap-ds-xs" data-oid="fd6f5fbffa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:button|element:button|element:button|expression:d7d2cc403824">
                <button type="button" aria-pressed={d.motion.preset === "very-subtle"} onClick={() => applyPreset("very-subtle")} className="border border-border px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em] hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="7d164091b8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                  Very subtle
                </button>
                <button type="button" aria-pressed={d.motion.preset === "subtle"} onClick={() => applyPreset("subtle")} className="border border-border px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em] hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="26600a0609" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                  Subtle
                </button>
                <button type="button" aria-pressed={d.motion.preset === "moderate"} onClick={() => applyPreset("moderate")} className="border border-border px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em] hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="71d2c22001" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                  Moderate
                </button>
                {d.motion.preset === "custom" ? <span className="px-ds-sm py-ds-xs text-caption uppercase text-muted-foreground" data-oid="7e0d36c12f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Custom</span> : null}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-3" data-oid="d73fc86e2a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <Slider label="Motion intensity" value={d.motion.intensity} min={0} max={1} step={0.05} onChange={(intensity) => setMotion({ intensity })} />
              <Slider label="Scroll movement (parallax)" value={d.motion.scroll} min={0} max={6} step={0.1} unit="%" onChange={(scroll) => setMotion({ scroll })} />
              <Slider label="Zoom amount" value={d.motion.zoom} min={0} max={12} step={0.5} unit="%" onChange={(zoom) => setMotion({ zoom })} />
              <Slider label="Vertical movement" value={d.motion.vertical} min={0} max={60} step={1} unit="px" onChange={(vertical) => setMotion({ vertical })} />
              <Slider label="Animation duration (smoothing)" value={d.motion.duration} min={0.2} max={2} step={0.1} unit="s" onChange={(duration) => setMotion({ duration })} />
              <div className="ds-field" data-oid="261d1c9e72" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                <label htmlFor={`ease-${idKey}`} className="ds-field-label" data-oid="9caa5736cb" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Easing style</label>
                <select id={`ease-${idKey}`} value={d.motion.easing} onChange={(e) => setMotion({ easing: e.target.value as MotionEasing })} className="ds-input" data-oid="05b318d441" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
                  {EASINGS.map((o) => (
                    <option key={o.value} value={o.value} data-oid="a46d79f57a" data-oid-shared="true">
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-caption text-muted-foreground" data-oid="2e096c0c65" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Values are capped to keep motion restrained. With Cover or Custom fit the image is enlarged just enough to cover its travel, so no edges ever show.</p>
          </div>
        ) : null}
      </fieldset>

      {/* Live preview */}
      <div className="flex flex-col gap-ds-sm" data-oid="9390964dab" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="a0bb116e10" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <p className="ds-field-label" data-oid="5f36ca2406" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="text|expression:79e66a7e9a55|text|expression:b1a4b646ce71">Live preview — {custom ? (d.mode === "static" ? "static" : "subtle motion (looping)") : "site default"} · {d.fit}</p>
          <div role="group" aria-label="Preview device" className="flex border border-border" data-oid="eb12147e96" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <button type="button" aria-pressed={device === "desktop"} aria-label="Desktop" onClick={() => setDevice("desktop")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="8b0a96815f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <Monitor className="h-[14px] w-[14px]" aria-hidden="true" data-oid="cc20cd550c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            </button>
            <button type="button" aria-pressed={device === "mobile"} aria-label="Mobile" onClick={() => setDevice("mobile")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="170aa1b30e" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              <Smartphone className="h-[14px] w-[14px]" aria-hidden="true" data-oid="b76d478411" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            </button>
          </div>
        </div>
        <div className="flex justify-center border border-border bg-muted p-ds-md" data-oid="3808a99b91" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <div data-device={device} className="w-full max-w-[880px] overflow-hidden border border-border bg-background data-[device=mobile]:max-w-[260px]" style={{ aspectRatio: frameRatio }} data-oid="edf0ee9b99" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-style-dynamic="aspectRatio">
            <ProjectImage media={media} display={custom ? d : { ...DEFAULT_DISPLAY, fit: "cover" }} className="h-full" demo={custom} />
          </div>
        </div>
        <p className="text-caption text-muted-foreground" data-oid="396fa79330" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Same renderer as the public site. Motion loops here; on the site it follows scroll. Changes go live when you publish.</p>
      </div>
    </Shell>
  )
}
