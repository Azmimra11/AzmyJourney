import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, Copy, Download, Plus, RotateCcw, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { PageShell } from "../components/PageShell"
import { ProjectEditor } from "../components/studio/ProjectEditor"
import { parseCollection, projectActions, useAllProjects, useStoreStatus } from "../content/projectStore"
import { resolveSrc } from "../lib/media"

export default function Studio() {
  const projects = useAllProjects()
  const { save, isCustomized } = useStoreStatus()
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null)
  const importRef = useRef<HTMLInputElement>(null)
  const selected = projects.find((p) => p.id === selectedId) ?? projects[0] ?? null
  const published = projects.filter((p) => !p.hidden).length

  const exportJson = () => {
    const blob = new Blob([projectActions.exportJson()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `portfolio-projects-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJson = async (file: File | undefined) => {
    if (!file) return
    try {
      const list = parseCollection(JSON.parse(await file.text()))
      projectActions.replaceAll(list)
      setSelectedId(list[0]?.id ?? null)
      toast.success(`Imported ${list.length} projects`)
    } catch {
      toast.error("That file isn't a valid project export.")
    }
  }

  const remove = (id: string, title: string) => {
    if (!window.confirm(`Remove “${title}”? This can't be undone (export first to keep a backup).`)) return
    const index = projects.findIndex((p) => p.id === id)
    projectActions.remove(id)
    const fallback = projects[index + 1] ?? projects[index - 1]
    setSelectedId(fallback?.id ?? null)
  }

  return (
    <PageShell>
      <div className="px-ds-md pt-ds-xl md:px-[20px] md:pt-ds-2xl" data-oid="1c1f7bee33">
        <div className="grid grid-cols-1 items-end gap-ds-lg border-t border-foreground pt-ds-md md:grid-cols-4" data-oid="011bfd8572">
          <div className="md:col-span-2" data-oid="7667f92c56">
            <p className="text-label uppercase text-muted-foreground" data-oid="15acfa44ed">Studio — Project manager</p>
            <h1 className="mt-ds-sm text-[56px] font-semibold leading-[0.9] tracking-[-0.055em] md:text-[96px]" data-oid="a09bfb6a01">Projects</h1>
          </div>
          <div className="flex flex-col gap-ds-xs" data-oid="9a37af4897">
            <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="4ba305d791" data-oid-text-editable="false" data-oid-text-source="expression:c2807535f28e|text|element:span">
              {published} published <span className="text-muted-foreground" data-oid="5822c12d9e" data-oid-text-editable="false" data-oid-text-source="text|expression:c08a0af31ef3|text">/ {projects.length} total</span>
            </p>
            <p className="text-caption text-muted-foreground" data-oid="fcb3872eca">
              {save.ok ? (isCustomized ? "All changes saved in this browser." : "Showing the built-in default collection.") : save.error}
            </p>
          </div>
          <div className="flex flex-wrap gap-ds-sm md:justify-end" data-oid="3e7101e435">
            <button type="button" onClick={exportJson} className="ds-button ds-button-secondary" data-oid="9883b945ff">
              <Download className="h-[14px] w-[14px]" aria-hidden="true" data-oid="d84375c875" />
              Export JSON
            </button>
            <button type="button" onClick={() => importRef.current?.click()} className="ds-button ds-button-secondary" data-oid="c74b1b04f9">
              <Upload className="h-[14px] w-[14px]" aria-hidden="true" data-oid="1d20ea4a68" />
              Import JSON
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                void importJson(e.target.files?.[0])
                e.target.value = ""
              }} data-oid="801f782f7c"
            />
            <button
              type="button"
              disabled={!isCustomized}
              onClick={() => {
                if (!window.confirm("Discard all Studio edits and restore the default collection?")) return
                projectActions.resetToDefaults()
                setSelectedId(null)
              }}
              className="ds-button ds-button-secondary" data-oid="1a4bfa5b61"
            >
              <RotateCcw className="h-[14px] w-[14px]" aria-hidden="true" data-oid="68392cf019" />
              Reset to defaults
            </button>
          </div>
        </div>

        <div className="mt-ds-xl grid grid-cols-1 gap-ds-xl lg:grid-cols-4 lg:gap-ds-lg" data-oid="3820c5839a">
          <aside data-lenis-prevent className="flex flex-col gap-ds-md lg:sticky lg:top-[90px] lg:max-h-[calc(100vh-110px)] lg:self-start lg:overflow-y-auto" data-oid="8778a5f153" data-oid-text-editable="false" data-oid-text-source="element:button|element:ul|expression:873811606dbb|element:p">
            <button
              type="button"
              onClick={() => setSelectedId(projectActions.add().id)}
              className="ds-button ds-button-primary w-full justify-center" data-oid="b5fd7680e2"
            >
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="d8a2212e85" />
              Add project
            </button>
            <ul role="listbox" aria-label="Projects" className="ds-listbox" data-oid="5ec6594e3a">
              {projects.map((project, index) => (
                <li
                  key={project.id}
                  role="option"
                  aria-selected={selected?.id === project.id}
                  tabIndex={0}
                  onClick={() => setSelectedId(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      setSelectedId(project.id)
                    }
                  }}
                  className="ds-listbox-option group flex cursor-pointer items-center gap-ds-sm" data-oid="cd79140da9" data-oid-shared="true" data-oid-instance-targetable="true"
                >
                  <div className="h-[40px] w-[40px] shrink-0 overflow-hidden bg-muted" data-oid="4925eccdc6" data-oid-shared="true" data-oid-instance-targetable="true">
                    {project.thumbnail.src && project.thumbnail.type === "image" ? (
                      <img src={resolveSrc(project.thumbnail.src)} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.hidden = true }} data-oid="82cf0038d6" data-oid-shared="true" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1" data-oid="84f4d4d3a7" data-oid-shared="true" data-oid-instance-targetable="true">
                    <p className="truncate text-[14px] font-semibold tracking-[-0.02em]" data-oid="52b7bafc86" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:aeb1b4ddaa5b|expression:a246fba9f67c">
                      {String(index + 1).padStart(2, "0")} {project.title || "Untitled"}
                    </p>
                    <p className="truncate text-caption uppercase opacity-60" data-oid="2fcf186f1e" data-oid-shared="true" data-oid-instance-targetable="true">{project.hidden ? "Draft" : project.client}</p>
                  </div>
                  <div className="flex shrink-0 flex-col" data-oid="53b001b115" data-oid-shared="true" data-oid-instance-targetable="true">
                    <button
                      type="button"
                      aria-label={`Move ${project.title} up`}
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation()
                        projectActions.move(project.id, -1)
                      }}
                      className="p-[2px] opacity-60 hover:opacity-100 disabled:opacity-20" data-oid="59ad90849d" data-oid-shared="true" data-oid-instance-targetable="true"
                    >
                      <ArrowUp className="h-[12px] w-[12px]" aria-hidden="true" data-oid="078c7c8794" data-oid-shared="true" data-oid-instance-targetable="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${project.title} down`}
                      disabled={index === projects.length - 1}
                      onClick={(e) => {
                        e.stopPropagation()
                        projectActions.move(project.id, 1)
                      }}
                      className="p-[2px] opacity-60 hover:opacity-100 disabled:opacity-20" data-oid="e9df88bd8f" data-oid-shared="true" data-oid-instance-targetable="true"
                    >
                      <ArrowDown className="h-[12px] w-[12px]" aria-hidden="true" data-oid="e2e112a77e" data-oid-shared="true" data-oid-instance-targetable="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {selected ? (
              <div className="grid grid-cols-2 gap-ds-sm" data-oid="ebf2b2a17d">
                <button
                  type="button"
                  onClick={() => {
                    const copy = projectActions.duplicate(selected.id)
                    if (copy) setSelectedId(copy.id)
                  }}
                  className="ds-button ds-button-secondary justify-center" data-oid="c7231edf98"
                >
                  <Copy className="h-[14px] w-[14px]" aria-hidden="true" data-oid="a76d0fe5a2" />
                  Duplicate
                </button>
                <button type="button" onClick={() => remove(selected.id, selected.title)} className="ds-button ds-button-secondary justify-center" data-oid="0311714445">
                  <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="c7c02c5181" />
                  Remove
                </button>
              </div>
            ) : null}
            <p className="text-caption text-muted-foreground" data-oid="39de23d7c3">
              Order here is the order on the site. New and duplicated projects start as drafts — tick “Published” to show them. Edits are saved in this browser; export JSON to back up or move them to another device.
            </p>
          </aside>

          <div className="lg:col-span-3" data-oid="307361c5c2">
            {selected ? (
              <ProjectEditor key={selected.id} project={selected} />
            ) : (
              <p className="border border-dashed border-border p-ds-xl text-muted-foreground" data-oid="8a94d81ead">No projects yet. Use “Add project” to create one.</p>
            )}
          </div>
        </div>
      </div>
      <div className="h-ds-3xl" data-oid="e81be5b09e" />
    </PageShell>
  )
}
