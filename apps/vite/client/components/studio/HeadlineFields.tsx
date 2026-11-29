import { useId } from "react"
import type { HeadlineAlign, HeadlineStyle } from "../../content/headline"
import { SelectField, TextField } from "./StudioFields"
import { ToggleField } from "./StudioKit"

type NumberFieldProps = {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  placeholder: string
  step?: number
}

function NumberField({ label, value, onChange, placeholder, step = 1 }: NumberFieldProps) {
  const id = useId()
  return (
    <div className="ds-field" data-oid="785e0d238f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
      <label htmlFor={id} className="ds-field-label" data-oid="8ec67802f5" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</label>
      <input
        id={id}
        type="number"
        step={step}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value.trim()
          const n = Number(raw)
          onChange(raw === "" || !Number.isFinite(n) ? null : n)
        }}
        className="ds-input" data-oid="717c5f3d6a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-attr-dynamic="placeholder"
      />
    </div>
  )
}

type HeadlineFieldsProps = {
  textLabel: string
  text: string
  onText: (value: string) => void
  textHint: string
  style: HeadlineStyle
  onStyle: (patch: Partial<HeadlineStyle>) => void
  defaults: { size: string; weight: string; tracking: string; leading: string; align: string }
  visibilityHint: string
}

/** Text + typography + visibility for one headline. Each instance edits only its own field. */
export function HeadlineFields({ textLabel, text, onText, textHint, style, onStyle, defaults, visibilityHint }: HeadlineFieldsProps) {
  return (
    <div className="flex flex-col gap-ds-md" data-oid="00b2f190ee" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
      <TextField label={textLabel} value={text} onChange={onText} hint={textHint} />
      <ToggleField label="Show on the site" checked={style.visible} onChange={(visible) => onStyle({ visible })} hint={visibilityHint} />
      <div className="grid grid-cols-1 gap-ds-md md:grid-cols-3" data-oid="2392058700" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <NumberField label="Desktop size (px)" value={style.fontSize} onChange={(fontSize) => onStyle({ fontSize })} placeholder={defaults.size} />
        <NumberField label="Weight" value={style.weight} step={100} onChange={(weight) => onStyle({ weight })} placeholder={defaults.weight} />
        <NumberField label="Letter spacing (em)" value={style.letterSpacing} step={0.005} onChange={(letterSpacing) => onStyle({ letterSpacing })} placeholder={defaults.tracking} />
        <NumberField label="Line height" value={style.lineHeight} step={0.02} onChange={(lineHeight) => onStyle({ lineHeight })} placeholder={defaults.leading} />
        <SelectField<HeadlineAlign>
          label="Alignment"
          value={style.align}
          onChange={(align) => onStyle({ align })}
          options={[
            { value: "default", label: `Default (${defaults.align})` },
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
            { value: "right", label: "Right" },
          ]}
        />
      </div>
      <p className="text-caption text-muted-foreground" data-oid="7cc57096ff" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Leave a value empty to keep the current design. Sizes scale down fluidly on tablet and mobile, and long text wraps instead of being cut off.</p>
    </div>
  )
}
