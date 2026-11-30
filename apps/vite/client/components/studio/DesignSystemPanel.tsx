import { useState } from "react"
import { Eye, History, RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { cms, useDraft, usePublicDoc } from "../../content/cmsStore"
import { formatDateTime } from "../../content/cmsInsights"
import { activePalette, defaultDesign, snapshotOf, type DesignSystem } from "../../content/designTypes"
import { PanelHeader } from "./StudioKit"
import { TypographyTab } from "./design/TypographyTab"
import { ColorsTab } from "./design/ColorsTab"
import { LayoutTab, MotionTab } from "./design/LayoutMotionTabs"
import { OverridesTab } from "./design/OverridesTab"

type Tab = "typography" | "colors" | "layout" | "motion" | "overrides" | "versions"

const setDesign = (fn: (d: DesignSystem) => DesignSystem) => cms.set("design", fn)

function VersionsTab({ design }: { design: DesignSystem }) {
  const live = usePublicDoc().design
  const restore = (snapshot: Omit<DesignSystem, "history">, label: string) => {
    setDesign((d) => ({ ...structuredClone(snapshot), history: d.history }))
    toast.success(`${label} restored to the draft — save or publish to keep it.`)
  }
  return (
    <div className="flex flex-col gap-ds-xl" data-oid="3e699020d9" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <section className="grid grid-cols-1 gap-ds-lg border-t border-foreground pt-ds-md lg:grid-cols-4" data-oid="39c87a520c">
        <div className="flex flex-col gap-ds-sm" data-oid="3bf6a65650">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="4d01ad1b57">Saved designs</h3>
          <p className="text-caption text-muted-foreground" data-oid="fc026eb127">Every time you save or publish a changed design, the previous one is kept here (last 8).</p>
        </div>
        <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="7c5d7ec3bf" data-oid-text-editable="false" data-oid-text-source="expression:4d834631f3b0|element:div">
          {design.history.length ? (
            <ul className="flex flex-col" data-oid="e769de6ffa">
              {design.history.map((h, index) => (
                <li key={`${h.savedAt}-${index}`} data-index={index} className="flex flex-wrap items-center justify-between gap-ds-sm border-t border-border py-ds-sm" data-oid="9bb2a51f22" data-oid-shared="true">
                  <div className="flex flex-col" data-oid="509b8f1335" data-oid-shared="true">
                    <p className="text-[15px] font-medium tracking-[-0.01em]" data-oid="fd24857c33" data-oid-shared="true">{index === 0 ? "Previous saved design" : `Saved design ${index + 1}`}</p>
                    <p className="text-caption uppercase text-muted-foreground" data-oid="54ca28eefe" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:9f323d48d74d|text|expression:fb8d56d379e2|text|expression:3653feea3496|text">
                      {formatDateTime(h.savedAt)} · palette {activePalette(h.design as DesignSystem)?.name ?? "—"} · {h.design.fonts.length} fonts
                    </p>
                  </div>
                  <button type="button" onClick={() => restore(h.design, index === 0 ? "Previous design" : "Saved design")} className="ds-button ds-button-secondary" data-oid="25ec14c007" data-oid-shared="true">
                    <History className="h-[14px] w-[14px]" aria-hidden="true" data-oid="03e40881c1" data-oid-shared="true" />
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-border p-ds-md text-[14px] text-muted-foreground" data-oid="2af7ea8c60">No earlier designs yet — they appear after you save a design change.</p>
          )}
          <div className="flex flex-wrap gap-ds-sm border-t border-border pt-ds-md" data-oid="078a3241d5">
            <button type="button" onClick={() => restore(snapshotOf(live), "Live design")} className="ds-button ds-button-secondary" data-oid="56095f718d">
              <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="b26d4a051d" />
              Revert design to the live site
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm("Reset typography, colours, layout, motion and overrides to the current built-in site style? Uploaded fonts are kept.")) return
                setDesign((d) => ({ ...defaultDesign(), fonts: d.fonts, history: d.history }))
                toast.success("Design reset to the built-in style (draft).")
              }}
              className="ds-button ds-button-secondary hover:text-destructive" data-oid="0c8893fa50"
            >
              Reset design to built-in style
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export function DesignSystemPanel({ previewOpen, onOpenPreview }: { previewOpen: boolean; onOpenPreview: () => void }) {
  const doc = useDraft()
  const design = doc.design
  const [tab, setTab] = useState<Tab>("typography")

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="2d7be63fad" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader
        eyebrow="Studio — Design System"
        title="Design System"
        description="Global typography, colours, layout and motion for the whole portfolio. Untouched values keep the current design; changes stay in the draft until you publish."
        actions={
          previewOpen ? null : (
            <button type="button" onClick={onOpenPreview} className="ds-button ds-button-secondary" data-oid="83d9a92560">
              <Eye className="h-[14px] w-[14px]" aria-hidden="true" data-oid="60fd291b74" />
              Open live preview
            </button>
          )
        }
      />

      <div className="ds-tabs" data-oid="2366dd852b">
        <div role="tablist" aria-label="Design System" className="ds-tab-list flex-wrap" data-oid="7bebe83a90">
          <button type="button" role="tab" aria-selected={tab === "typography"} onClick={() => setTab("typography")} className="ds-tab" data-oid="42ecb65f7a">Typography</button>
          <button type="button" role="tab" aria-selected={tab === "colors"} onClick={() => setTab("colors")} className="ds-tab" data-oid="58df7f0289">Colours</button>
          <button type="button" role="tab" aria-selected={tab === "layout"} onClick={() => setTab("layout")} className="ds-tab" data-oid="d32521103c">Layout</button>
          <button type="button" role="tab" aria-selected={tab === "motion"} onClick={() => setTab("motion")} className="ds-tab" data-oid="55cde9e947">Motion</button>
          <button type="button" role="tab" aria-selected={tab === "overrides"} onClick={() => setTab("overrides")} className="ds-tab" data-oid="b3be8446d9">Overrides</button>
          <button type="button" role="tab" aria-selected={tab === "versions"} onClick={() => setTab("versions")} className="ds-tab" data-oid="9acfab00a1">Versions</button>
        </div>
        <div role="tabpanel" className="pt-ds-md" data-oid="65ec7d2fc0" data-oid-text-editable="false" data-oid-text-source="expression:d1e2a2d2de8d|expression:df6b68b00064|expression:8614b06b7143|expression:1493071c443d|expression:fc94728dc90a|expression:5710dd34b071">
          {tab === "typography" ? <TypographyTab design={design} setDesign={setDesign} /> : null}
          {tab === "colors" ? <ColorsTab design={design} setDesign={setDesign} /> : null}
          {tab === "layout" ? <LayoutTab design={design} setDesign={setDesign} /> : null}
          {tab === "motion" ? <MotionTab design={design} setDesign={setDesign} /> : null}
          {tab === "overrides" ? <OverridesTab design={design} setDesign={setDesign} doc={doc} /> : null}
          {tab === "versions" ? <VersionsTab design={design} /> : null}
        </div>
      </div>

      <p className="border-t border-border pt-ds-sm text-caption text-muted-foreground" data-oid="3e0de71ce4">
        Saved to IndoWebsite with your other Studio content. Uploaded fonts are copied to hosting when you save or publish, then load on the live site with the chosen fallback.
      </p>
    </div>
  )
}
