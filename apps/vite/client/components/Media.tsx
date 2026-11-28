import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { cn } from "@vibe/ui"
import type { MediaAsset } from "../content/projects"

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
  }, [media.type, media.src, reduce])

  const showPlaceholder = !media.src || failed

  return (
    <div
      className={cn("relative w-full overflow-hidden bg-muted", className)}
      style={{ aspectRatio: media.ratio }} data-oid="0b1e46309c" data-oid-component-root="true" data-oid-style-dynamic="aspectRatio" data-oid-classname-dynamic="true"
    >
      {showPlaceholder ? (
        <div className="absolute inset-0 flex flex-col justify-between border border-border p-ds-md" data-oid="f27b4139a3">
          <span className="text-label uppercase text-muted-foreground" data-oid="edf124017d">
            {media.type === "video" ? "Video placeholder" : "Image placeholder"}
          </span>
          <span className="text-label uppercase text-muted-foreground" data-oid="566e63cd82" data-oid-text-editable="false" data-oid-text-source="expression:e5a8e110b8cf|text">{media.ratio} — replace in content/projects.ts</span>
        </div>
      ) : media.type === "video" ? (
        <video
          ref={videoRef}
          src={media.src}
          poster={media.poster}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          aria-label={media.alt}
          data-loaded={loaded}
          onLoadedData={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100",
            fit,
            zoomOnHover && "group-hover:scale-[1.035]",
          )} data-oid="1f3aecca54" data-oid-classname-dynamic="true"
        />
      ) : (
        <img
          src={media.src}
          alt={media.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-loaded={loaded}
          onLoad={() => setLoaded(true)}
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
