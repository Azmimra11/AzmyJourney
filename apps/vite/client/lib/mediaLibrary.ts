/**
 * MEDIA LIBRARY FILE STORE
 * Uploaded files live in IndexedDB (large files, videos) keyed by asset id.
 * Content references them as "media:<id>", so replacing a file updates every
 * place it is used and reordering content never breaks a reference.
 */
import { useSyncExternalStore } from "react"
import type { MediaFolder, MediaRecord } from "../content/cmsTypes"

export const MEDIA_PREFIX = "media:"
export const ACCEPTED_MEDIA = "image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,video/mp4,video/webm"

const DB_NAME = "portfolio-media"
const STORE = "files"
let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  return dbPromise
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode)
        const req = run(t.objectStore(STORE))
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      }),
  )
}

export const putFile = (id: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, id)).then(() => undefined)
export const getFile = (id: string) => tx<Blob | undefined>("readonly", (s) => s.get(id) as IDBRequest<Blob | undefined>)
export const deleteFile = (id: string) => tx("readwrite", (s) => s.delete(id)).then(() => undefined)
export const listFileIds = () => tx<IDBValidKey[]>("readonly", (s) => s.getAllKeys()).then((keys) => keys.map(String))

/* ─────────────── runtime URL cache ─────────────── */

type Cached = { url: string; stamp: string }
const cache = new Map<string, Cached>()
const pending = new Set<string>()
const missing = new Set<string>()
let records = new Map<string, MediaRecord>()
let version = 0
const listeners = new Set<() => void>()

function bump() {
  version++
  listeners.forEach((l) => l())
}

/** The CMS store keeps this registry in sync with draft + published media records. */
export function setMediaRecords(list: MediaRecord[]) {
  records = new Map(list.map((r) => [r.id, r]))
}

export function getMediaRecord(id: string) {
  return records.get(id)
}

export function isLibraryRef(src: string | undefined): src is string {
  return typeof src === "string" && src.startsWith(MEDIA_PREFIX)
}

export function libraryId(src: string) {
  return src.slice(MEDIA_PREFIX.length)
}

async function load(id: string, stamp: string) {
  pending.add(id)
  try {
    const blob = await getFile(id)
    const prev = cache.get(id)
    if (prev) URL.revokeObjectURL(prev.url)
    if (blob) {
      cache.set(id, { url: URL.createObjectURL(blob), stamp })
      missing.delete(id)
    } else {
      cache.delete(id)
      missing.add(id)
    }
  } catch {
    missing.add(id)
  } finally {
    pending.delete(id)
    bump()
  }
}

/** Resolve "media:<id>": linked path/URL, cached object URL, or "" while loading. */
export function resolveLibraryRef(src: string): { url: string; linked: boolean; pending: boolean } {
  const id = libraryId(src)
  const record = records.get(id)
  if (record?.src) return { url: record.src, linked: true, pending: false }
  const stamp = record?.uploadedAt ?? ""
  const hit = cache.get(id)
  if (hit && (hit.stamp === stamp || !stamp)) return { url: hit.url, linked: false, pending: false }
  if (!hit && missing.has(id) && !pending.has(id)) return { url: "", linked: false, pending: false }
  if (typeof window !== "undefined" && !pending.has(id)) void load(id, stamp)
  // A replaced file keeps showing the previous version until the new one is ready.
  return { url: hit?.url ?? "", linked: false, pending: !hit }
}

export function isLibraryPending(src: string | undefined) {
  return isLibraryRef(src) && resolveLibraryRef(src).pending
}

/** Re-render subscribers whenever a library file finishes loading. */
export function useMediaVersion() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => version,
    () => version,
  )
}

/* ─────────────── uploads ─────────────── */

export function newMediaId() {
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

function ratioOf(w: number, h: number) {
  if (!w || !h) return "16/9"
  const d = gcd(Math.round(w), Math.round(h))
  const rw = Math.round(w) / d
  const rh = Math.round(h) / d
  return rw > 40 || rh > 40 ? `${(w / h).toFixed(4)}/1` : `${rw}/${rh}`
}

function measure(url: string, type: "image" | "video"): Promise<string> {
  return new Promise((resolve) => {
    const done = (r: string) => resolve(r)
    const timer = window.setTimeout(() => done("16/9"), 12000)
    if (type === "video") {
      const v = document.createElement("video")
      v.preload = "metadata"
      v.muted = true
      v.onloadedmetadata = () => {
        window.clearTimeout(timer)
        done(ratioOf(v.videoWidth, v.videoHeight))
      }
      v.onerror = () => done("16/9")
      v.src = url
      return
    }
    const img = new Image()
    img.onload = () => {
      window.clearTimeout(timer)
      done(ratioOf(img.naturalWidth, img.naturalHeight))
    }
    img.onerror = () => done("16/9")
    img.src = url
  })
}

export function mediaTypeOf(mime: string): "image" | "video" {
  return mime.startsWith("video/") ? "video" : "image"
}

export function guessFolder(label: string, mime = ""): MediaFolder {
  const l = label.toLowerCase()
  if (mime.startsWith("video/")) return "Videos"
  if (l.includes("thumb")) return "Thumbnails"
  if (l.includes("hero") || l.includes("cover")) return "Hero images"
  if (l.includes("gallery") || l.includes("image") || l.includes("left") || l.includes("right")) return "Gallery"
  if (l.includes("profile") || l.includes("photo") || l.includes("portrait")) return "Profile"
  return "Other"
}

/** Store a file in the browser and return its library record. */
export async function storeUpload(file: File | Blob, folder: MediaFolder, name?: string): Promise<MediaRecord> {
  const mime = file.type || "image/png"
  if (!/^(image|video)\//.test(mime)) throw new Error("Unsupported file — use JPG, PNG, WebP, MP4 or WebM.")
  const id = newMediaId()
  const type = mediaTypeOf(mime)
  await putFile(id, file)
  const url = URL.createObjectURL(file)
  const uploadedAt = new Date().toISOString()
  cache.set(id, { url, stamp: uploadedAt })
  const ratio = await measure(url, type)
  bump()
  return {
    id,
    name: name ?? ((file as File).name || `asset-${id}`),
    type,
    mime,
    size: file.size,
    src: "",
    ratio,
    folder: type === "video" ? "Videos" : folder,
    uploadedAt,
  }
}

/** Swap the file behind an existing id — every usage updates automatically. */
export async function replaceUpload(record: MediaRecord, file: File): Promise<MediaRecord> {
  const mime = file.type
  if (!/^(image|video)\//.test(mime)) throw new Error("Unsupported file — use JPG, PNG, WebP, MP4 or WebM.")
  await putFile(record.id, file)
  const prev = cache.get(record.id)
  if (prev) URL.revokeObjectURL(prev.url)
  const url = URL.createObjectURL(file)
  const uploadedAt = new Date().toISOString()
  cache.set(record.id, { url, stamp: uploadedAt })
  missing.delete(record.id)
  const type = mediaTypeOf(mime)
  const ratio = await measure(url, type)
  bump()
  return { ...record, name: file.name || record.name, mime, type, size: file.size, src: "", ratio, uploadedAt }
}

/** Remove stored files that no record references any more. */
export async function collectGarbage(keep: Set<string>) {
  try {
    const ids = await listFileIds()
    await Promise.all(ids.filter((id) => !keep.has(id)).map((id) => deleteFile(id)))
  } catch {
    /* storage unavailable — nothing to clean */
  }
}

export function formatBytes(bytes: number) {
  if (!bytes) return "—"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
