import { useRef } from "react"
import { Download, RotateCcw, Undo2, Upload } from "lucide-react"
import { toast } from "sonner"
import { cms, useDraft } from "../../content/cmsStore"
import type { SiteSettings } from "../../content/cmsTypes"
import { resolveSrc } from "../../lib/media"
import { useMediaVersion } from "../../lib/mediaLibrary"
import { AssetField } from "./MediaPicker"
import { StudioSection, TextField } from "./StudioFields"
import { PanelHeader, ToggleField } from "./StudioKit"

export function SettingsPanel() {
  useMediaVersion()
  const { settings, profile } = useDraft()
  const importRef = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<SiteSettings>) => cms.set("settings", (s) => ({ ...s, ...patch }))
  const setSeo = (patch: Partial<SiteSettings["seo"]>) => cms.set("settings", (s) => ({ ...s, seo: { ...s.seo, ...patch } }))
  const setAvailability = (patch: Partial<SiteSettings["availability"]>) => cms.set("settings", (s) => ({ ...s, availability: { ...s.availability, ...patch } }))

  const shareTitle = settings.seo.ogTitle || settings.seo.pageTitle || settings.siteTitle
  const shareDescription = settings.seo.ogDescription || settings.seo.metaDescription || settings.siteDescription
  const shareImage = resolveSrc(settings.seo.ogImage || profile.photo.src)

  const exportJson = () => {
    const blob = new Blob([cms.exportJson()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `portfolio-content-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJson = async (file: File | undefined) => {
    if (!file) return
    try {
      cms.importJson(JSON.parse(await file.text()))
      toast.success("Backup loaded into the draft — review it, then save or publish.")
    } catch {
      toast.error("That file isn't a valid content export.")
    }
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="d4b3aa31ba" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader eyebrow="Global" title="Website settings" description="Site identity, availability, search and social sharing, plus backups." />

      <StudioSection title="Site identity">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="385bcc27ce">
          <TextField label="Website title" value={settings.siteTitle} onChange={(siteTitle) => set({ siteTitle })} />
          <TextField label="Logo text" value={settings.logoText} onChange={(logoText) => set({ logoText })} hint="Top-left of the header." />
          <TextField label="Copyright" value={settings.copyright} onChange={(copyright) => set({ copyright })} hint="Shown as “© year …” in the footer." />
        </div>
        <TextField label="Website description" value={settings.siteDescription} onChange={(siteDescription) => set({ siteDescription })} multiline rows={3} />
        <AssetField label="Browser favicon" value={settings.favicon} onChange={(favicon) => set({ favicon })} folder="Other" square hint="Square PNG, at least 64×64px." />
      </StudioSection>

      <StudioSection title="Availability">
        <ToggleField label="Available for work" checked={settings.availability.available} onChange={(available) => setAvailability({ available })} />
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="671378e9a4">
          <TextField label="Availability label" value={settings.availability.label} onChange={(label) => setAvailability({ label })} />
          <TextField label="Availability description (optional)" value={settings.availability.description} onChange={(description) => setAvailability({ description })} />
        </div>
      </StudioSection>

      <StudioSection title="SEO & sharing">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="f367e41511">
          <TextField label="Page title" value={settings.seo.pageTitle} onChange={(pageTitle) => setSeo({ pageTitle })} hint="Browser tab and search result title." />
          <TextField label="Twitter / X handle" value={settings.seo.twitterHandle} onChange={(twitterHandle) => setSeo({ twitterHandle })} placeholder="@handle" />
        </div>
        <TextField label="Meta description" value={settings.seo.metaDescription} onChange={(metaDescription) => setSeo({ metaDescription })} multiline rows={3} hint={`${settings.seo.metaDescription.length} characters — aim for 120–160.`} />
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="59cbe0f8f2">
          <TextField label="Share title (optional)" value={settings.seo.ogTitle} onChange={(ogTitle) => setSeo({ ogTitle })} placeholder="Defaults to the page title" />
          <TextField label="Share description (optional)" value={settings.seo.ogDescription} onChange={(ogDescription) => setSeo({ ogDescription })} placeholder="Defaults to the meta description" />
        </div>
        <AssetField
          label="Open Graph image"
          value={settings.seo.ogImage}
          onChange={(ogImage) => setSeo({ ogImage })}
          folder="Other"
          hint="1200×630px works best. Social networks can only read hosted images, so use a public path or full URL here. A file uploaded only to this browser won't appear in link previews. Uses the profile photograph when empty."
        />
        <div className="flex flex-col gap-ds-xs" data-oid="f491e5085a">
          <p className="ds-field-label" data-oid="1106886c47">Share preview</p>
          <div className="max-w-[520px] border border-border" data-oid="04c9c05d51">
            <div className="aspect-[1200/630] w-full bg-muted" data-oid="531ca8084e">
              {shareImage ? <img src={shareImage} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.hidden = true }} data-oid="c78a72d89d" /> : null}
            </div>
            <div className="border-t border-border p-ds-md" data-oid="071c668161">
              <p className="text-caption uppercase text-muted-foreground" data-oid="7a33e4eb30">{window.location.host}</p>
              <p className="mt-ds-xs text-[16px] font-semibold tracking-[-0.02em]" data-oid="0bf6bb7142">{shareTitle}</p>
              <p className="mt-ds-xs line-clamp-2 text-[14px] text-muted-foreground" data-oid="393ec30725">{shareDescription}</p>
            </div>
          </div>
        </div>
      </StudioSection>

      <StudioSection
        title="Data & backup"
        aside={<p className="text-caption text-muted-foreground" data-oid="725af8a798" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">Content is saved in this browser (text in local storage, media files in IndexedDB). Export a backup to move it to another browser or device.</p>}
      >
        <div className="flex flex-wrap gap-ds-sm" data-oid="112570e79d">
          <button type="button" onClick={exportJson} className="ds-button ds-button-secondary" data-oid="b0953c0825">
            <Download className="h-[14px] w-[14px]" aria-hidden="true" data-oid="1dd2199cdd" />
            Export content (JSON)
          </button>
          <button type="button" onClick={() => importRef.current?.click()} className="ds-button ds-button-secondary" data-oid="be65d0a046">
            <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="881e165451" />
            Import backup
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void importJson(e.target.files?.[0]); e.target.value = "" }} data-oid="34e8a2d037" />
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Replace the draft with what's live on the site right now?")) return
              cms.revertToPublished()
              toast("Draft reverted to the live version — save to keep it.")
            }}
            className="ds-button ds-button-secondary" data-oid="8e7601f927"
          >
            <Undo2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="5dbc0535df" />
            Revert draft to live
          </button>
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Load the original starter content into the draft? Nothing changes on the site until you publish.")) return
              cms.resetToDefaults()
              toast("Starter content loaded into the draft.")
            }}
            className="ds-button ds-button-secondary" data-oid="a1c09fb70a"
          >
            <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="e277c563d3" />
            Reset to starter content
          </button>
        </div>
        <p className="text-caption text-muted-foreground" data-oid="bddb6f46f9">Exports include text and media references. Files uploaded to this browser aren't included, so keep the originals.</p>
      </StudioSection>
    </div>
  )
}
