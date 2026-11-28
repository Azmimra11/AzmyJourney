import { useEffect, useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"
import { cn } from "@vibe/ui"
import type { MediaAsset } from "../content/projects"
import { resolveSrc, toRatio } from "../lib/media"
import { isLibraryPending, useMediaVersion } from "../lib/mediaLibrary"
import { gsap, requestScrollRefresh, SCRUB, useScrollMotion } from "../lib/scrollMotion"

/**
 * Scroll behaviours (all scrubbed + reversible):
 *  - "reveal":   clip-path opens and the image settles from a zoom while entering, then drifts (parallax).
 *  - "parallax": parallax drift only.
 *  - "hero":     already in view on load — drifts and scales gently as it scrolls away.
 */
export type MediaScroll = "reveal" | "parallax" | "hero"

type MediaProps = {
  media: MediaAsset
  className?: string
  eager?: boolean
  zoomOnHover?: boolean
  scroll?: MediaScroll
  /** Parallax strength multiplier (1 = default). */
  speed?: number
}

/**
 * Renders an image or video inside a box whose aspect ratio is reserved up-front
 * (no layout shift). Images fade in on load; videos autoplay muted and pause when
 * off-screen. Empty `src` renders an identifiable placeholder.
 */
export function Media({ media, className, eager = false, zoomOnHover = false, scroll, speed = 1 }: MediaProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const fit = media.fit === "contain" ? "object-contain" : "object-cover"
  useMediaVersion()
  const src = resolveSrc(media.src)
  // Library files load asynchronously from browser storage — show the neutral frame meanwhile.
  const pending = !src && isLibraryPending(media.src)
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

  const showPlaceholder = (!src && !pending) || failed

  // A measured ("auto") ratio changes the box height — re-measure triggers.
  useEffect(() => {
    if (measured) requestScrollRefresh()
  }, [measured])

  useScrollMotion(rootRef, ({ root, intensity, isMobile }) => {
    const layer = layerRef.current
    if (!scroll || !layer) return
    // yPercent amplitude always stays below the scale overflow, so edges never show.
    const drift = Math.min(4, 4 * speed) * intensity

    if (scroll === "reveal") {
      const inset = isMobile ? 4 : 12 * intensity
      gsap.fromTo(
        root,
        { clipPath: `inset(${inset}% ${inset * 0.6}% ${inset}% ${inset * 0.6}%)` },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top bottom", end: "top 40%", scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
      gsap.fromTo(
        layer,
        { scale: 1.1 + 0.18 * intensity },
        {
          scale: 1.1,
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top bottom", end: "top 30%", scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
    } else {
      gsap.set(layer, { scale: 1.1 })
    }

    if (scroll === "hero") {
      gsap.fromTo(
        layer,
        { yPercent: 0, scale: 1.1 },
        {
          yPercent: drift * 1.1,
          scale: 1.1 + 0.06 * intensity,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 60%", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        },
      )
      return
    }

    gsap.fromTo(
      layer,
      { yPercent: -drift },
      {
        yPercent: drift,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      },
    )
  }, [scroll, speed, showPlaceholder, pending])

  const velocityStyle = scroll ? { transform: "scale(calc(1 + var(--scroll-velocity, 0) * 0.035))" } : undefined

  return (
    <div
      ref={rootRef}
      data-design-image=""
      className={cn("relative w-full overflow-hidden bg-muted", className)}
      style={{ aspectRatio }} data-oid="0b1e46309c" data-oid-component-root="true" data-oid-style-dynamic="aspectRatio" data-oid-classname-dynamic="true"
    >
      {pending ? null : showPlaceholder ? (
        <div className="absolute inset-0 flex flex-col justify-between border border-border p-ds-md" data-oid="f27b4139a3">
          <span className="text-label uppercase text-muted-foreground" data-oid="edf124017d">
            {media.type === "video" ? "Video placeholder" : "Image placeholder"}
          </span>
          <span className="text-label uppercase text-muted-foreground" data-oid="566e63cd82" data-oid-text-editable="false" data-oid-text-source="expression:707ae47f44c4|text">{aspectRatio} — replace in Studio</span>
        </div>
      ) : (
        <div ref={layerRef} className="absolute inset-0 will-change-transform" data-oid="a50654bb7f">
        {media.type === "video" ? (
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
          style={velocityStyle}
          className={cn(
            "absolute inset-0 h-full w-full opacity-0 transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100",
            fit,
            zoomOnHover && "group-hover:scale-[1.035]",
          )} data-oid="1f3aecca54" data-oid-classname-dynamic="true" data-oid-style-dynamic="*"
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
          style={velocityStyle}
          className={cn(
            "absolute inset-0 h-full w-full opacity-0 transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100",
            fit,
            zoomOnHover && "group-hover:scale-[1.035]",
          )} data-oid="8bcbb849ec" data-oid-classname-dynamic="true" data-oid-style-dynamic="*"
        />
        )}
        </div>
      )}
    </div>
  )
}
