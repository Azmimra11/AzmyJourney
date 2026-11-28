import { assetPath } from "./assetPath"
import { isLibraryRef, resolveLibraryRef } from "./mediaLibrary"

/** Turn a stored media reference into a usable URL (public path, full URL or data URL). */
export function resolveSrc(src: string | undefined): string {
  if (!src) return ""
  if (isLibraryRef(src)) {
    const ref = resolveLibraryRef(src)
    return ref.linked ? resolveSrc(ref.url) : ref.url
  }
  if (/^(https?:|data:|blob:)/i.test(src)) return src
  if (src.startsWith(import.meta.env.BASE_URL) && import.meta.env.BASE_URL !== "/") return src
  return assetPath(src)
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b)
}

/** Reduce pixel dimensions to a CSS aspect-ratio string, e.g. 1600×1000 → "8/5". */
export function toRatio(width: number, height: number): string {
  const w = Math.round(width)
  const h = Math.round(height)
  if (!w || !h) return "16/9"
  const d = gcd(w, h)
  const rw = w / d
  const rh = h / d
  // Unwieldy fractions (e.g. 1597/1001) stay readable as decimals.
  if (rw > 40 || rh > 40) return `${(w / h).toFixed(4)}/1`
  return `${rw}/${rh}`
}

/** Measure an image or video's natural proportions. Resolves null if it can't load. */
export function detectRatio(type: "image" | "video", src: string): Promise<string | null> {
  const url = resolveSrc(src)
  if (!url) return Promise.resolve(null)
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), 15000)
    if (type === "video") {
      const video = document.createElement("video")
      video.preload = "metadata"
      video.muted = true
      video.onloadedmetadata = () => {
        window.clearTimeout(timer)
        resolve(video.videoWidth ? toRatio(video.videoWidth, video.videoHeight) : null)
      }
      video.onerror = () => {
        window.clearTimeout(timer)
        resolve(null)
      }
      video.src = url
      return
    }
    const img = new Image()
    img.onload = () => {
      window.clearTimeout(timer)
      resolve(toRatio(img.naturalWidth, img.naturalHeight))
    }
    img.onerror = () => {
      window.clearTimeout(timer)
      resolve(null)
    }
    img.src = url
  })
}

/**
 * Read an uploaded image and downscale it (keeps proportions) so it fits in
 * browser storage. Returns a data URL and its aspect ratio.
 */
export function readImageFile(file: File, maxEdge = 1800, quality = 0.86): Promise<{ src: string; ratio: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Could not read file"))
    reader.onload = () => {
      const original = String(reader.result)
      const img = new Image()
      img.onerror = () => reject(new Error("Unsupported image"))
      img.onload = () => {
        const ratio = toRatio(img.naturalWidth, img.naturalHeight)
        // Keep GIFs (animation) and small files untouched.
        if (file.type === "image/gif" || (Math.max(img.naturalWidth, img.naturalHeight) <= maxEdge && file.size < 400_000)) {
          resolve({ src: original, ratio })
          return
        }
        const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight))
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(img.naturalWidth * scale)
        canvas.height = Math.round(img.naturalHeight * scale)
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve({ src: original, ratio })
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const type = file.type === "image/png" ? "image/webp" : "image/jpeg"
        resolve({ src: canvas.toDataURL(type, quality), ratio })
      }
      img.src = original
    }
    reader.readAsDataURL(file)
  })
}
