import { useEffect, useRef, useState, type CSSProperties } from "react"
import { cn } from "@vibe/ui"
import type { MediaAsset } from "../content/projects"
import { resolveDisplay, type ImageDisplay } from "../content/imageDisplay"
import { resolveSrc } from "../lib/media"
import { isLibraryPending, useMediaVersion } from "../lib/mediaLibrary"
import { gsap, useScrollMotion } from "../lib/scrollMotion"

type Props = {
  media: MediaAsset
  display: Partial<ImageDisplay> | undefined
  /** Frame size classes (height). The frame always spans the full available width. */
  className?: string
  eager?: boolean
  /** Studio preview: loop the motion on a timer instead of tying it to page scroll. */
  demo?: boolean
  /** Keep the frame at this aspect ratio (e.g. a gallery image's own "3/2"; "auto" measures the file). */
  ratio?: string
}

/**
 * Renders one project image with its own Studio display settings.
 *  - Static: no transforms at all.
 *  - Subtle motion: scrubbed zoom-out + parallax + vertical drift. For cover/custom
 *    fits the layer is over-scaled by exactly the travel distance, so edges never
 *    show and nothing overflows; motion always stays inside the clipped frame.
 *  - Fit: contain (whole image), cover (fill), custom (focal point + scale).
 */
export function ProjectImage({ media, display, className, eager = false, demo = false, ratio }: Props) {
  useMediaVersion()
  const [measured, setMeasured] = useState<string | null>(null)
  const frameRatio = ratio ? (ratio === "auto" ? (measured ?? "16/9") : ratio) : undefined
  const d = resolveDisplay(display)
  const frameRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const src = resolveSrc(media.src)
  const pending = !src && isLibraryPending(media.src)

  const lastSrc = useRef(src)
  if (lastSrc.current !== src) {
    lastSrc.current = src
    setLoaded(false)
    setFailed(false)
  }

  const m = d.motion
  const k = m.intensity
  const travelPct = d.mode === "motion" ? m.scroll * k : 0
  const zoom = d.mode === "motion" ? (m.zoom / 100) * k : 0
  const drift = d.mode === "motion" ? m.vertical * k : 0
  // Over-scan only where the image fills the frame (contain already has breathing room):
  // the layer is enlarged by exactly the maximum travel, so edges can never show.
  const overscanFor = (frameHeight: number) =>
    d.fit === "contain" ? 1 : 1 + 2 * (travelPct / 100 + drift / Math.max(frameHeight, 1))

  const motionKey = `${d.mode}|${d.fit}|${travelPct}|${zoom}|${drift}|${m.duration}|${m.easing}|${demo}`

  // Scroll-linked motion on the public site (skipped for reduced motion by useScrollMotion).
  useScrollMotion(
    frameRef,
    ({ root, intensity }) => {
      const layer = layerRef.current
      if (!layer || demo || d.mode !== "motion") return
      const overscan = overscanFor(root.offsetHeight)
      gsap.fromTo(
        layer,
        { scale: overscan + zoom * intensity, yPercent: -travelPct * intensity, y: drift * intensity },
        {
          scale: overscan,
          yPercent: travelPct * intensity,
          y: -drift * intensity,
          ease: m.easing,
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: m.duration, invalidateOnRefresh: true },
        },
      )
    },
    [motionKey, src],
    // Per-image Studio settings own this motion — global Design System motion never scales it.
    { global: false },
  )

  // Studio preview loop — same values, played back and forth on a timer.
  useEffect(() => {
    const layer = layerRef.current
    if (!layer || !demo) return
    if (d.mode !== "motion") {
      gsap.set(layer, { clearProps: "transform" })
      return
    }
    const overscan = overscanFor(frameRef.current?.offsetHeight ?? 400)
    const tween = gsap.fromTo(
      layer,
      { scale: overscan + zoom, yPercent: -travelPct, y: drift },
      { scale: overscan, yPercent: travelPct, y: -drift, ease: m.easing, duration: 1.6 + m.duration * 2, repeat: -1, yoyo: true },
    )
    return () => {
      tween.kill()
      gsap.set(layer, { clearProps: "transform" })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motionKey, src])

  const mediaStyle: CSSProperties = {
    objectFit: d.fit === "contain" ? "contain" : "cover",
    objectPosition: `${d.focusX}% ${d.focusY}%`,
    transform: d.fit === "custom" && d.scale !== 1 ? `scale(${d.scale})` : undefined,
    transformOrigin: `${d.focusX}% ${d.focusY}%`,
  }
  const mediaClass = "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] data-[loaded=true]:opacity-100"

  return (
    <div
      ref={frameRef}
      data-design-image=""
      data-fit={d.fit}
      style={frameRatio ? { aspectRatio: frameRatio } : undefined}
      className={cn("relative w-full overflow-hidden bg-muted data-[fit=contain]:bg-background", className)} data-oid="88e763b243" data-oid-component-root="true" data-oid-classname-dynamic="true" data-oid-style-dynamic="*"
    >
      {pending ? null : !src || failed ? (
        <div className="absolute inset-0 flex flex-col justify-between border border-border p-ds-md" data-oid="3d58c20bd7">
          <span className="text-label uppercase text-muted-foreground" data-oid="b9b2583b89">{media.type === "video" ? "Video placeholder" : "Image placeholder"}</span>
          <span className="text-label uppercase text-muted-foreground" data-oid="72c2d1f357">Replace in Studio</span>
        </div>
      ) : (
        <div ref={layerRef} className="absolute inset-0 will-change-transform" style={d.mode === "static" ? { transform: "none" } : undefined} data-oid="e546b36c49" data-oid-style-dynamic="*">
          {media.type === "video" ? (
            <video
              src={src}
              poster={media.poster ? resolveSrc(media.poster) : undefined}
              muted
              loop
              playsInline
              autoPlay
              preload={eager ? "auto" : "metadata"}
              aria-label={media.alt}
              data-loaded={loaded}
              onLoadedData={(e) => {
                const v = e.currentTarget
                if (ratio === "auto" && v.videoWidth) setMeasured(`${v.videoWidth}/${v.videoHeight}`)
                setLoaded(true)
              }}
              onError={() => setFailed(true)}
              className={mediaClass}
              style={mediaStyle} data-oid="cf0908de2c" data-oid-style-dynamic="*" data-oid-classname-dynamic="true"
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
                if (ratio === "auto" && img.naturalWidth) setMeasured(`${img.naturalWidth}/${img.naturalHeight}`)
                setLoaded(true)
              }}
              onError={() => setFailed(true)}
              className={mediaClass}
              style={mediaStyle} data-oid="710e2620f2" data-oid-style-dynamic="*" data-oid-classname-dynamic="true"
            />
          )}
        </div>
      )}
    </div>
  )
}
