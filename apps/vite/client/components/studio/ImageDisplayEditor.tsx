import { useId, useState, type PointerEvent as ReactPointerEvent } from "react"
import { Crosshair, Monitor, RotateCcw, Smartphone } from "lucide-react"
import type { Project } from "../../content/projects"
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
    <div className="ds-field" data-disabled={disabled} data-oid="89343433b6" data-oid-instance-targetable="true" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" >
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

export function ImageDisplayEditor({ project, onChange }: { project: Project; onChange: (display: ImageDisplay | undefined) => void }) {
  useMediaVersion()
  const custom = project.display !== undefined
  const d = resolveDisplay(project.display)
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop")
  const set = (patch: Partial<ImageDisplay>) => onChange({ ...d, ...patch })
  const setMotion = (patch: Partial<MotionSettings>, keepPreset = false) =>
    onChange({ ...d, motion: { ...d.motion, ...patch, preset: keepPreset ? d.motion.preset : "custom" } })
  const applyPreset = (preset: keyof typeof MOTION_PRESETS) => onChange({ ...d, motion: { preset, ...MOTION_PRESETS[preset] } })

  const thumbSrc = resolveSrc(project.thumbnail.src)

  const pickFocus = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.type === "pointermove" && e.buttons !== 1) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    set({ focusX: Math.min(100, Math.max(0, x)), focusY: Math.min(100, Math.max(0, y)) })
  }

  return (
    <StudioSection
      title="Image display & motion settings"
      aside={
        <p className="text-caption text-muted-foreground" data-oid="466d34a7e2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
          How this project's thumbnail appears on the public Projects page. Settings belong to this project only.
        </p>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-ds-sm border border-border p-ds-md" data-oid="3996251b77" data-oid-text-editable="false" data-oid-text-source="element:p|expression:ce29a0687cb0">
        <p className="text-[14px] font-semibold tracking-[-0.01em]" data-oid="f8db146cd1">
          {custom ? "Custom display settings are active for this project." : "Using the site's default reveal animation."}
        </p>
        {custom ? (
          <button type="button" onClick={() => onChange(undefined)} className="ds-button ds-button-secondary" data-oid="4018a849d3">
            <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="6ad96f5ee9" />
            Reset to site default
          </button>
        ) : (
          <button type="button" onClick={() => onChange({ ...DEFAULT_DISPLAY })} className="ds-button ds-button-primary" data-oid="5f9fea5901">
            Customise this image
          </button>
        )}
      </div>

      <fieldset disabled={!custom} className="flex flex-col gap-ds-lg disabled:pointer-events-none disabled:opacity-40" data-oid="268c365905" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:0b91f27c4efe">
        {/* 01 — Display mode */}
        <div className="flex flex-col gap-ds-sm" data-oid="23232f0468">
          <p className="ds-field-label" data-oid="761e5092b2">Display mode</p>
          <div role="radiogroup" aria-label="Display mode" className="ds-radio-group grid grid-cols-1 gap-ds-sm md:grid-cols-2" data-oid="49baeb4701">
            {([
              { value: "static", title: "Static fullscreen", text: "No animation. Fills the full screen width and height; the image stays perfectly still while scrolling." },
              { value: "motion", title: "Subtle motion", text: "Gentle zoom, parallax and vertical drift tied to scroll. Edges are protected so nothing important is hidden." },
            ] as { value: DisplayMode; title: string; text: string }[]).map((option) => (
              <label key={option.value} className="ds-radio flex cursor-pointer items-start gap-ds-sm border border-border p-ds-md has-[:checked]:border-foreground" data-oid="0a9aff6c7a" data-oid-shared="true">
                <input type="radio" name={`mode-${project.id}`} checked={d.mode === option.value} onChange={() => set({ mode: option.value })} className="mt-[3px]" data-oid="9341915f4d" data-oid-shared="true" />
                <span className="flex flex-col gap-ds-xs" data-oid="3c4e8cc9ba" data-oid-shared="true">
                  <span className="text-[15px] font-semibold tracking-[-0.01em]" data-oid="b020916341" data-oid-shared="true">{option.title}</span>
                  <span className="text-caption text-muted-foreground" data-oid="f758fed5b6" data-oid-shared="true">{option.text}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 02 — Fit + focal point */}
        <div className="grid grid-cols-1 gap-ds-lg xl:grid-cols-[minmax(0,1fr)_280px]" data-oid="7c73284be9">
          <div className="flex flex-col gap-ds-md" data-oid="5c7bd1fd31">
            <div className="flex flex-col gap-ds-sm" data-oid="99de7e438b">
              <p className="ds-field-label" data-oid="684a5c740a">Image fit</p>
              <div role="radiogroup" aria-label="Image fit" className="ds-radio-group grid grid-cols-1 gap-ds-sm md:grid-cols-3" data-oid="aeeea0206f">
                {([
                  { value: "contain", title: "Contain", text: "Whole image, never cropped." },
                  { value: "cover", title: "Cover", text: "Fills the frame; crops only when needed." },
                  { value: "custom", title: "Custom", text: "Set focal point and scale yourself." },
                ] as { value: DisplayFit; title: string; text: string }[]).map((option) => (
                  <label key={option.value} className="ds-radio flex cursor-pointer items-start gap-ds-sm border border-border p-ds-sm has-[:checked]:border-foreground" data-oid="b9f314877f" data-oid-shared="true">
                    <input type="radio" name={`fit-${project.id}`} checked={d.fit === option.value} onChange={() => set({ fit: option.value })} className="mt-[3px]" data-oid="3b5a3651b0" data-oid-shared="true" />
                    <span className="flex flex-col" data-oid="ec880bec31" data-oid-shared="true">
                      <span className="text-[14px] font-semibold tracking-[-0.01em]" data-oid="2c4e0e62a4" data-oid-shared="true">{option.title}</span>
                      <span className="text-caption text-muted-foreground" data-oid="aa8ec1e66e" data-oid-shared="true">{option.text}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-3" data-oid="c5ac77ea17">
              <Slider label="Horizontal position" value={d.focusX} min={0} max={100} step={1} unit="%" onChange={(focusX) => set({ focusX })} />
              <Slider label="Vertical position" value={d.focusY} min={0} max={100} step={1} unit="%" onChange={(focusY) => set({ focusY })} />
              <Slider label="Image scale" value={d.scale} min={1} max={2} step={0.01} unit="×" disabled={d.fit !== "custom"} onChange={(scale) => set({ scale })} />
            </div>
            <p className="text-caption text-muted-foreground" data-oid="76a0fefdac">Position works with every fit; scale applies to Custom. Drag on the image to place the focal point.</p>
          </div>

          <div className="flex flex-col gap-ds-xs" data-oid="df8be8b815">
            <p className="ds-field-label flex items-center gap-ds-xs" data-oid="b501da2d5e">
              <Crosshair className="h-[12px] w-[12px]" aria-hidden="true" data-oid="f372b3a7b2" />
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
              style={{ aspectRatio: project.thumbnail.ratio && project.thumbnail.ratio !== "auto" ? project.thumbnail.ratio : "16/9" }} data-oid="0572ec14fb" data-oid-text-editable="false" data-oid-text-source="expression:ed9d56cc730e|element:span" data-oid-style-dynamic="aspectRatio"
            >
              {thumbSrc && project.thumbnail.type === "image" ? <img src={thumbSrc} alt="" draggable={false} className="pointer-events-none h-full w-full object-contain" data-oid="6bf9fb3425" /> : null}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground/60 outline outline-1 outline-foreground"
                style={{ left: `${d.focusX}%`, top: `${d.focusY}%` }} data-oid="7c54fe6041" data-oid-style-dynamic="left,top"
              />
            </div>
          </div>
        </div>

        {/* 03 — Motion */}
        {d.mode === "motion" ? (
          <div className="flex flex-col gap-ds-md border-t border-border pt-ds-md" data-oid="b68198a33f">
            <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="7ff11f727d">
              <p className="ds-field-label" data-oid="bfe87b34ce">Motion settings</p>
              <div role="group" aria-label="Motion presets" className="flex flex-wrap gap-ds-xs" data-oid="41e1caeef4" data-oid-text-editable="false" data-oid-text-source="expression:dfeffb422ca4|expression:d7d2cc403824">
                {([
                  ["very-subtle", "Very subtle"],
                  ["subtle", "Subtle"],
                  ["moderate", "Moderate"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={d.motion.preset === value}
                    onClick={() => applyPreset(value)}
                    className="border border-border px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em] hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="c910f3134a" data-oid-shared="true"
                  >
                    {label}
                  </button>
                ))}
                {d.motion.preset === "custom" ? <span className="px-ds-sm py-ds-xs text-caption uppercase text-muted-foreground" data-oid="9ea7acd240">Custom</span> : null}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-ds-md md:grid-cols-3" data-oid="fcc3eeb381">
              <Slider label="Motion intensity" value={d.motion.intensity} min={0} max={1} step={0.05} onChange={(intensity) => setMotion({ intensity })} />
              <Slider label="Scroll movement (parallax)" value={d.motion.scroll} min={0} max={6} step={0.1} unit="%" onChange={(scroll) => setMotion({ scroll })} />
              <Slider label="Zoom intensity" value={d.motion.zoom} min={0} max={12} step={0.5} unit="%" onChange={(zoom) => setMotion({ zoom })} />
              <Slider label="Vertical movement" value={d.motion.vertical} min={0} max={60} step={1} unit="px" onChange={(vertical) => setMotion({ vertical })} />
              <Slider label="Animation duration (smoothing)" value={d.motion.duration} min={0.2} max={2} step={0.1} unit="s" onChange={(duration) => setMotion({ duration })} />
              <div className="ds-field" data-oid="15b9ff63e1">
                <label htmlFor={`ease-${project.id}`} className="ds-field-label" data-oid="f6cc705454">Easing style</label>
                <select id={`ease-${project.id}`} value={d.motion.easing} onChange={(e) => setMotion({ easing: e.target.value as MotionEasing })} className="ds-input" data-oid="b34f806dc0">
                  {EASINGS.map((o) => (
                    <option key={o.value} value={o.value} data-oid="a889f5a706" data-oid-shared="true">
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="text-caption text-muted-foreground" data-oid="57b2bb3c39">Values are capped to keep motion restrained. With Cover or Custom fit, the image is enlarged just enough to cover the travel, so no edges ever show.</p>
          </div>
        ) : null}
      </fieldset>

      {/* 04 — Live preview */}
      <div className="flex flex-col gap-ds-sm" data-oid="f125d818a7">
        <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="db7993725b">
          <p className="ds-field-label" data-oid="61f7d3d2fb" data-oid-text-editable="false" data-oid-text-source="text|expression:58cb91578e7c|text|expression:b1a4b646ce71">Live preview — {custom ? (d.mode === "static" ? "static fullscreen" : "subtle motion (looping)") : "site default"} · {d.fit}</p>
          <div role="group" aria-label="Preview device" className="flex border border-border" data-oid="2c05f7abfc">
            <button type="button" aria-pressed={device === "desktop"} aria-label="Desktop" onClick={() => setDevice("desktop")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="ee97d8f95c">
              <Monitor className="h-[14px] w-[14px]" aria-hidden="true" data-oid="261d1c9e72" />
            </button>
            <button type="button" aria-pressed={device === "mobile"} aria-label="Mobile" onClick={() => setDevice("mobile")} className="p-ds-sm text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="b7791636be">
              <Smartphone className="h-[14px] w-[14px]" aria-hidden="true" data-oid="06ef315757" />
            </button>
          </div>
        </div>
        <div className="flex justify-center border border-border bg-muted p-ds-md" data-oid="0466d6960d">
          <div
            data-device={device}
            className="w-full max-w-[880px] overflow-hidden border border-border bg-background data-[device=mobile]:max-w-[260px]"
            style={{ aspectRatio: device === "mobile" ? "390/700" : d.mode === "static" || !custom ? "16/9" : "16/8" }} data-oid="83cb8715ed" data-oid-style-dynamic="aspectRatio"
          >
            <ProjectImage media={project.thumbnail} display={custom ? d : { ...DEFAULT_DISPLAY, fit: "cover" }} className="h-full" demo={custom} />
          </div>
        </div>
        <p className="text-caption text-muted-foreground" data-oid="17c2edd6d3">
          The preview uses the same renderer as the public site. Motion loops here; on the site it follows scroll. Changes reach the site when you publish.
        </p>
      </div>
    </StudioSection>
  )
}
