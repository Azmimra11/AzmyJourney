import { useRef, useState } from "react"
import { ChevronDown, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { FALLBACK_STACKS, TYPE_ROLES, type DesignSystem, type FallbackKey, type FontFormat, type FontRecord, type TypeRole } from "../../../content/designTypes"
import { familyValue } from "../../../lib/designCss"
import { formatBytes, newMediaId, putFile } from "../../../lib/mediaLibrary"
import { useDesignFonts } from "../../DesignRuntime"
import { Card, MiniSelect, TypeStyleEditor, familyOptions, isStyleSet } from "./DesignControls"

const FONT_ACCEPT = ".otf,.ttf,.woff,.woff2,font/otf,font/ttf,font/woff,font/woff2"
const FORMATS: Record<string, FontFormat> = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" }

const WEIGHT_WORDS: [RegExp, string][] = [
  [/thin|hairline/i, "100"],
  [/extra\s*light|ultra\s*light/i, "200"],
  [/light/i, "300"],
  [/medium/i, "500"],
  [/semi\s*bold|demi/i, "600"],
  [/extra\s*bold|ultra\s*bold/i, "800"],
  [/black|heavy/i, "900"],
  [/bold/i, "700"],
]

function describeFile(fileName: string) {
  const base = fileName.replace(/\.[^.]+$/, "")
  const weight = (WEIGHT_WORDS.find(([re]) => re.test(base))?.[1] ?? (/variable|vf\b/i.test(base) ? "100 900" : "400"))
  const family = base
    .replace(/[-_](thin|hairline|extra\s*light|ultra\s*light|light|regular|book|medium|semi\s*bold|demi\s*bold|bold|extra\s*bold|black|heavy|italic|oblique|variable|vf)+/gi, "")
    .replace(/[-_]+/g, " ")
    .trim()
  return { family: family || base, weight, style: /italic|oblique/i.test(base) ? ("italic" as const) : ("normal" as const) }
}

const SAMPLES: Record<TypeRole, string> = {
  display: "Azmi Ramadhan",
  pageHeading: "Creative Journey",
  projectTitle: "Project title — 2026",
  sectionHeading: "Have a project in mind?",
  body: "Multidisciplinary designer building identities and editorial systems.",
  navigation: "Projects   Information   Contact",
  buttons: "Images   All (11)",
  captions: "Campaign photography, Bandung 2025",
  metadata: "BRANDING — 2026",
  footer: "© 2026 Muhammad Azmi Ramadhan",
}

export function TypographyTab({ design, setDesign }: { design: DesignSystem; setDesign: (fn: (d: DesignSystem) => DesignSystem) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<TypeRole | null>("display")
  useDesignFonts(design.fonts)

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy(true)
    const added: FontRecord[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
      const format = FORMATS[ext]
      if (!format) {
        toast.error(`${file.name}: use OTF, TTF, WOFF or WOFF2.`)
        continue
      }
      try {
        const id = newMediaId()
        await putFile(id, file)
        const meta = describeFile(file.name)
        added.push({ id, ...meta, fileName: file.name, file: `media:${id}`, format, size: file.size, uploadedAt: new Date().toISOString() })
      } catch {
        toast.error(`Couldn't store ${file.name} in this browser.`)
      }
    }
    if (added.length) {
      setDesign((d) => ({ ...d, fonts: [...d.fonts, ...added] }))
      toast.success(`${added.length} font file${added.length > 1 ? "s" : ""} added. Pick the family in a role or as the site default.`)
    }
    setBusy(false)
    if (fileRef.current) fileRef.current.value = ""
  }

  const updateFont = (id: string, patch: Partial<FontRecord>) =>
    setDesign((d) => ({ ...d, fonts: d.fonts.map((f) => (f.id === id ? { ...f, ...patch } : f)) }))

  const removeFont = (font: FontRecord) => {
    const usedBy = TYPE_ROLES.filter((r) => design.roles[r.key].family === font.family).map((r) => r.label)
    const stillHasFamily = design.fonts.some((f) => f.id !== font.id && f.family === font.family)
    if (!stillHasFamily && (usedBy.length || design.defaultFamily === font.family)) {
      toast.message(`“${font.family}” is in use — those places fall back to ${design.fallback} until you choose another family.`)
    }
    setDesign((d) => ({ ...d, fonts: d.fonts.filter((f) => f.id !== font.id) }))
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="e1d5b9e1ab" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="8c9ef7e3fe">
        <div className="flex flex-col gap-ds-sm" data-oid="0fa4d55851">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="ffc2c47757">Fonts</h3>
          <p className="text-caption text-muted-foreground" data-oid="b5cb62327b">Upload OTF, TTF, WOFF or WOFF2 files. Save or publish to copy them to IndoWebsite. Files with the same family name (Regular, Bold, Italic…) are grouped into one family.</p>
        </div>
        <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="7ea56f6e4b" data-oid-text-editable="false" data-oid-text-source="element:div|expression:2a44946c0d9c|element:div">
          <div className="flex flex-wrap items-center gap-ds-sm" data-oid="4122944ae8">
            <input ref={fileRef} type="file" accept={FONT_ACCEPT} multiple className="sr-only" onChange={(e) => void upload(e.target.files)} aria-label="Upload font files" data-oid="9a18b5bda9" />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="ds-button ds-button-primary" data-oid="c7fee120b1" data-oid-text-editable="false">
              <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="2f2779b64b" />
              {busy ? "Uploading…" : "Upload fonts"}
            </button>
            <p className="text-caption text-muted-foreground" data-oid="574f960395">Inter stays the built-in font until you choose another family.</p>
          </div>

          {design.fonts.length ? (
            <ul className="flex flex-col" data-oid="351d7e1741">
              {design.fonts.map((font, index) => (
                <li key={font.id} data-index={index} className="grid grid-cols-1 gap-ds-sm border-t border-border py-ds-sm md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_110px_110px_auto] md:items-end" data-oid="5c51163e29" data-oid-shared="true">
                  <div className="ds-field" data-oid="16224c326d" data-oid-shared="true">
                    <label className="ds-field-label" htmlFor={`fam-${font.id}`} data-oid="fadb66ba32" data-oid-shared="true">Family name</label>
                    <input id={`fam-${font.id}`} value={font.family} onChange={(e) => updateFont(font.id, { family: e.target.value })} className="ds-input text-[14px]" data-oid="3ef6b8a4da" data-oid-shared="true" />
                  </div>
                  <p className="truncate text-[22px] leading-[1.2]" style={{ fontFamily: familyValue(font.family, design), fontWeight: Number(font.weight.split(" ")[0]) || 400, fontStyle: font.style }} title={font.fileName} data-oid="509ae672bf" data-oid-shared="true" data-oid-style-dynamic="fontFamily,fontWeight,fontStyle">
                    Aa Bb 123
                  </p>
                  <div className="ds-field" data-oid="5eb7044f80" data-oid-shared="true">
                    <label className="ds-field-label" htmlFor={`w-${font.id}`} data-oid="d413e3f79a" data-oid-shared="true">Weight</label>
                    <input id={`w-${font.id}`} value={font.weight} onChange={(e) => updateFont(font.id, { weight: e.target.value })} className="ds-input text-[14px]" data-oid="d287098a1c" data-oid-shared="true" />
                  </div>
                  <MiniSelect<"normal" | "italic"> label="Style" value={font.style} options={[{ value: "normal", label: "Normal" }, { value: "italic", label: "Italic" }]} onChange={(style) => updateFont(font.id, { style })} />
                  <div className="flex items-center gap-ds-sm md:justify-end" data-oid="c5ad1fc7fb" data-oid-shared="true">
                    <span className="text-caption uppercase text-muted-foreground" data-oid="5f4962050b" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:2c7af95cfa15|text|expression:29e041a29562">{font.format} · {formatBytes(font.size)}</span>
                    <button type="button" aria-label={`Delete ${font.fileName}`} onClick={() => removeFont(font)} className="ds-button ds-button-secondary px-ds-sm hover:text-destructive" data-oid="4260a0ac0a" data-oid-shared="true">
                      <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="6e4652889c" data-oid-shared="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-border p-ds-md text-[14px] text-muted-foreground" data-oid="0468ba2eba">No uploaded fonts yet.</p>
          )}

          <div className="grid grid-cols-1 gap-ds-md sm:grid-cols-2" data-oid="bb342fa4d5">
            <MiniSelect
              label="Default site font"
              value={design.defaultFamily}
              options={familyOptions(design, "Inter (current)")}
              onChange={(defaultFamily) => setDesign((d) => ({ ...d, defaultFamily }))}
            />
            <MiniSelect<FallbackKey>
              label="Fallback while loading / if missing"
              value={design.fallback}
              options={(Object.keys(FALLBACK_STACKS) as FallbackKey[]).map((k) => ({ value: k, label: k === "sans-serif" ? "Sans-serif (Inter → system)" : k === "serif" ? "Serif (Georgia → system)" : "Monospace" }))}
              onChange={(fallback) => setDesign((d) => ({ ...d, fallback }))}
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="156bf9da1d">
        <div className="flex flex-col gap-ds-sm" data-oid="7523eebf26">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="8192130bc8">Text roles</h3>
          <p className="text-caption text-muted-foreground" data-oid="6b4e7a209f">Empty fields keep the current style. Sizes are set separately for desktop (≥1024px), tablet (768–1023px) and mobile.</p>
        </div>
        <ul className="flex flex-col lg:col-span-3" data-oid="f9449958cb">
          {TYPE_ROLES.map((role, index) => {
            const style = design.roles[role.key]
            const expanded = open === role.key
            return (
              <li key={role.key} data-index={index} className="border-t border-border" data-oid="95f876837e" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="element:button|expression:7ac97c4f63c1">
                <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : role.key)} className="flex w-full items-center justify-between gap-ds-md py-ds-sm text-left" data-oid="c38932f19f" data-oid-shared="true">
                  <span className="flex flex-col" data-oid="c654f33b66" data-oid-shared="true">
                    <span className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="d52f81b923" data-oid-shared="true">{role.label}</span>
                    <span className="text-caption text-muted-foreground" data-oid="ae5b9af57e" data-oid-shared="true">{role.hint}</span>
                  </span>
                  <span className="flex items-center gap-ds-sm" data-oid="664675c1b6" data-oid-shared="true">
                    <span data-set={isStyleSet(style)} className="text-caption uppercase text-muted-foreground data-[set=true]:text-foreground" data-oid="3c9e3046cc" data-oid-shared="true">{isStyleSet(style) ? "Customized" : "Current"}</span>
                    <ChevronDown data-open={expanded} className="h-[16px] w-[16px] transition-transform data-[open=true]:rotate-180" aria-hidden="true" data-oid="495dd94e83" data-oid-shared="true" />
                  </span>
                </button>
                {expanded ? (
                  <div className="pb-ds-md" data-oid="3ff70d12c5" data-oid-shared="true">
                    <Card>
                      <TypeStyleEditor
                        style={style}
                        design={design}
                        sample={SAMPLES[role.key]}
                        onChange={(next) => setDesign((d) => ({ ...d, roles: { ...d.roles, [role.key]: next } }))}
                      />
                    </Card>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
