import { useId, type ReactNode } from "react"
import { RotateCcw } from "lucide-react"
import {
  BUILT_IN_FAMILIES,
  emptyTypeStyle,
  type DesignSystem,
  type TextAlign,
  type TextTransform,
  type TypeStyle,
} from "../../../content/designTypes"
import { familyValue } from "../../../lib/designCss"

/* ─────────────── colour helpers ─────────────── */

export function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, "")
  if (/^[0-9a-f]{3}$/i.test(v)) return `#${v.split("").map((c) => c + c).join("")}`.toLowerCase()
  if (/^[0-9a-f]{6}$/i.test(v)) return `#${v}`.toLowerCase()
  return null
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex) ?? "#000000"
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
}

export function rgbToHex(r: number, g: number, b: number) {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n || 0))).toString(16).padStart(2, "0")
  return `#${c(r)}${c(g)}${c(b)}`
}

/** Colour picker + HEX + RGB inputs. "" = not set (the site's current colour is shown). */
export function ColorField({ label, hint, value, baseline, onChange }: { label: string; hint?: string; value: string; baseline: string; onChange: (value: string) => void }) {
  const id = useId()
  const shown = value || baseline
  const [r, g, b] = hexToRgb(shown)
  const setChannel = (index: 0 | 1 | 2, n: number) => {
    const next: [number, number, number] = [r, g, b]
    next[index] = n
    onChange(rgbToHex(...next))
  }
  return (
    <div className="flex flex-col gap-ds-xs border-t border-border pt-ds-sm" data-oid="1f2fe93a4d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:70c2c2107ff2">
      <div className="flex items-baseline justify-between gap-ds-sm" data-oid="550c5e5709" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:label|expression:67be8f840c6f">
        <label htmlFor={id} className="ds-field-label" data-oid="0488e50fac" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
        {value ? (
          <button type="button" onClick={() => onChange("")} className="flex items-center gap-ds-xs text-caption uppercase text-muted-foreground hover:text-foreground" data-oid="e15815ebb0" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            <RotateCcw className="h-[11px] w-[11px]" aria-hidden="true" data-oid="5b0ccada0f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
            Use current
          </button>
        ) : (
          <span className="text-caption uppercase text-muted-foreground" data-oid="bc65c50f64" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Current site colour</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-ds-sm" data-oid="be888f14a8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <input
          id={id}
          type="color"
          value={normalizeHex(shown) ?? "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-[38px] w-[46px] cursor-pointer border border-border bg-background p-[3px]"
          aria-label={`${label} colour picker`} data-oid="d5008304d9" data-oid-callsite-deletable="true" data-oid-callsite-editable="true"
        />
        <input
          type="text"
          value={value}
          placeholder={baseline}
          onChange={(e) => {
            const raw = e.target.value
            if (!raw) return onChange("")
            const hex = normalizeHex(raw)
            onChange(hex ?? raw)
          }}
          aria-label={`${label} HEX`}
          className="ds-input h-[38px] min-h-0 w-[110px] py-0 font-mono text-[13px] uppercase" data-oid="630ce0e391" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-attr-dynamic="placeholder"
        />
        <div className="flex items-center gap-ds-xs" role="group" aria-label={`${label} RGB`} data-oid="23b08775a1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <input type="number" min={0} max={255} value={r} onChange={(e) => setChannel(0, Number(e.target.value))} aria-label="Red" className="ds-input h-[38px] min-h-0 w-[64px] py-0 text-[13px]" data-oid="1a25e302d1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
          <input type="number" min={0} max={255} value={g} onChange={(e) => setChannel(1, Number(e.target.value))} aria-label="Green" className="ds-input h-[38px] min-h-0 w-[64px] py-0 text-[13px]" data-oid="e8047a57fa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
          <input type="number" min={0} max={255} value={b} onChange={(e) => setChannel(2, Number(e.target.value))} aria-label="Blue" className="ds-input h-[38px] min-h-0 w-[64px] py-0 text-[13px]" data-oid="1116cbde47" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
        </div>
      </div>
      {hint ? <p className="text-caption text-muted-foreground" data-oid="6f0628afd1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{hint}</p> : null}
    </div>
  )
}

/* ─────────────── small inputs ─────────────── */

export function NumberInput({ label, value, placeholder, unit, onChange, step = 1, min }: { label: string; value: string; placeholder?: string; unit?: string; onChange: (value: string) => void; step?: number; min?: number }) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="0b62b2a84d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <label htmlFor={id} className="ds-field-label" data-oid="17d91c06da" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
      <div className="flex items-center gap-ds-xs" data-oid="6dcb11ae11" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:input|expression:b379d3c41141">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          min={min}
          value={value}
          placeholder={placeholder ? `Current: ${placeholder}` : "Current"}
          onChange={(e) => onChange(e.target.value)}
          className="ds-input w-full min-w-0 text-[14px]" data-oid="6495e9f558" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-attr-dynamic="placeholder"
        />
        {unit ? <span className="text-caption uppercase text-muted-foreground" data-oid="2d030ecace" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{unit}</span> : null}
      </div>
    </div>
  )
}

export function MiniSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="ee38f46fb9" data-oid-component-root="true" data-oid-callsite-editable="true">
      <label htmlFor={id} className="ds-field-label" data-oid="f6221289c1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="ds-input text-[14px]" data-oid="711039bf6e" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        {options.map((o) => (
          <option key={o.value} value={o.value} data-oid="ec4abffb73" data-oid-shared="true">{o.label}</option>
        ))}
      </select>
    </div>
  )
}

export function SliderField({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; format?: (v: number) => string }) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="c5a2ee269f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
      <div className="flex items-baseline justify-between" data-oid="9145440172" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <label htmlFor={id} className="ds-field-label" data-oid="c5a09402d8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
        <output htmlFor={id} className="text-label tabular-nums text-muted-foreground" data-oid="724a2fa558" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{format ? format(value) : value}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-foreground" data-oid="8bdc197151" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
    </div>
  )
}

export function Card({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-ds-md border border-border bg-background p-ds-md" data-oid="b22164bdf9" data-oid-component-root="true">{children}</div>
}

/* ─────────────── typography ─────────────── */

export function familyOptions(design: DesignSystem, inheritLabel = "Use global / current") {
  const uploaded = Array.from(new Set(design.fonts.map((f) => f.family).filter(Boolean)))
  return [
    { value: "", label: inheritLabel },
    ...uploaded.map((f) => ({ value: f, label: `${f} (uploaded)` })),
    ...BUILT_IN_FAMILIES.filter((b) => !uploaded.includes(b.family)).map((b) => ({ value: b.family, label: b.label })),
  ]
}

const WEIGHTS = [
  { value: "", label: "Current" },
  { value: "100", label: "100 Thin" },
  { value: "200", label: "200 Extra light" },
  { value: "300", label: "300 Light" },
  { value: "400", label: "400 Regular" },
  { value: "500", label: "500 Medium" },
  { value: "600", label: "600 Semibold" },
  { value: "700", label: "700 Bold" },
  { value: "800", label: "800 Extra bold" },
  { value: "900", label: "900 Black" },
]

const TRANSFORMS: { value: TextTransform; label: string }[] = [
  { value: "", label: "Current" },
  { value: "none", label: "None" },
  { value: "uppercase", label: "UPPERCASE" },
  { value: "lowercase", label: "lowercase" },
  { value: "capitalize", label: "Capitalize" },
]

const ALIGNS: { value: TextAlign; label: string }[] = [
  { value: "", label: "Current" },
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
  { value: "justify", label: "Justify" },
]

export const isStyleSet = (s: TypeStyle) =>
  Boolean(s.family || s.weight || s.lineHeight || s.letterSpacing || s.transform || s.align || s.size.desktop || s.size.tablet || s.size.mobile)

/** Family · weight · size per device · line height · letter spacing · transform · alignment. */
export function TypeStyleEditor({ style, design, onChange, sample }: { style: TypeStyle; design: DesignSystem; onChange: (style: TypeStyle) => void; sample?: string }) {
  const set = (patch: Partial<TypeStyle>) => onChange({ ...style, ...patch })
  const previewFamily = familyValue(style.family || design.defaultFamily, design) || undefined
  const previewSize = Math.min(Number(style.size.desktop) || 28, 72)
  return (
    <div className="flex flex-col gap-ds-md" data-oid="174c830899" data-oid-component-root="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:3b7c1dcaa523|element:div|element:div|element:div|expression:cb9593f19673">
      {sample ? (
        <p
          className="overflow-hidden text-ellipsis whitespace-nowrap border border-dashed border-border px-ds-sm py-ds-sm"
          style={{
            fontFamily: previewFamily,
            fontWeight: style.weight ? Number(style.weight) : undefined,
            fontSize: `${previewSize}px`,
            lineHeight: style.lineHeight || undefined,
            letterSpacing: style.letterSpacing ? `${style.letterSpacing}em` : undefined,
            textTransform: style.transform || undefined,
            textAlign: style.align || undefined,
          }} data-oid="b9190068e5" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-style-dynamic="fontFamily,fontWeight,fontSize,lineHeight,letterSpacing,textTransform,textAlign"
        >
          {sample}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2" data-oid="ca220d998c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <MiniSelect label="Font family" value={style.family} options={familyOptions(design)} onChange={(family) => set({ family })} />
        <MiniSelect label="Weight" value={style.weight} options={WEIGHTS} onChange={(weight) => set({ weight })} />
      </div>
      <div className="grid grid-cols-3 gap-ds-sm" data-oid="a4251c1d7b" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <NumberInput label="Desktop size" unit="px" min={1} value={style.size.desktop} onChange={(desktop) => set({ size: { ...style.size, desktop } })} />
        <NumberInput label="Tablet size" unit="px" min={1} value={style.size.tablet} onChange={(tablet) => set({ size: { ...style.size, tablet } })} />
        <NumberInput label="Mobile size" unit="px" min={1} value={style.size.mobile} onChange={(mobile) => set({ size: { ...style.size, mobile } })} />
      </div>
      <div className="grid grid-cols-2 gap-ds-sm lg:grid-cols-4" data-oid="87d126c761" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <NumberInput label="Line height" step={0.05} min={0} value={style.lineHeight} onChange={(lineHeight) => set({ lineHeight })} />
        <NumberInput label="Letter spacing" unit="em" step={0.005} value={style.letterSpacing} onChange={(letterSpacing) => set({ letterSpacing })} />
        <MiniSelect label="Transform" value={style.transform} options={TRANSFORMS} onChange={(transform) => set({ transform })} />
        <MiniSelect label="Alignment" value={style.align} options={ALIGNS} onChange={(align) => set({ align })} />
      </div>
      {isStyleSet(style) ? (
        <button type="button" onClick={() => onChange(emptyTypeStyle())} className="ds-button ds-button-secondary w-fit" data-oid="450cf8f24a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <RotateCcw className="h-[13px] w-[13px]" aria-hidden="true" data-oid="fa6970e59a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
          Reset to current style
        </button>
      ) : null}
    </div>
  )
}
