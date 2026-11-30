import { useEffect, useLayoutEffect, useMemo } from "react"
import { useLocation } from "react-router-dom"
import { usePublicDoc } from "../content/cmsStore"
import type { FontRecord } from "../content/designTypes"
import { applyMotionDefaults, buildDesignCss } from "../lib/designCss"
import { getFile, libraryId } from "../lib/mediaLibrary"
import { setGlobalScrollScale } from "../lib/scrollMotion"

const STYLE_ID = "portfolio-design-system"

/* Uploaded fonts are registered once per file (FontFace API) and removed when deleted. */
const registered = new Map<string, FontFace>()

async function registerFont(font: FontRecord) {
  const key = `${font.id}|${font.family}|${font.weight}|${font.style}`
  if (registered.has(key) || typeof FontFace === "undefined") return
  try {
    const bytes = font.file.startsWith("media:")
      ? await getFile(libraryId(font.file)).then((blob) => blob?.arrayBuffer())
      : await fetch(font.file, { credentials: "same-origin" }).then((response) => response.ok ? response.arrayBuffer() : undefined)
    if (!bytes) return
    const face = new FontFace(font.family, bytes, {
      weight: font.weight || "400",
      style: font.style || "normal",
      display: "swap",
    })
    await face.load()
    document.fonts.add(face)
    registered.set(key, face)
  } catch {
    /* Unreadable file: the fallback stack keeps text visible. */
  }
}

export function useDesignFonts(fonts: FontRecord[]) {
  const signature = fonts.map((f) => `${f.id}|${f.family}|${f.weight}|${f.style}`).join(",")
  useEffect(() => {
    // Faces are only ever added (Studio's draft and the live site share the registry);
    // a removed font simply stops being referenced by the stylesheet.
    fonts.forEach((f) => void registerFont(f))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])
}

/**
 * Applies Studio → Design System to the public site (and Studio's live preview):
 * a scoped stylesheet, uploaded fonts and the default-motion multipliers.
 * Studio's own interface is never restyled.
 */
export function DesignRuntime() {
  const { design } = usePublicDoc()
  const { pathname } = useLocation()
  const inStudio = pathname.startsWith("/studio")
  const css = useMemo(() => buildDesignCss(design), [design])

  useDesignFonts(design.fonts)

  // Layout effects run before the page's own scenes mount, so the first paint is already styled.
  useLayoutEffect(() => {
    const root = document.documentElement
    if (inStudio) root.removeAttribute("data-design-site")
    else root.setAttribute("data-design-site", "")
  }, [inStudio])

  useLayoutEffect(() => {
    let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null
    if (!el) {
      el = document.createElement("style")
      el.id = STYLE_ID
      document.head.appendChild(el)
    }
    el.textContent = css
  }, [css])

  useLayoutEffect(() => {
    applyMotionDefaults(design)
    setGlobalScrollScale(design.motion.intensity * design.motion.scrollIntensity)
  }, [design])

  return null
}
