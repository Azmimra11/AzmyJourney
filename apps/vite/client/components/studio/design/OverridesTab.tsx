import { useMemo, useState } from "react"
import { RotateCcw } from "lucide-react"
import { BASELINE_COLORS, emptyOverride, type DesignSystem, type ElementOverride } from "../../../content/designTypes"
import type { CmsDoc } from "../../../content/cmsTypes"
import { Card, ColorField, MiniSelect, TypeStyleEditor, familyOptions } from "./DesignControls"

type Target = { id: string; label: string; group: string; kind: "section" | "text" }

const SECTIONS: Target[] = [
  { id: "section:nav", label: "Navigation bar", group: "Sections", kind: "section" },
  { id: "section:hero", label: "Hero", group: "Sections", kind: "section" },
  { id: "section:projects", label: "Projects", group: "Sections", kind: "section" },
  { id: "section:project-detail", label: "Project detail pages", group: "Sections", kind: "section" },
  { id: "section:gallery", label: "Project galleries", group: "Sections", kind: "section" },
  { id: "section:information", label: "Information", group: "Sections", kind: "section" },
  { id: "section:contact", label: "Contact", group: "Sections", kind: "section" },
  { id: "section:footer", label: "Footer", group: "Sections", kind: "section" },
]

const ELEMENTS: Target[] = [
  { id: "hero-name", label: "Hero name", group: "Headings & text", kind: "text" },
  { id: "hero-intro", label: "Hero introduction", group: "Headings & text", kind: "text" },
  { id: "projects-heading", label: "“Projects” heading", group: "Headings & text", kind: "text" },
  { id: "information-name", label: "Information name", group: "Headings & text", kind: "text" },
  { id: "information-headings", label: "Information section headings", group: "Headings & text", kind: "text" },
  { id: "information-intro", label: "Information introduction", group: "Headings & text", kind: "text" },
  { id: "contact-heading", label: "Contact headline", group: "Headings & text", kind: "text" },
  { id: "contact-email", label: "Contact email link", group: "Headings & text", kind: "text" },
  { id: "button:images", label: "“Images” button", group: "Buttons", kind: "text" },
  { id: "button:filters", label: "Category filter buttons", group: "Buttons", kind: "text" },
  { id: "button:back-to-top", label: "“Back to top” button", group: "Buttons", kind: "text" },
]

function OverrideEditor({ target, override, design, onChange }: { target: Target; override: ElementOverride; design: DesignSystem; onChange: (next: ElementOverride) => void }) {
  const set = (patch: Partial<ElementOverride>) => onChange({ ...override, ...patch })
  if (target.kind === "section") {
    return (
      <div className="flex flex-col gap-ds-md" data-oid="e721842f47" data-oid-component-root="true">
        <div className="grid grid-cols-1 gap-x-ds-lg gap-y-ds-md xl:grid-cols-2" data-oid="5d6b5dd13d">
          <ColorField label="Background" value={override.background} baseline={BASELINE_COLORS.bgMain} onChange={(background) => set({ background })} />
          <ColorField label="Text" value={override.color} baseline={BASELINE_COLORS.textPrimary} onChange={(color) => set({ color })} />
          <ColorField label="Secondary text" value={override.secondaryColor} baseline={BASELINE_COLORS.textSecondary} onChange={(secondaryColor) => set({ secondaryColor })} />
          <ColorField label="Lines & borders" value={override.borderColor} baseline={BASELINE_COLORS.border} onChange={(borderColor) => set({ borderColor })} />
        </div>
        <MiniSelect label="Font family for this section" value={override.style.family} options={familyOptions(design)} onChange={(family) => set({ style: { ...override.style, family } })} />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-ds-md" data-oid="af0ee46147" data-oid-component-root="true">
      <TypeStyleEditor style={override.style} design={design} sample={target.label} onChange={(style) => set({ style })} />
      <div className="grid grid-cols-1 gap-x-ds-lg gap-y-ds-md xl:grid-cols-2" data-oid="19b7fa19ef">
        <ColorField label="Text colour" value={override.color} baseline={BASELINE_COLORS.textPrimary} onChange={(color) => set({ color })} />
        <ColorField label="Background" value={override.background} baseline="#ffffff" onChange={(background) => set({ background })} />
      </div>
    </div>
  )
}

export function OverridesTab({ design, setDesign, doc }: { design: DesignSystem; setDesign: (fn: (d: DesignSystem) => DesignSystem) => void; doc: CmsDoc }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const [query, setQuery] = useState("")

  const targets = useMemo(() => {
    const projectTargets: Target[] = doc.projects.flatMap((p) => [
      { id: `project-title:${p.id}`, label: `${p.title || "Untitled"} — index row title`, group: "Project titles", kind: "text" as const },
      { id: `project-page-title:${p.id}`, label: `${p.title || "Untitled"} — project page title`, group: "Project titles", kind: "text" as const },
    ])
    return [...SECTIONS, ...ELEMENTS, ...projectTargets]
  }, [doc.projects])

  const q = query.trim().toLowerCase()
  const shown = q ? targets.filter((t) => t.label.toLowerCase().includes(q) || t.group.toLowerCase().includes(q)) : targets
  const groups = Array.from(new Set(shown.map((t) => t.group)))
  const customCount = Object.values(design.overrides).filter((o) => o.mode === "custom").length

  const setMode = (id: string, mode: ElementOverride["mode"]) => {
    setDesign((d) => ({ ...d, overrides: { ...d.overrides, [id]: { ...(d.overrides[id] ?? emptyOverride()), mode } } }))
    if (mode === "custom") setOpenId(id)
  }
  const update = (id: string, next: ElementOverride) => setDesign((d) => ({ ...d, overrides: { ...d.overrides, [id]: next } }))
  const reset = (id: string) =>
    setDesign((d) => {
      const rest = { ...d.overrides }
      delete rest[id]
      return { ...d, overrides: rest }
    })

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="8845438b22" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="7ee2d15c7d">
        <div className="flex flex-col gap-ds-sm" data-oid="8b4b00ab1d">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="02fafd938e">Individual overrides</h3>
          <p className="text-caption text-muted-foreground" data-oid="909148c923">Customize one element or section. Overrides always win over the global style, and later global changes never overwrite them.</p>
          <p className="text-label uppercase" data-oid="0c980a24b7" data-oid-text-editable="false" data-oid-text-source="expression:40bbc30d56c9|text">{customCount} customized</p>
        </div>
        <div className="flex flex-col gap-ds-lg lg:col-span-3" data-oid="8df9749f77" data-oid-text-editable="false" data-oid-text-source="element:div|expression:523856ea48f7|expression:4da708bb16ed">
          <div className="ds-field" data-oid="34c8b6e06a">
            <label htmlFor="override-search" className="ds-field-label" data-oid="f85fe74ab2">Find an element</label>
            <input id="override-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Contact, Projects, a project title…" className="ds-input" data-oid="80c03b573c" />
          </div>

          {groups.map((group) => (
            <div key={group} className="flex flex-col" data-oid="550e50866f" data-oid-shared="true">
              <h4 className="pb-ds-xs text-[16px] font-semibold tracking-[-0.02em]" data-oid="859450e5a4" data-oid-shared="true">{group}</h4>
              <ul className="flex flex-col" data-oid="790a16a7ed" data-oid-shared="true">
                {shown
                  .filter((t) => t.group === group)
                  .map((target, index) => {
                    const ov = design.overrides[target.id]
                    const custom = ov?.mode === "custom"
                    const open = custom && openId === target.id
                    return (
                      <li key={target.id} data-index={index} className="border-t border-border py-ds-sm" data-oid="72e4f65563" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:81b8aa433dc6|expression:d96d9993ae61">
                        <div className="flex flex-wrap items-center justify-between gap-ds-sm" data-oid="2d29a080aa" data-oid-shared="true">
                          <button type="button" disabled={!custom} onClick={() => setOpenId(open ? null : target.id)} className="min-w-0 truncate text-left text-[15px] font-medium tracking-[-0.01em] disabled:cursor-default" data-oid="82327545dc" data-oid-shared="true">
                            {target.label}
                          </button>
                          <div className="flex items-center gap-ds-sm" data-oid="652b929ea8" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:354d893e513f">
                            <div role="group" aria-label={`${target.label} style source`} className="flex border border-border" data-oid="9629a4e5eb" data-oid-shared="true">
                              <button type="button" aria-pressed={!custom} onClick={() => setMode(target.id, "global")} className="px-ds-sm py-ds-xs text-label uppercase text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="0bf157d397" data-oid-shared="true">
                                Use global style
                              </button>
                              <button type="button" aria-pressed={custom} onClick={() => setMode(target.id, "custom")} className="px-ds-sm py-ds-xs text-label uppercase text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-background" data-oid="f5317a7770" data-oid-shared="true">
                                Customize individually
                              </button>
                            </div>
                            {ov ? (
                              <button type="button" aria-label={`Reset ${target.label} to global`} title="Reset to global (clears the saved custom values)" onClick={() => reset(target.id)} className="ds-button ds-button-secondary px-ds-sm" data-oid="4c0d7911a4" data-oid-shared="true">
                                <RotateCcw className="h-[13px] w-[13px]" aria-hidden="true" data-oid="5d77f50f4d" data-oid-shared="true" />
                              </button>
                            ) : null}
                          </div>
                        </div>
                        {ov && !custom ? <p className="mt-ds-xs text-caption text-muted-foreground" data-oid="ed06cbce98" data-oid-shared="true">Custom values are kept — switch back to “Customize individually” to use them again.</p> : null}
                        {open && ov ? (
                          <div className="mt-ds-sm" data-oid="9b557d5ec4" data-oid-shared="true">
                            <Card>
                              <OverrideEditor target={target} override={ov} design={design} onChange={(next) => update(target.id, next)} />
                            </Card>
                          </div>
                        ) : null}
                      </li>
                    )
                  })}
              </ul>
            </div>
          ))}
          {!shown.length ? <p className="text-[14px] text-muted-foreground" data-oid="f279166908" data-oid-text-editable="false" data-oid-text-source="text|expression:7cd9148ec5a5|text">Nothing matches “{query}”.</p> : null}
        </div>
      </section>
    </div>
  )
}
