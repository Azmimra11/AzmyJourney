import { useState } from "react"
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Plus, Trash2 } from "lucide-react"
import { cms, useDraft } from "../../content/cmsStore"
import { projectCategories } from "../../content/projects"
import { projectActions, useAllProjects } from "../../content/projectStore"
import { ProjectEditor } from "./ProjectEditor"
import { MediaThumb } from "./MediaPicker"
import { EmptyNote, PanelHeader, RowActions, moveItem, uid } from "./StudioKit"

export function ProjectsPanel({ onSelectProject }: { onSelectProject?: (slug: string | null) => void }) {
  const projects = useAllProjects()
  const [tab, setTab] = useState<"projects" | "categories">("projects")
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null)
  const selected = projects.find((p) => p.id === selectedId) ?? projects[0] ?? null
  const published = projects.filter((p) => !p.hidden).length

  const select = (id: string | null) => {
    setSelectedId(id)
    const p = projects.find((x) => x.id === id)
    onSelectProject?.(p && !p.hidden ? p.slug : null)
  }

  const remove = (id: string, title: string) => {
    if (!window.confirm(`Delete “${title}”? It disappears from the site when you publish.`)) return
    const index = projects.findIndex((p) => p.id === id)
    projectActions.remove(id)
    const fallback = projects[index + 1] ?? projects[index - 1]
    setSelectedId(fallback?.id ?? null)
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="cee16fe53c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false">
      <PanelHeader
        eyebrow={`${published} visible · ${projects.length - published} hidden · ${projects.length} total`}
        title="Projects"
        description="Create, order and edit every project. The order here is the order on the homepage. Hidden projects stay in Studio only."
      />

      <div className="ds-tabs" data-oid="7d99f34449">
        <div role="tablist" aria-label="Project management" className="ds-tab-list" data-oid="0adecb7475">
          <button type="button" role="tab" aria-selected={tab === "projects"} onClick={() => setTab("projects")} className="ds-tab" data-oid="3db5ff12ca">
            Projects
          </button>
          <button type="button" role="tab" aria-selected={tab === "categories"} onClick={() => setTab("categories")} className="ds-tab" data-oid="3d645d77d1">
            Categories
          </button>
        </div>
      </div>

      {tab === "categories" ? (
        <CategoriesManager />
      ) : (
        <div className="grid grid-cols-1 gap-ds-xl xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-ds-lg" data-oid="2521cc659b">
          <aside data-lenis-prevent className="flex flex-col gap-ds-md xl:sticky xl:top-[88px] xl:max-h-[calc(100vh-110px)] xl:self-start xl:overflow-y-auto" data-oid="ab24d6749d" data-oid-text-editable="false" data-oid-text-source="element:button|element:ul|expression:3c3ce8e7255a|element:p">
            <button type="button" onClick={() => select(projectActions.add().id)} className="ds-button ds-button-primary w-full justify-center" data-oid="54f3081f0b">
              <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="bd4addad76" />
              New project
            </button>
            <ul role="listbox" aria-label="Projects" className="ds-listbox" data-oid="cae9c3602e">
              {projects.map((project, index) => (
                <li
                  key={project.id}
                  role="option"
                  aria-selected={selected?.id === project.id}
                  tabIndex={0}
                  onClick={() => select(project.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      select(project.id)
                    }
                  }}
                  className="ds-listbox-option group flex cursor-pointer items-center gap-ds-sm" data-oid="9ee1e86d1b" data-oid-shared="true"
                >
                  <div className="h-[40px] w-[40px] shrink-0 overflow-hidden" data-oid="ee0cd6e1e8" data-oid-shared="true">
                    <MediaThumb src={project.thumbnail.src} type={project.thumbnail.type} />
                  </div>
                  <div className="min-w-0 flex-1" data-oid="bc080de77a" data-oid-shared="true">
                    <p className="truncate text-[14px] font-semibold tracking-[-0.02em]" data-oid="fa09d3d0ad" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:aeb1b4ddaa5b|expression:a246fba9f67c">
                      {String(index + 1).padStart(2, "0")} {project.title || "Untitled"}
                    </p>
                    <p className="truncate text-caption uppercase opacity-60" data-oid="f045ac7971" data-oid-shared="true">{project.hidden ? "Hidden" : project.category || project.client}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={project.hidden ? `Show ${project.title}` : `Hide ${project.title}`}
                    title={project.hidden ? "Hidden — click to show" : "Visible — click to hide"}
                    onClick={(e) => {
                      e.stopPropagation()
                      projectActions.update(project.id, { hidden: !project.hidden })
                    }}
                    className="p-[2px] opacity-60 hover:opacity-100" data-oid="b7310f2d3c" data-oid-shared="true"
                  >
                    {project.hidden ? <EyeOff className="h-[14px] w-[14px]" aria-hidden="true" data-oid="5c24a21358" data-oid-shared="true" /> : <Eye className="h-[14px] w-[14px]" aria-hidden="true" data-oid="76c1204da6" data-oid-shared="true" />}
                  </button>
                  <div className="flex shrink-0 flex-col" data-oid="3245f5bb26" data-oid-shared="true">
                    <button
                      type="button"
                      aria-label={`Move ${project.title} up`}
                      disabled={index === 0}
                      onClick={(e) => {
                        e.stopPropagation()
                        projectActions.move(project.id, -1)
                      }}
                      className="p-[2px] opacity-60 hover:opacity-100 disabled:opacity-20" data-oid="6c9147205a" data-oid-shared="true"
                    >
                      <ArrowUp className="h-[12px] w-[12px]" aria-hidden="true" data-oid="f7942987ba" data-oid-shared="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${project.title} down`}
                      disabled={index === projects.length - 1}
                      onClick={(e) => {
                        e.stopPropagation()
                        projectActions.move(project.id, 1)
                      }}
                      className="p-[2px] opacity-60 hover:opacity-100 disabled:opacity-20" data-oid="c869a139e9" data-oid-shared="true"
                    >
                      <ArrowDown className="h-[12px] w-[12px]" aria-hidden="true" data-oid="7b4146a70b" data-oid-shared="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {selected ? (
              <div className="grid grid-cols-2 gap-ds-sm" data-oid="8890475d00">
                <button
                  type="button"
                  onClick={() => {
                    const copy = projectActions.duplicate(selected.id)
                    if (copy) select(copy.id)
                  }}
                  className="ds-button ds-button-secondary justify-center" data-oid="52c33b1760"
                >
                  <Copy className="h-[14px] w-[14px]" aria-hidden="true" data-oid="82000e8463" />
                  Duplicate
                </button>
                <button type="button" onClick={() => remove(selected.id, selected.title)} className="ds-button ds-button-secondary justify-center" data-oid="b2f71f6591">
                  <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="a135b47d16" />
                  Delete
                </button>
              </div>
            ) : null}
            <p className="text-caption text-muted-foreground" data-oid="79a103fd4f">New and duplicated projects start hidden. Media references stay attached when you reorder.</p>
          </aside>

          <div className="min-w-0" data-oid="165e3c6693">
            {selected ? <ProjectEditor key={selected.id} project={selected} /> : <EmptyNote>No projects yet. Use “New project” to create one.</EmptyNote>}
          </div>
        </div>
      )}
    </div>
  )
}

function CategoriesManager() {
  const { categories, projects } = useDraft()
  const [newName, setNewName] = useState("")

  const countFor = (name: string) => projects.filter((p) => projectCategories(p).includes(name)).length

  const rename = (id: string, prevName: string, nextName: string) => {
    const name = nextName.trim()
    if (!name || name === prevName) return
    cms.update((doc) => ({
      ...doc,
      categories: doc.categories.map((c) => (c.id === id ? { ...c, name } : c)),
      projects: doc.projects.map((p) => ({
        ...p,
        category: p.category === prevName ? name : p.category,
        categories: p.categories?.map((c) => (c === prevName ? name : c)),
      })),
    }))
  }

  const remove = (id: string, name: string) => {
    const used = countFor(name)
    if (used && !window.confirm(`“${name}” is used by ${used} project(s). Remove it from those projects' filters?`)) return
    cms.update((doc) => ({
      ...doc,
      categories: doc.categories.filter((c) => c.id !== id),
      projects: doc.projects.map((p) => ({ ...p, categories: p.categories?.filter((c) => c !== name) })),
    }))
  }

  const add = () => {
    const name = newName.trim()
    if (!name || categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) return
    cms.set("categories", (list) => [...list, { id: uid("c"), name, description: "" }])
    setNewName("")
  }

  return (
    <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-4 lg:gap-ds-lg" data-oid="d5c6eb1375" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-sm" data-oid="bfbc6ebf08">
        <h2 className="text-label uppercase text-muted-foreground" data-oid="be932a6d6a">Categories</h2>
        <p className="text-[15px] leading-[1.5] text-muted-foreground" data-oid="e0263b8610">These are the homepage filters, in this order. Renaming a category updates every project that uses it.</p>
      </div>
      <div className="flex flex-col gap-ds-md lg:col-span-3" data-oid="c623fef018">
        <ul className="border-t border-foreground" data-oid="085ad02135">
          {categories.map((category, index) => (
            <li key={category.id} className="grid grid-cols-1 items-start gap-ds-md border-b border-border py-ds-md md:grid-cols-[48px_1fr_1.4fr_auto_auto] md:items-center" data-oid="8c5915854b" data-oid-shared="true">
              <span className="text-label uppercase text-muted-foreground" data-oid="1aebef9b63" data-oid-shared="true">{`{${String(index + 1).padStart(2, "0")}}`}</span>
              <input
                key={category.name}
                type="text"
                defaultValue={category.name}
                aria-label="Category name"
                onBlur={(e) => rename(category.id, category.name, e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                className="ds-input" data-oid="1a0ea14906" data-oid-shared="true"
              />
              <input
                type="text"
                value={category.description}
                placeholder="Description (optional, Studio only)"
                aria-label="Category description"
                onChange={(e) => cms.set("categories", (list) => list.map((c) => (c.id === category.id ? { ...c, description: e.target.value } : c)))}
                className="ds-input" data-oid="bf512fdcf5" data-oid-shared="true"
              />
              <span className="text-caption uppercase text-muted-foreground" data-oid="d3ff85dd3e" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:1a43270c8c07|text">{countFor(category.name)} projects</span>
              <RowActions
                index={index}
                total={categories.length}
                label={category.name}
                onMove={(d) => cms.set("categories", (list) => moveItem(list, index, d))}
                onRemove={() => remove(category.id, category.name)}
              />
            </li>
          ))}
        </ul>
        <div className="flex gap-ds-sm" data-oid="a630ec2bdc">
          <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="New category name" aria-label="New category name" className="ds-input max-w-[360px] flex-1" data-oid="6a54a7935a" />
          <button type="button" onClick={add} className="ds-button ds-button-primary" data-oid="86e98a47f4">
            <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="e11383ef88" />
            Add category
          </button>
        </div>
      </div>
    </div>
  )
}
