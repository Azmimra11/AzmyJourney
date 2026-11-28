/**
 * PROJECT STORE — project helpers on top of the central CMS store.
 * Public pages read published projects; Studio edits the draft collection.
 */
import { blankProject, type Project } from "./projects"
import { cms, getDraft, useCmsStatus, useDraft, usePublicDoc } from "./cmsStore"
import { newId, parseCollection, slugify } from "./projectSchema"

export { newId, parseCollection, slugify }

/** Every draft project, including hidden ones, in display order (Studio). */
export function useAllProjects(): Project[] {
  return useDraft().projects
}

let visibleCache: { source: Project[] | null; visible: Project[] } = { source: null, visible: [] }
function visibleOf(source: Project[]) {
  if (visibleCache.source !== source) visibleCache = { source, visible: source.filter((p) => !p.hidden) }
  return visibleCache.visible
}

/** Published projects in display order — used by every public page. */
export function useVisibleProjects(): Project[] {
  return visibleOf(usePublicDoc().projects)
}

export function useStoreStatus() {
  const status = useCmsStatus()
  return {
    save: status.error ? ({ ok: false, error: status.error } as const) : ({ ok: true } as const),
    isCustomized: status.hasStoredContent,
  }
}

export function uniqueSlug(base: string, ignoreId?: string) {
  const root = slugify(base) || "project"
  const taken = new Set(getDraft().projects.filter((p) => p.id !== ignoreId).map((p) => p.slug))
  if (!taken.has(root)) return root
  let n = 2
  while (taken.has(`${root}-${n}`)) n++
  return `${root}-${n}`
}

const setProjects = (fn: (list: Project[]) => Project[]) => cms.set("projects", fn)

export const projectActions = {
  add(): Project {
    const project = { ...blankProject(newId(), uniqueSlug("untitled-project")), hidden: true }
    setProjects((list) => [...list, project])
    return project
  },
  duplicate(id: string): Project | null {
    const list = getDraft().projects
    const index = list.findIndex((p) => p.id === id)
    if (index === -1) return null
    const source = list[index]
    const copy: Project = {
      ...structuredClone(source),
      id: newId(),
      title: `${source.title} (copy)`,
      slug: uniqueSlug(`${source.slug}-copy`),
      hidden: true,
    }
    setProjects((l) => {
      const next = [...l]
      next.splice(index + 1, 0, copy)
      return next
    })
    return copy
  },
  update(id: string, patch: Partial<Project>) {
    setProjects((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  },
  remove(id: string) {
    setProjects((list) => list.filter((p) => p.id !== id))
  },
  move(id: string, delta: number) {
    setProjects((list) => {
      const index = list.findIndex((p) => p.id === id)
      const target = index + delta
      if (index === -1 || target < 0 || target >= list.length) return list
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return next
    })
  },
  moveTo(id: string, target: number) {
    setProjects((list) => {
      const index = list.findIndex((p) => p.id === id)
      if (index === -1) return list
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(Math.max(0, Math.min(target, next.length)), 0, item)
      return next
    })
  },
  replaceAll(projects: Project[]) {
    cms.set("projects", projects)
  },
}
