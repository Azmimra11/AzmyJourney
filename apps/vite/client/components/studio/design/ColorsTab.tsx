import { useState } from "react"
import { Check, Copy, Plus, RotateCcw, Trash2 } from "lucide-react"
import { BASELINE_COLORS, COLOR_GROUPS, PRESET_COLORS, type ColorKey, type DesignSystem, type Palette } from "../../../content/designTypes"
import { uid } from "../StudioKit"
import { ColorField } from "./DesignControls"

/** Small mock of the site rendered with a palette (unset colours = current site colours). */
function PalettePreview({ palette }: { palette: Palette }) {
  const c = (k: ColorKey) => palette.colors[k] || BASELINE_COLORS[k]
  return (
    <div className="flex flex-col gap-ds-sm border border-border p-ds-md" style={{ backgroundColor: c("bgMain"), color: c("textPrimary") }} aria-label={`${palette.name} preview`} data-oid="cf7acf90c2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-style-dynamic="backgroundColor,color">
      <div className="flex items-baseline justify-between gap-ds-md border-b pb-ds-sm" style={{ borderColor: c("border") }} data-oid="b4fd7c3d72" data-oid-style-dynamic="borderColor">
        <span className="text-[14px] font-semibold tracking-[-0.02em]" style={{ color: c("navigation") }} data-oid="1ee46c6d54" data-oid-style-dynamic="color">Azmi&apos;s Creative Journey</span>
        <span className="flex items-center gap-ds-xs text-[13px] font-semibold" style={{ color: c("textSecondary") }} data-oid="c3fd4b2025" data-oid-style-dynamic="color">
          <span className="h-[7px] w-[7px] rounded-full" style={{ backgroundColor: c("accent") }} data-oid="27adb25d6e" data-oid-style-dynamic="backgroundColor" />
          Ready to Hire
        </span>
      </div>
      <p className="text-[30px] font-semibold leading-[0.95] tracking-[-0.05em]" data-oid="5695f3ce95">Azmi Ramadhan</p>
      <div className="grid grid-cols-[1fr_auto] items-center gap-ds-sm border-t pt-ds-xs" style={{ borderColor: c("border") }} data-oid="bd2f8d69b1" data-oid-style-dynamic="borderColor">
        <span className="text-[13px] font-semibold" data-oid="7522889caa">Project title</span>
        <span className="text-label uppercase" style={{ color: c("textSecondary") }} data-oid="1651811a11" data-oid-style-dynamic="color">Branding — 2026</span>
      </div>
      <div className="h-[56px]" style={{ backgroundColor: c("bgSecondary") }} data-oid="e3b5de74fa" data-oid-style-dynamic="backgroundColor" />
      <p className="text-caption uppercase" style={{ color: c("textMuted") }} data-oid="53abb50324" data-oid-style-dynamic="color">Caption text</p>
      <div className="flex flex-wrap items-center gap-ds-md" data-oid="a34dae700b">
        <span className="text-[13px] font-semibold underline underline-offset-4" style={{ color: c("buttonText") }} data-oid="69127a88e6" data-oid-style-dynamic="color">Images</span>
        <span className="text-[13px] underline underline-offset-4" style={{ color: c("link") }} data-oid="743b6db26f" data-oid-style-dynamic="color">hello@example.com</span>
        <span className="px-ds-sm py-ds-xs text-label uppercase" style={{ backgroundColor: c("buttonBg"), color: c("textInverted") }} data-oid="dae4a05329" data-oid-style-dynamic="backgroundColor,color">Button</span>
      </div>
    </div>
  )
}

export function ColorsTab({ design, setDesign }: { design: DesignSystem; setDesign: (fn: (d: DesignSystem) => DesignSystem) => void }) {
  const [editingId, setEditingId] = useState(design.activePaletteId)
  const editing = design.palettes.find((p) => p.id === editingId) ?? design.palettes[0]

  const updatePalette = (id: string, fn: (p: Palette) => Palette) =>
    setDesign((d) => ({ ...d, palettes: d.palettes.map((p) => (p.id === id ? fn(p) : p)) }))

  const create = (from?: Palette) => {
    const palette: Palette = from
      ? { ...structuredClone(from), id: uid("pal"), name: `${from.name} copy`, preset: "custom" }
      : { id: uid("pal"), name: "New palette", preset: "custom", colors: { ...PRESET_COLORS.custom } }
    setDesign((d) => ({ ...d, palettes: [...d.palettes, palette] }))
    setEditingId(palette.id)
  }

  const remove = (palette: Palette) => {
    if (design.palettes.length <= 1) return
    const rest = design.palettes.filter((p) => p.id !== palette.id)
    setDesign((d) => ({ ...d, palettes: rest, activePaletteId: d.activePaletteId === palette.id ? rest[0].id : d.activePaletteId }))
    setEditingId(rest[0].id)
  }

  if (!editing) return null
  const isActive = editing.id === design.activePaletteId

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="6b4dcf04f3" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="780d107a4e">
        <div className="flex flex-col gap-ds-sm" data-oid="8bd43d49d5">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="d62ba0d855">Palettes</h3>
          <p className="text-caption text-muted-foreground" data-oid="943f5a31a8">The active palette colours the live site. “Light” is the current site — unchanged until you edit it.</p>
        </div>
        <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="963680ad27">
          <ul role="listbox" aria-label="Palettes" className="ds-listbox" data-oid="ae33489a6f">
            {design.palettes.map((p, index) => (
              <li key={p.id} data-index={index} className="flex items-center gap-ds-sm" data-oid="dcb08ade00" data-oid-shared="true">
                <button type="button" role="option" aria-selected={p.id === editing.id} onClick={() => setEditingId(p.id)} className="ds-listbox-option flex items-center justify-between gap-ds-md" data-oid="964e3cdde2" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:span|expression:061e0b9db3cb">
                  <span className="flex items-center gap-ds-sm" data-oid="6c57877f91" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:span|expression:df14b7e726f4">
                    <span className="flex border border-border" aria-hidden="true" data-oid="8707215c53" data-oid-shared="true">
                      <span className="h-[18px] w-[18px]" style={{ backgroundColor: p.colors.bgMain || BASELINE_COLORS.bgMain }} data-oid="81cf1f5b84" data-oid-shared="true" data-oid-style-dynamic="backgroundColor" />
                      <span className="h-[18px] w-[18px]" style={{ backgroundColor: p.colors.textPrimary || BASELINE_COLORS.textPrimary }} data-oid="f08ade40c6" data-oid-shared="true" data-oid-style-dynamic="backgroundColor" />
                      <span className="h-[18px] w-[18px]" style={{ backgroundColor: p.colors.accent || BASELINE_COLORS.accent }} data-oid="ba94ac20fa" data-oid-shared="true" data-oid-style-dynamic="backgroundColor" />
                    </span>
                    {p.name}
                  </span>
                  {p.id === design.activePaletteId ? <span className="text-caption uppercase text-muted-foreground" data-oid="88880a33e4" data-oid-shared="true">Active on site</span> : null}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-ds-sm" data-oid="896fb4f015">
            <button type="button" onClick={() => create()} className="ds-button ds-button-secondary" data-oid="9d81a94493">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="685863fa38" />
              New palette
            </button>
            <button type="button" onClick={() => create(editing)} className="ds-button ds-button-secondary" data-oid="611005e051" data-oid-text-editable="false">
              <Copy className="h-[14px] w-[14px]" aria-hidden="true" data-oid="c3ee78272d" />
              Duplicate “{editing.name}”
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="a162f85ad2">
        <div className="flex flex-col gap-ds-md" data-oid="9065e8d0a2">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="5c7b4425d5">Editing</h3>
          <PalettePreview palette={editing} />
        </div>
        <div className="flex flex-col gap-ds-lg lg:col-span-3" data-oid="db088e6b4f" data-oid-text-editable="false" data-oid-text-source="element:div|expression:12d4c50fbd07">
          <div className="flex flex-wrap items-end gap-ds-sm" data-oid="5eff21d6a6" data-oid-text-editable="false" data-oid-text-source="element:div|element:button|expression:4624a74424a5|element:button">
            <div className="ds-field min-w-[220px] flex-1" data-oid="dd06ecba8b">
              <label htmlFor="palette-name" className="ds-field-label" data-oid="3c3f14ff4d">Palette name</label>
              <input id="palette-name" value={editing.name} onChange={(e) => updatePalette(editing.id, (p) => ({ ...p, name: e.target.value }))} className="ds-input" data-oid="a5e0c54a53" />
            </div>
            <button type="button" disabled={isActive} onClick={() => setDesign((d) => ({ ...d, activePaletteId: editing.id }))} className="ds-button ds-button-primary disabled:opacity-50" data-oid="881d5b7a46" data-oid-text-editable="false">
              <Check className="h-[14px] w-[14px]" aria-hidden="true" data-oid="0376bac336" />
              {isActive ? "Active palette" : "Use this palette"}
            </button>
            {editing.preset !== "custom" ? (
              <button type="button" onClick={() => updatePalette(editing.id, (p) => ({ ...p, colors: { ...PRESET_COLORS[p.preset] } }))} className="ds-button ds-button-secondary" data-oid="98c8471140">
                <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="b5b8fc7440" />
                Reset to preset
              </button>
            ) : null}
            <button type="button" disabled={design.palettes.length <= 1} onClick={() => remove(editing)} className="ds-button ds-button-secondary hover:text-destructive disabled:opacity-40" data-oid="29dcf57369">
              <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="79efa39ee0" />
              Delete
            </button>
          </div>

          {COLOR_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-ds-sm" data-oid="e62fb16567" data-oid-shared="true">
              <h4 className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="0791446dee" data-oid-shared="true">{group.label}</h4>
              <div className="grid grid-cols-1 gap-x-ds-lg gap-y-ds-md xl:grid-cols-2" data-oid="f6e749e122" data-oid-shared="true">
                {group.keys.map((k) => (
                  <ColorField
                    key={k.key}
                    label={k.label}
                    hint={k.hint}
                    value={editing.colors[k.key]}
                    baseline={BASELINE_COLORS[k.key]}
                    onChange={(value) => updatePalette(editing.id, (p) => ({ ...p, colors: { ...p.colors, [k.key]: value } }))}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
