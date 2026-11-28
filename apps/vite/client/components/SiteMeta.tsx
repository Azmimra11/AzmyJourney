import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { usePublicDoc } from "../content/cmsStore"
import { resolveSrc } from "../lib/media"
import { useMediaVersion } from "../lib/mediaLibrary"

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!content) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

const absolute = (url: string) => {
  if (!url) return ""
  try {
    return new URL(url, window.location.href).href
  } catch {
    return url
  }
}

/** Keeps the document title, meta description, Open Graph tags and favicon in sync with Site Settings. */
export function SiteMeta() {
  const { settings, profile } = usePublicDoc()
  const { pathname } = useLocation()
  const mediaVersion = useMediaVersion()

  useEffect(() => {
    const seo = settings.seo
    const title = seo.pageTitle || settings.siteTitle
    document.title = pathname.startsWith("/studio") ? `Studio — ${settings.siteTitle}` : title
    const description = seo.metaDescription || settings.siteDescription
    setMeta("name", "description", description)
    setMeta("property", "og:type", "website")
    setMeta("property", "og:site_name", settings.siteTitle)
    setMeta("property", "og:title", seo.ogTitle || title)
    setMeta("property", "og:description", seo.ogDescription || description)
    const image = resolveSrc(seo.ogImage || profile.photo.src)
    setMeta("property", "og:image", image.startsWith("blob:") ? "" : absolute(image))
    setMeta("name", "twitter:card", image ? "summary_large_image" : "summary")
    setMeta("name", "twitter:site", seo.twitterHandle)

    let icon = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]')
    const href = resolveSrc(settings.favicon)
    if (!href) {
      icon?.remove()
      return
    }
    if (!icon) {
      icon = document.createElement("link")
      icon.rel = "icon"
      document.head.appendChild(icon)
    }
    icon.href = href
  }, [settings, profile.photo.src, pathname, mediaVersion])

  return null
}
