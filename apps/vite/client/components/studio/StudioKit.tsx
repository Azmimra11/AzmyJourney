import { useEffect, useId, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { useDraft } from "../../content/cmsStore"

/** Move an item inside an array (returns a new array). */
export function moveItem<T>(list: T[], index: number, delta: number): T[] {
  const target = index + delta
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function PanelHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-ds-lg border-b border-foreground pb-ds-lg" data-oid="2f36149cfb" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:5ef994ab3ef9">
      <div className="max-w-[720px]" data-oid="ac8cee34f3" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:p|element:h1|expression:9856bea422de">
        <p className="text-label uppercase text-muted-foreground" data-oid="a5914dd4fa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{eyebrow}</p>
        <h1 className="mt-ds-sm text-[56px] font-semibold leading-[0.92] tracking-[-0.055em]" data-oid="ed028cfb27" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{title}</h1>
        {description ? <p className="mt-ds-md text-[16px] leading-[1.5] tracking-[-0.01em] text-muted-foreground" data-oid="a643935c50" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-ds-sm" data-oid="a354f874b2" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{actions}</div> : null}
    </div>
  )
}

export function ToggleField({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (value: boolean) => void; hint?: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-ds-xs" data-oid="2018ffb692" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:label|expression:70c2c2107ff2">
      <label htmlFor={id} className="flex w-fit cursor-pointer items-center gap-ds-sm" data-oid="0af773835b" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" data-oid="3ff4854a84" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
        <span aria-hidden="true" className="relative h-[20px] w-[36px] shrink-0 rounded-full bg-border transition-colors duration-200 peer-checked:bg-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring after:absolute after:left-[2px] after:top-[2px] after:h-[16px] after:w-[16px] after:rounded-full after:bg-background after:transition-transform after:duration-200 peer-checked:after:translate-x-[16px]" data-oid="c5e54e02d1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
        <span className="text-[14px] font-semibold tracking-[-0.01em]" data-oid="c389cea396" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{label}</span>
      </label>
      {hint ? <p className="text-caption text-muted-foreground" data-oid="27faa3b580" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{hint}</p> : null}
    </div>
  )
}

export function RowActions({ index, total, onMove, onRemove, label }: { index: number; total: number; onMove: (delta: number) => void; onRemove: () => void; label: string }) {
  return (
    <div className="flex shrink-0 items-center gap-ds-xs" data-oid="91a25efaa4" data-oid-component-root="true" data-oid-callsite-editable="true">
      <button type="button" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => onMove(-1)} className="ds-button ds-button-secondary px-ds-sm disabled:opacity-30" data-oid="46c4910986" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <ArrowUp className="h-[14px] w-[14px]" aria-hidden="true" data-oid="4fd0bc63bc" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
      </button>
      <button type="button" aria-label={`Move ${label} down`} disabled={index === total - 1} onClick={() => onMove(1)} className="ds-button ds-button-secondary px-ds-sm disabled:opacity-30" data-oid="c43dc459a8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <ArrowDown className="h-[14px] w-[14px]" aria-hidden="true" data-oid="d05d2f817d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
      </button>
      <button type="button" aria-label={`Delete ${label}`} onClick={onRemove} className="ds-button ds-button-secondary px-ds-sm hover:text-destructive" data-oid="9efc324dfe" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="505bb34982" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" />
      </button>
    </div>
  )
}

/** Textarea edited as one item per line (keeps typing natural, stores a clean array). */
export function LinesField({ label, values, onChange, hint, rows = 5 }: { label: string; values: string[]; onChange: (values: string[]) => void; hint?: string; rows?: number }) {
  const id = useId()
  const joined = values.join("\n")
  const [text, setText] = useState(joined)
  useEffect(() => {
    setText((current) => (current.split("\n").map((s) => s.trim()).filter(Boolean).join("\n") === joined ? current : joined))
  }, [joined])
  return (
    <div className="ds-field" data-oid="a129899d6b" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:label|element:textarea|expression:70c2c2107ff2">
      <label htmlFor={id} className="ds-field-label" data-oid="16ed38e83f">{label}</label>
      <textarea
        id={id}
        rows={rows}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean))
        }}
        className="ds-input min-h-[96px] resize-y py-ds-sm" data-oid="10a7e02b37"
      />
      {hint ? <p className="text-caption text-muted-foreground" data-oid="a8e3bb14e9">{hint}</p> : null}
    </div>
  )
}

/** Toggle chips bound to the Categories collection. */
export function CategoryPicker({ selected, onChange }: { selected: string[]; onChange: (value: string[]) => void }) {
  const { categories } = useDraft()
  const extra = selected.filter((name) => !categories.some((c) => c.name === name))
  const toggle = (name: string) => onChange(selected.includes(name) ? selected.filter((n) => n !== name) : [...selected, name])
  return (
    <div className="ds-field md:col-span-2" data-oid="991931fd0a" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <p className="ds-field-label" data-oid="8444394335">Filter categories</p>
      <div className="flex flex-wrap gap-ds-xs" data-oid="a71f6e3ab4" data-oid-text-editable="false" data-oid-text-source="expression:0218a618824c|expression:08221bc9f379">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={selected.includes(c.name)}
            onClick={() => toggle(c.name)}
            className="border border-border px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em] transition-colors duration-200 hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="379dc6b603" data-oid-shared="true"
          >
            {c.name}
          </button>
        ))}
        {extra.map((name) => (
          <button key={name} type="button" aria-pressed="true" onClick={() => toggle(name)} className="border border-dashed border-foreground px-ds-sm py-ds-xs text-[13px] font-semibold tracking-[-0.01em]" data-oid="5cf4d6ac76" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:6ae999552a0d|text">
            {name} ×
          </button>
        ))}
      </div>
      <p className="text-caption text-muted-foreground" data-oid="2622c2d996">The project appears under each selected homepage filter. Manage the list in Projects → Categories. None selected = uses the displayed category.</p>
    </div>
  )
}

export function StatusDot({ tone }: { tone: "success" | "warning" | "muted" }) {
  return (
    <span
      aria-hidden="true"
      data-tone={tone}
      className="h-[8px] w-[8px] shrink-0 rounded-full bg-muted-foreground data-[tone=success]:bg-success data-[tone=warning]:bg-warning" data-oid="a9b3a3eec1" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true"
    />
  )
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-border p-ds-xl text-[15px] text-muted-foreground" data-oid="fc880c7e28" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">{children}</p>
}
