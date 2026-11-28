import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { cn } from "@vibe/ui"
import type { MediaAsset } from "../content/projects"
import { resolveSrc, toRatio } from "../lib/media"

type MediaProps = {
  media: MediaAsset
  className?: string
  eager?: boolean
  zoomOnHover?: boolean
}

/**
 * Renders an image or video inside a box whose aspect ratio is reserved up-front
 * (no layout shift). Images fade in on load; videos autoplay muted and pause when
 * off-screen. Empty `src` renders an identifiable placeholder.
 */
export function Media({ media, className, eager = false, zoomOnHover = false }: MediaProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const fit = media.fit === "contain" ? "object-contain" : "object-cover"
  const src = resolveSrc(media.src)
  const poster = media.poster ? resolveSrc(media.poster) : undefined
  const isAuto = !media.ratio || media.ratio === "auto"
  const [measured, setMeasured] = useState<string | null>(null)
  const aspectRatio = isAuto ? (measured ?? "16/9") : media.ratio

  // Replacing an asset resets load state so the new file fades in cleanly.
  const lastSrc = useRef(src)
  if (lastSrc.current !== src) {
    lastSrc.current = src
    setLoaded(false)
    setFailed(false)
    setMeasured(null)
  }

  useEffect(() => {
    const video = videoRef.current
    if (!video || media.type !== "video") return
    if (reduce) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined)
        else video.pause()
      },
      { threshold: 0.2 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [media.type, src, reduce])

  const showPlaceholder = !src || failed

  return (
    <div
      className={cn("relative w-full overflow-hidden bg-muted", className)}
      style={{ aspectRatio }} data-oid="0b1e46309c" data-oid-component-root="true" data-oid-style-dynamic="aspectRatio" data-oid-classname-dynamic="true"
    >
      {showPlaceholder ? (
        <div className="absolute inset-0 flex flex-col justify-between border border-border p-ds-md" data-oid="f27b4139a3">
          <span className="text-label uppercase text-muted-foreground" data-oid="edf124017d">
            {media.type === "video" ? "Video placeholder" : "Image placeholder"}
          </span>
          <span className="text-label uppercase text-muted-foreground" data-oid="566e63cd82" data-oid-text-editable="false" data-oid-text-source="expression:707ae47f44c4|text">{aspectRatio} — replace in Studio</span>
        </div>
      ) : media.type === "video" ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          aria-label={media.alt}
          data-loaded={loaded}
          onLoadedData={(e) => {
            const v = e.currentTarget
            if (isAuto && v.videoWidth) setMeasured(toRatio(v.videoWidth, v.videoHeight))
            setLoaded(true)
          }}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100",
            fit,
            zoomOnHover && "group-hover:scale-[1.035]",
          )} data-oid="1f3aecca54" data-oid-classname-dynamic="true"
        />
      ) : (
        <img
          src={src}
          alt={media.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-loaded={loaded}
          onLoad={(e) => {
            const img = e.currentTarget
            if (isAuto && img.naturalWidth) setMeasured(toRatio(img.naturalWidth, img.naturalHeight))
            setLoaded(true)
          }}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100",
            fit,
            zoomOnHover && "group-hover:scale-[1.035]",
          )} data-oid="8bcbb849ec" data-oid-classname-dynamic="true"
        />
      )}
    </div>
  )
}
