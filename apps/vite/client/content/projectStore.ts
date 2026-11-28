/**
 * PROJECT STORE — the live, centralized collection every page reads from.
 * Studio (`/studio`) writes here; the homepage grid, list view and project
 * detail template all re-render automatically. Edits persist in localStorage
 * and sync across open tabs.
 */
import { useSyncExternalStore } from "react"
import { z } from "zod"
import { blankProject, defaultProjects, type Project } from "./projects"

// v3: Creative Journey 2026 collection — older browser-saved sample data is ignored.
const STORAGE_KEY = "portfolio.projects.v3"

const mediaSchema = z.object({
  type: z.enum(["image", "video"]),
  src: z.string(),
  alt: z.string().default(""),
  ratio: z.string().default("16/9"),
  poster: z.string().optional(),
  fit: z.enum(["cover", "contain"]).optional(),
})

const gallerySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("full"), media: mediaSchema, caption: z.string().optional() }),
  z.object({ kind: z.literal("inset"), media: mediaSchema, caption: z.string().optional() }),
  z.object({ kind: z.literal("pair"), media: z.tuple([mediaSchema, mediaSchema]), caption: z.string().optional() }),
  z.object({ kind: z.literal("text"), text: z.string() }),
])

const projectSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(1),
  title: z.string(),
  subtitle: z.string().optional(),
  categories: z.array(z.string()).optional(),
  roles: z.array(z.string()).optional(),
  client: z.string().default(""),
  year: z.string().default(""),
  category: z.string().default(""),
  services: z.array(z.string()).default([]),
  description: z.string().default(""),
  overview: z.string().default(""),
  direction: z.string().default(""),
  thumbnail: mediaSchema,
  hero: mediaSchema,
  gallery: z.array(gallerySchema).default([]),
  credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
  videoUrl: z.string().optional(),
  externalUrl: z.string().optional(),
  hidden: z.boolean().optional(),
  layout: z.enum(["auto", "full", "wide", "narrow", "half", "centered"]).default("auto"),
})

const collectionSchema = z.array(projectSchema)

export function newId() {
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** Validate unknown data (localStorage / imported file) into a clean collection. */
export function parseCollection(raw: unknown): Project[] {
  const list = Array.isArray(raw) ? raw : (raw as { projects?: unknown })?.projects
  const parsed = collectionSchema.parse(list)
  const seen = new Set<string>()
  return parsed.map((p) => {
    let slug = slugify(p.slug) || "project"
    while (seen.has(slug)) slug = `${slug}-2`
    seen.add(slug)
    return { ...p, slug, id: p.id || newId() } as Project
  })
}

function load(): Project[] {
  if (typeof window === "undefined") return defaultProjects
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultProjects
    return parseCollection(JSON.parse(raw))
  } catch {
    return defaultProjects
  }
}

let state: Project[] = load()
let visibleCache: { source: Project[]; visible: Project[] } = { source: state, visible: state.filter((p) => !p.hidden) }
let customized = typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) !== null
const listeners = new Set<() => void>()

export type SaveResult = { ok: true } | { ok: false; error: string }
let lastSave: SaveResult = { ok: true }

function emit() {
  listeners.forEach((l) => l())
}

function commit(next: Project[]) {
  state = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    customized = true
    lastSave = { ok: true }
  } catch {
    lastSave = {
      ok: false,
      error: "Browser storage is full — changes are live but won't survive a reload. Use smaller uploads or file paths/URLs, then Export JSON.",
    }
  }
  emit()
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return
    state = load()
    customized = e.newValue !== null
    emit()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getVisible() {
  if (visibleCache.source !== state) {
    visibleCache = { source: state, visible: state.filter((p) => !p.hidden) }
  }
  return visibleCache.visible
}

/* ─────────────── hooks ─────────────── */

/** Every project, including hidden drafts, in display order. */
export function useAllProjects(): Project[] {
  return useSyncExternalStore(subscribe, () => state, () => state)
}

/** Published projects in display order — used by every public page. */
export function useVisibleProjects(): Project[] {
  return useSyncExternalStore(subscribe, getVisible, getVisible)
}

export function useStoreStatus() {
  const save = useSyncExternalStore(subscribe, () => lastSave, () => lastSave)
  const isCustomized = useSyncExternalStore(subscribe, () => customized, () => customized)
  return { save, isCustomized }
}

/* ─────────────── helpers ─────────────── */

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function uniqueSlug(base: string, ignoreId?: string) {
  const root = slugify(base) || "project"
  const taken = new Set(state.filter((p) => p.id !== ignoreId).map((p) => p.slug))
  if (!taken.has(root)) return root
  let n = 2
  while (taken.has(`${root}-${n}`)) n++
  return `${root}-${n}`
}

/* ─────────────── actions ─────────────── */

export const projectActions = {
  add(): Project {
    const id = newId()
    const project = blankProject(id, uniqueSlug("untitled-project"))
    commit([...state, project])
    return project
  },
  duplicate(id: string): Project | null {
    const index = state.findIndex((p) => p.id === id)
    if (index === -1) return null
    const source = state[index]
    const copy: Project = {
      ...structuredClone(source),
      id: newId(),
      title: `${source.title} (copy)`,
      slug: uniqueSlug(`${source.slug}-copy`),
      hidden: true,
    }
    const next = [...state]
    next.splice(index + 1, 0, copy)
    commit(next)
    return copy
  },
  update(id: string, patch: Partial<Project>) {
    commit(state.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  },
  remove(id: string) {
    commit(state.filter((p) => p.id !== id))
  },
  move(id: string, delta: number) {
    const index = state.findIndex((p) => p.id === id)
    const target = index + delta
    if (index === -1 || target < 0 || target >= state.length) return
    const next = [...state]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    commit(next)
  },
  moveTo(id: string, target: number) {
    const index = state.findIndex((p) => p.id === id)
    if (index === -1) return
    const next = [...state]
    const [item] = next.splice(index, 1)
    next.splice(Math.max(0, Math.min(target, next.length)), 0, item)
    commit(next)
  },
  replaceAll(projects: Project[]) {
    commit(projects)
  },
  resetToDefaults() {
    window.localStorage.removeItem(STORAGE_KEY)
    state = structuredClone(defaultProjects)
    customized = false
    lastSave = { ok: true }
    emit()
  },
  exportJson() {
    return JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), projects: state }, null, 2)
  },
}
