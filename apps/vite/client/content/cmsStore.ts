/**
 * CMS STORE — the single, persistent source of truth for every page.
 *
 *  - `published`: what the public site renders.
 *  - `draft`:     what Studio edits. Changes stay in memory until "Save draft"
 *                 (persists the draft) or "Publish changes" (persists + goes live).
 *  - Persisted in localStorage (text) + IndexedDB (media files); syncs across tabs.
 *  - Studio's live preview iframe (`?preview=draft`) renders the in-memory draft.
 */
import { useSyncExternalStore } from "react"
import type { CmsDoc, MediaRecord } from "./cmsTypes"
import { createSeed, normalizeDoc } from "./cmsSeed"
import { parseCollection } from "./projectSchema"
import { snapshotOf } from "./designTypes"
import { collectGarbage, getFile, isLibraryRef, libraryId, newMediaId, putFile, setMediaRecords } from "../lib/mediaLibrary"
import { cmsApi } from "./cmsApi"

const STORAGE_KEY = "portfolio.cms.v1"
/** Unsaved Studio edits, written automatically so a refresh never loses work. */
const WORKING_KEY = "portfolio.cms.v1.working"

export type CmsResult = { ok: true } | { ok: false; error: string }

type Meta = { draftSavedAt: string | null; publishedAt: string | null }
type Stored = { draft: CmsDoc; published: CmsDoc; meta: Meta }

export type CmsStatus = {
  /** Edits made in Studio that are not saved yet. */
  dirty: boolean
  /** Saved draft differs from the live site. */
  unpublished: boolean
  hasStoredContent: boolean
  draftSavedAt: string | null
  publishedAt: string | null
  error: string | null
  connection: "checking" | "connected" | "offline"
  authenticated: boolean
  setupRequired: boolean
  hasRemotePublished: boolean
}

type Bridge = { getDraft: () => CmsDoc; subscribe: (listener: () => void) => () => void }

declare global {
  interface Window {
    __PORTFOLIO_CMS__?: Bridge
  }
}

const isBrowser = typeof window !== "undefined"

function readStored(): Stored | null {
  if (!isBrowser) return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Stored>
    const published = normalizeDoc(parsed.published)
    return {
      published,
      draft: parsed.draft ? normalizeDoc(parsed.draft) : structuredClone(published),
      meta: { draftSavedAt: parsed.meta?.draftSavedAt ?? null, publishedAt: parsed.meta?.publishedAt ?? null },
    }
  } catch {
    return null
  }
}

const initialStored = readStored()
let hasStoredContent = initialStored !== null
let stored: Stored =
  initialStored ??
  (() => {
    const seed = createSeed()
    return { draft: seed, published: structuredClone(seed), meta: { draftSavedAt: null, publishedAt: null } }
  })()
let draft: CmsDoc = stored.draft
let dirty = false
let draftRevision = 0
let connection: CmsStatus["connection"] = isBrowser ? "checking" : "offline"
let authenticated = false
let setupRequired = false
let hasRemotePublished = false

function readWorking(): CmsDoc | null {
  if (!isBrowser) return null
  try {
    const raw = window.localStorage.getItem(WORKING_KEY)
    return raw ? normalizeDoc((JSON.parse(raw) as { draft?: unknown }).draft) : null
  } catch {
    return null
  }
}

// Restore unsaved edits from the previous Studio session (Studio window only).
const isPreviewFrame =
  isBrowser && window.parent !== window && new URLSearchParams(window.location.search).get("preview") === "draft"
if (!isPreviewFrame) {
  const working = readWorking()
  if (working && JSON.stringify(working) !== JSON.stringify(stored.draft)) {
    draft = working
    dirty = true
  }
}
let lastError: string | null = null
let unpublishedCache = JSON.stringify(stored.draft) !== JSON.stringify(stored.published)
let status: CmsStatus = buildStatus()
const listeners = new Set<() => void>()

/* ─────────────── preview bridge ─────────────── */

export const isPreviewMode =
  isBrowser && window.parent !== window && new URLSearchParams(window.location.search).get("preview") === "draft"

let previewDoc: CmsDoc | null = null

function buildStatus(): CmsStatus {
  return {
    dirty,
    unpublished: unpublishedCache,
    hasStoredContent,
    draftSavedAt: stored.meta.draftSavedAt,
    publishedAt: stored.meta.publishedAt,
    error: lastError,
    connection,
    authenticated,
    setupRequired,
    hasRemotePublished,
  }
}

function syncMedia() {
  const all = new Map<string, MediaRecord>()
  for (const r of stored.published.media) all.set(r.id, r)
  for (const r of draft.media) all.set(r.id, r)
  if (previewDoc) for (const r of previewDoc.media) all.set(r.id, r)
  setMediaRecords(Array.from(all.values()))
}

function emit() {
  status = buildStatus()
  syncMedia()
  listeners.forEach((l) => {
    try {
      l()
    } catch {
      listeners.delete(l)
    }
  })
}

async function loadRemoteState() {
  if (!isBrowser || isPreviewMode) return
  try {
    const remoteStatus = await cmsApi.status()
    connection = "connected"
    authenticated = remoteStatus.authenticated
    setupRequired = remoteStatus.setupRequired
    hasRemotePublished = remoteStatus.hasPublished
    if (authenticated) {
      const remote = await cmsApi.draft()
      if (remote.draft) {
        const remoteDraft = normalizeDoc(remote.draft)
        const published = remote.published ? normalizeDoc(remote.published) : structuredClone(remoteDraft)
        stored = { draft: remoteDraft, published, meta: { draftSavedAt: remote.draftSavedAt, publishedAt: remote.publishedAt } }
        hasStoredContent = true
        // A first remote draft has no live counterpart yet, so it must remain
        // publishable even when its content is identical to the draft.
        unpublishedCache = !remoteStatus.hasPublished || JSON.stringify(stored.draft) !== JSON.stringify(stored.published)
        if (!dirty) draft = remoteDraft
      } else if (!remoteStatus.hasPublished && hasStoredContent) {
        // Preserve the existing browser content as the initial migration source.
        // Do not report an old browser-only publish date as a hosting publish.
        stored = { ...stored, meta: { ...stored.meta, publishedAt: null } }
        unpublishedCache = true
      }
    } else {
      const remote = await cmsApi.published()
      if (remote.content) {
        const published = normalizeDoc(remote.content)
        stored = { draft: published, published, meta: { draftSavedAt: remote.publishedAt, publishedAt: remote.publishedAt } }
        hasStoredContent = true
        unpublishedCache = false
        if (!dirty) draft = published
      }
    }
    lastError = null
  } catch (err) {
    connection = "offline"
    lastError = err instanceof Error ? err.message : "The IndoWebsite CMS is unavailable."
  }
  emit()
}

if (isBrowser && !isPreviewMode) void loadRemoteState()

async function refreshPublishedDoc() {
  if (!isBrowser || isPreviewMode || authenticated || document.visibilityState !== "visible") return
  if (connection !== "connected") {
    await loadRemoteState()
    return
  }
  try {
    const remote = await cmsApi.published()
    if (!remote.content) return
    const published = normalizeDoc(remote.content)
    if (remote.publishedAt === stored.meta.publishedAt && JSON.stringify(published) === JSON.stringify(stored.published)) return
    stored = { draft: published, published, meta: { draftSavedAt: remote.publishedAt, publishedAt: remote.publishedAt } }
    hasStoredContent = true
    hasRemotePublished = true
    unpublishedCache = false
    if (!dirty) draft = published
    lastError = null
    emit()
  } catch (err) {
    connection = "offline"
    lastError = err instanceof Error ? err.message : "The IndoWebsite CMS is unavailable."
    emit()
  }
}

if (isBrowser && !isPreviewMode) {
  window.setInterval(() => void refreshPublishedDoc(), 15000)
  window.addEventListener("focus", () => void refreshPublishedDoc())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

if (isPreviewMode) {
  try {
    const bridge = window.parent.__PORTFOLIO_CMS__
    if (bridge) {
      previewDoc = bridge.getDraft()
      const unsubscribe = bridge.subscribe(() => {
        previewDoc = bridge.getDraft()
        emit()
      })
      window.addEventListener("pagehide", unsubscribe)
    }
  } catch {
    previewDoc = null
  }
} else if (isBrowser) {
  window.__PORTFOLIO_CMS__ = { getDraft: () => draft, subscribe }
}

syncMedia()

/* ─────────────── persistence ─────────────── */

function storageError(err: unknown) {
  const quota = err instanceof DOMException && (err.name === "QuotaExceededError" || err.code === 22)
  return quota
    ? "Browser storage is full — remove unused media or export a backup, then try again."
    : "Browser storage could not be written or verified — nothing was changed. Try again, or export a backup."
}

/** Write + read back. Only updates in-memory state when the stored copy is verified. */
function persist(next: Stored): boolean {
  try {
    const serialized = JSON.stringify(next)
    window.localStorage.setItem(STORAGE_KEY, serialized)
    if (window.localStorage.getItem(STORAGE_KEY) !== serialized) throw new Error("verify")
    stored = next
    hasStoredContent = true
    lastError = null
    unpublishedCache = JSON.stringify(next.draft) !== JSON.stringify(next.published)
    return true
  } catch (err) {
    lastError = storageError(err)
    return false
  }
}

let workingTimer: ReturnType<typeof setTimeout> | null = null

function writeWorkingNow() {
  if (workingTimer) clearTimeout(workingTimer)
  workingTimer = null
  if (!isBrowser || isPreviewMode) return
  try {
    if (dirty) window.localStorage.setItem(WORKING_KEY, JSON.stringify({ savedAt: new Date().toISOString(), draft }))
    else window.localStorage.removeItem(WORKING_KEY)
  } catch {
    /* the explicit Save / Publish reports storage problems */
  }
}

function scheduleWorking() {
  if (workingTimer) clearTimeout(workingTimer)
  workingTimer = setTimeout(writeWorkingNow, 400)
}

function clearWorking() {
  if (workingTimer) clearTimeout(workingTimer)
  workingTimer = null
  if (!isBrowser) return
  try {
    window.localStorage.removeItem(WORKING_KEY)
  } catch {
    /* ignore */
  }
}

/** Check the draft can be stored and rendered before it is saved or published. */
function validate(doc: CmsDoc): { doc: CmsDoc } | { error: string } {
  let roundTrip: CmsDoc
  try {
    roundTrip = JSON.parse(JSON.stringify(doc)) as CmsDoc
  } catch {
    return { error: "Some content could not be serialised." }
  }
  try {
    parseCollection(roundTrip.projects)
  } catch (err) {
    const issue = (err as { issues?: { path: (string | number)[]; message: string }[] }).issues?.[0]
    const index = typeof issue?.path[0] === "number" ? issue.path[0] : -1
    const title = index >= 0 ? doc.projects[index]?.title || `Project ${index + 1}` : "A project"
    return { error: `“${title}” has an invalid field (${issue?.path.slice(1).join(".") || "unknown"}).` }
  }
  const normalized = normalizeDoc(roundTrip)
  if (normalized.projects.length !== doc.projects.length) return { error: "A project could not be validated." }
  return { doc: normalized }
}

if (isBrowser && !isPreviewMode) {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return
    const next = readStored()
    if (!next) return
    stored = next
    hasStoredContent = true
    unpublishedCache = JSON.stringify(next.draft) !== JSON.stringify(next.published)
    if (!dirty) draft = next.draft
    emit()
  })
  // Unsaved edits are flushed to the working copy, so leaving Studio never loses them.
  window.addEventListener("pagehide", writeWorkingNow)
  window.addEventListener("beforeunload", writeWorkingNow)
}

/* ─────────────── deep helpers ─────────────── */

/** Return a copy of `value` with every string passed through `fn`. */
export function mapStrings<T>(value: T, fn: (s: string) => string): T {
  if (typeof value === "string") return fn(value) as T
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn)) as T
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = mapStrings(v, fn)
    return out as T
  }
  return value
}

/** Every path (as readable labels) where `match` returns true for a string value. */
export function findStringPaths(doc: CmsDoc, match: (s: string) => boolean): string[] {
  const out: string[] = []
  const walk = (v: unknown, path: (string | number)[]) => {
    if (typeof v === "string") {
      if (match(v)) out.push(describePath(doc, path))
      return
    }
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...path, i]))
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, [...path, k])
  }
  for (const key of ["settings", "profile", "projects", "contact"] as const) walk(doc[key], [key])
  return Array.from(new Set(out))
}

function describePath(doc: CmsDoc, path: (string | number)[]): string {
  const [root, a, b] = path
  if (root === "projects" && typeof a === "number") {
    const title = doc.projects[a]?.title || "Untitled"
    const slot = b === "gallery" ? "gallery" : String(b ?? "")
    return `Project “${title}” · ${slot}`
  }
  if (root === "profile") return `Profile · ${a === "introImage" ? "introduction image" : String(a)}`
  if (root === "settings") return `Settings · ${path.slice(1).filter((p) => typeof p === "string").join(" ")}`
  return path.filter((p) => typeof p === "string").join(" · ")
}

/** Move inline data-URL images (older uploads) into the media library. */
async function migrateInlineMedia() {
  const found = new Map<string, string>()
  const scan = (s: string) => {
    if (s.startsWith("data:") && !found.has(s)) found.set(s, "")
    return s
  }
  mapStrings(stored.draft, scan)
  mapStrings(stored.published, scan)
  if (found.size === 0) return
  const records: MediaRecord[] = []
  for (const dataUrl of found.keys()) {
    try {
      const blob = await (await fetch(dataUrl)).blob()
      const id = newMediaId()
      await putFile(id, blob)
      found.set(dataUrl, `media:${id}`)
      records.push({
        id,
        name: `upload-${records.length + 1}.${(blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg")}`,
        type: blob.type.startsWith("video/") ? "video" : "image",
        mime: blob.type,
        size: blob.size,
        src: "",
        ratio: "auto",
        folder: "Other",
        uploadedAt: new Date().toISOString(),
      })
    } catch {
      found.delete(dataUrl)
    }
  }
  const swap = (s: string) => found.get(s) || s
  const nextDraft = { ...mapStrings(stored.draft, swap), media: [...records, ...stored.draft.media] }
  const nextPublished = { ...mapStrings(stored.published, swap), media: [...records, ...stored.published.media] }
  if (persist({ ...stored, draft: nextDraft, published: nextPublished })) {
    draft = dirty ? { ...mapStrings(draft, swap), media: [...records, ...draft.media] } : nextDraft
    emit()
  }
}

if (isBrowser && !isPreviewMode) void migrateInlineMedia()

function referencedMediaIds() {
  const keep = new Set<string>()
  for (const doc of [stored.draft, stored.published, draft]) {
    doc.media.forEach((r) => keep.add(r.id))
    mapStrings(doc, (s) => {
      if (isLibraryRef(s)) keep.add(libraryId(s))
      return s
    })
  }
  return keep
}

/**
 * When the design changed since the last save, remember the previously saved
 * design so Studio → Design System can restore it.
 */
function withDesignHistory(doc: CmsDoc): CmsDoc {
  const before = stored.draft.design
  if (!before) return doc
  const prev = snapshotOf(before)
  const next = snapshotOf(doc.design)
  if (JSON.stringify(prev) === JSON.stringify(next)) return doc
  const savedAt = stored.meta.draftSavedAt ?? stored.meta.publishedAt ?? new Date().toISOString()
  const history = [{ savedAt, design: prev }, ...(doc.design.history ?? [])].slice(0, 8)
  return { ...doc, design: { ...doc.design, history } }
}

function remoteUnavailable(): string | null {
  if (connection !== "connected") return "The IndoWebsite CMS is not connected yet. Your changes were not published."
  if (!authenticated) return "Sign in to Studio before saving or publishing."
  return null
}

async function prepareRemoteDoc(doc: CmsDoc): Promise<CmsDoc> {
  const uploaded = new Map<string, string>()
  const media: MediaRecord[] = []
  for (const record of doc.media) {
    if (record.src && !isLibraryRef(record.src)) {
      media.push(record)
      continue
    }
    const blob = await getFile(record.id)
    if (!blob) throw new Error(`The file “${record.name}” is missing from this browser. Re-add it in Studio before publishing.`)
    const remote = await cmsApi.upload(record.id, blob, record.name)
    uploaded.set(record.id, remote.src)
    media.push({ ...record, src: remote.src })
  }
  const fonts: CmsDoc["design"]["fonts"] = []
  for (const font of doc.design.fonts) {
    if (!isLibraryRef(font.file)) {
      fonts.push(font)
      continue
    }
    const id = libraryId(font.file)
    let src = uploaded.get(id)
    if (!src) {
      const blob = await getFile(id)
      if (!blob) throw new Error(`The font “${font.fileName}” is missing from this browser. Re-add it in Studio before publishing.`)
      const remote = await cmsApi.upload(id, blob, font.fileName)
      src = remote.src
      uploaded.set(id, src)
    }
    fonts.push({ ...font, file: src })
  }
  return { ...doc, media, design: { ...doc.design, fonts } }
}

function acceptRemoteDoc(next: Stored, savedRevision: number) {
  stored = next
  if (draftRevision === savedRevision) {
    draft = next.draft
    dirty = false
    clearWorking()
  } else {
    dirty = true
    scheduleWorking()
  }
  hasStoredContent = true
  unpublishedCache = JSON.stringify(next.draft) !== JSON.stringify(next.published)
  try {
    const serialized = JSON.stringify(next)
    window.localStorage.setItem(STORAGE_KEY, serialized)
    if (draftRevision === savedRevision) window.localStorage.removeItem(WORKING_KEY)
    else writeWorkingNow()
  } catch {
    // The server is authoritative; localStorage is only a convenience cache.
  }
  lastError = null
}

/* ─────────────── hooks ─────────────── */

/** Content for public pages: the published site (or the draft inside Studio's preview). */
export function usePublicDoc(): CmsDoc {
  return useSyncExternalStore(subscribe, () => previewDoc ?? stored.published, () => stored.published)
}

/** The working draft edited by Studio. */
export function useDraft(): CmsDoc {
  return useSyncExternalStore(subscribe, () => draft, () => draft)
}

export function useCmsStatus(): CmsStatus {
  return useSyncExternalStore(subscribe, () => status, () => status)
}

export function getDraft() {
  return draft
}

/* ─────────────── actions ─────────────── */

type Updater<T> = T | ((prev: T) => T)

export const cms = {
  set<K extends keyof CmsDoc>(key: K, value: Updater<CmsDoc[K]>) {
    const next = typeof value === "function" ? (value as (prev: CmsDoc[K]) => CmsDoc[K])(draft[key]) : value
    draft = { ...draft, [key]: next }
    draftRevision++
    dirty = true
    emit()
    scheduleWorking()
  },
  update(recipe: (doc: CmsDoc) => CmsDoc) {
    draft = recipe(draft)
    draftRevision++
    dirty = true
    emit()
    scheduleWorking()
  },
  /** Validate → save the draft → verify. The live site is unchanged. */
  async saveDraft(): Promise<CmsResult> {
    const unavailable = remoteUnavailable()
    if (unavailable) return { ok: false, error: unavailable }
    const savedRevision = draftRevision
    const checked = validate(withDesignHistory(draft))
    if ("error" in checked) {
      lastError = checked.error
      emit()
      return { ok: false, error: checked.error }
    }
    try {
      const content = await prepareRemoteDoc(checked.doc)
      const saved = await cmsApi.save(content)
      const next = { ...stored, draft: content, meta: { ...stored.meta, draftSavedAt: saved.savedAt } }
      acceptRemoteDoc(next, savedRevision)
      emit()
      return { ok: true }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "The draft could not be saved to IndoWebsite."
      emit()
      return { ok: false, error: lastError }
    }
  },
  /** Validate → save the draft → verify → publish that saved version → verify. */
  async publish(): Promise<CmsResult> {
    const unavailable = remoteUnavailable()
    if (unavailable) return { ok: false, error: unavailable }
    const savedRevision = draftRevision
    const checked = validate(withDesignHistory(draft))
    if ("error" in checked) {
      lastError = checked.error
      emit()
      return { ok: false, error: checked.error }
    }
    try {
      const content = await prepareRemoteDoc(checked.doc)
      const result = await cmsApi.publish(content)
      acceptRemoteDoc({
        draft: content,
        published: structuredClone(content),
        meta: { draftSavedAt: result.savedAt, publishedAt: result.publishedAt },
      }, savedRevision)
      hasRemotePublished = true
      void collectGarbage(referencedMediaIds())
      emit()
      return { ok: true }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "The site could not be published to IndoWebsite."
      emit()
      return { ok: false, error: lastError }
    }
  },
  async login(password: string): Promise<CmsResult> {
    try {
      await cmsApi.login(password)
      authenticated = true
      await loadRemoteState()
      return { ok: true }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Could not sign in to Studio."
      emit()
      return { ok: false, error: lastError }
    }
  },
  async setup(setupKey: string, password: string): Promise<CmsResult> {
    try {
      await cmsApi.setup(setupKey, password)
      authenticated = true
      setupRequired = false
      await loadRemoteState()
      return { ok: true }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Studio setup could not be completed."
      emit()
      return { ok: false, error: lastError }
    }
  },
  async logout(): Promise<void> {
    try {
      await cmsApi.logout()
    } catch {
      // A failed logout still closes the local Studio view.
    }
    authenticated = false
    emit()
    await loadRemoteState()
  },
  /** Throw away edits made since the last save. */
  discardUnsaved() {
    draft = stored.draft
    draftRevision++
    dirty = false
    clearWorking()
    emit()
  },
  /** Load the live site back into the draft (not saved until you save / publish). */
  revertToPublished() {
    draft = structuredClone(stored.published)
    draftRevision++
    dirty = true
    emit()
    scheduleWorking()
  },
  /** Replace the draft with the built-in starter content (not saved until you save / publish). */
  resetToDefaults() {
    // Content reset only — the Design System has its own reset.
    draft = { ...createSeed(false), media: draft.media, design: draft.design }
    draftRevision++
    dirty = true
    emit()
    scheduleWorking()
  },
  importJson(raw: unknown) {
    const source = (raw as { content?: unknown })?.content ?? raw
    draft = normalizeDoc(source)
    draftRevision++
    dirty = true
    emit()
    scheduleWorking()
  },
  exportJson() {
    return JSON.stringify({ format: "portfolio-cms", version: 1, exportedAt: new Date().toISOString(), content: draft }, null, 2)
  },
}
