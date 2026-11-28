import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"

/**
 * Full-bleed chapter height by image orientation (literal classes for Tailwind).
 * Width is always 100vw; the image covers the frame from its centre, never stretched.
 */
export function chapterHeight(media: MediaAsset): string {
  const [w, h] = (media.ratio || "").split("/").map(Number)
  const r = w && h ? w / h : 16 / 9
  if (r < 0.87) return "max-h-[80vh] md:max-h-none md:h-[85vh]"
  if (r <= 1.15) return "max-h-[80vh] md:max-h-none md:h-[80vh]"
  return "max-h-[80vh] md:max-h-none md:h-[72vh]"
}
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import { Media } from "./Media"

/**
 * PERSISTENT STACK — each project is a layer:
 *   [sticky index row] + [project body]
 * Rows are siblings in one container, so once a row docks under the header it
 * stays there while later projects scroll underneath and dock beneath it —
 * previously visited projects remain as a stack of compact rows.
 *
 * Scrubbed (reversible) timelines per project:
 *   - row: title collapses from an enlarged state into the compact row while it
 *     travels to its dock; metadata fades in.
 *   - body: image opens with a clip-path reveal on entry, then folds back
 *     (scale + fade) as it slides under the stack.
 * Sticky positioning is plain CSS, so the stack also works with reduced motion.
 */
const ROW_DESKTOP = 48
const ROW_MOBILE = 44

function useMaxStack() {
  const compute = () => {
    if (typeof window === "undefined") return 8
    const mobile = window.innerWidth < 768
    const row = mobile ? ROW_MOBILE : ROW_DESKTOP
    return Math.max(2, Math.floor((window.innerHeight * (mobile ? 0.26 : 0.38)) / row))
  }
  const [max, setMax] = useState(compute)
  useEffect(() => {
    const onResize = () => setMax(compute())
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [])
  return max
}

export function ProjectStack({ projects, numbers }: { projects: Project[]; numbers?: Map<string, string> }) {
  const ref = useRef<HTMLDivElement>(null)
  const maxStack = useMaxStack()

  useScrollMotion(
    ref,
    ({ root, intensity }) => {
      const layers = root.querySelectorAll<HTMLElement>("[data-stack-layer]")
      layers.forEach((layer) => {
        const anchor = layer.querySelector<HTMLElement>("[data-stack-anchor]")
        const row = layer.querySelector<HTMLElement>("[data-stack-row]")
        const title = layer.querySelector<HTMLElement>("[data-stack-title]")
        const meta = layer.querySelectorAll<HTMLElement>("[data-stack-meta]")
        const body = layer.querySelector<HTMLElement>("[data-stack-body]")
        const fold = layer.querySelector<HTMLElement>("[data-stack-fold]")
        if (!anchor || !row || !body) return

        const dockTop = () => parseFloat(getComputedStyle(row).top) || 0
        const stackBottom = () => dockTop() + row.offsetHeight

        // Row: enlarged title + dimmed metadata → compact row, exactly as it docks.
        const rowTl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: anchor,
            start: "top 92%",
            end: () => `top ${dockTop()}px`,
            scrub: SCRUB,
            invalidateOnRefresh: true,
          },
        })
        if (title) rowTl.fromTo(title, { scale: 1 + 0.55 * intensity, transformOrigin: "left center" }, { scale: 1 }, 0)
        if (meta.length) rowTl.fromTo(meta, { opacity: 0.25 }, { opacity: 1 }, 0)

        // Body: folds into the stack while sliding under the docked rows.
        if (fold) {
          gsap.fromTo(
            fold,
            { scale: 1, opacity: 1, transformOrigin: "center top" },
            {
              scale: 1 - 0.07 * intensity,
              opacity: 0.2,
              ease: "power1.in",
              scrollTrigger: {
                trigger: body,
                start: () => `top ${stackBottom()}px`,
                end: () => `bottom ${stackBottom()}px`,
                scrub: SCRUB,
                invalidateOnRefresh: true,
              },
            },
          )
        }
      })
    },
    [projects, maxStack],
  )

  return (
    <div
      ref={ref}
      className="relative pt-ds-xl [--stack-row:44px] [--stack-top:56px] md:pt-ds-2xl md:[--stack-row:48px] md:[--stack-top:66px]" data-oid="5ed9e7680c" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true"
    >
      {projects.map((project, index) => {
        const slot = Math.min(index, maxStack - 1)
        return (
          <div key={project.id} data-stack-layer className="contents" data-oid="543faecb04" data-oid-shared="true" data-oid-instance-targetable="true">
            <div data-stack-anchor aria-hidden="true" className="h-0" data-oid="bd696b3e54" data-oid-shared="true" data-oid-instance-targetable="true" />
            <Link
              to={`/projects/${project.slug}`}
              data-stack-row
              data-cursor="View project"
              className="group sticky grid h-[44px] grid-cols-[1fr_auto] items-center gap-ds-md border-t border-foreground bg-background md:h-[48px] md:grid-cols-4 md:gap-ds-lg"
              style={{ top: `calc(var(--stack-top) + ${slot} * var(--stack-row))`, zIndex: 10 + Math.min(index, 30) }} data-oid="5f0295fa56" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="top,zIndex"
            >
              <p data-stack-title className="truncate text-[16px] font-semibold tracking-[-0.02em] will-change-transform md:col-span-2" data-oid="84f8299cbe" data-oid-shared="true" data-oid-instance-targetable="true">
                {project.client ? (
                  <>
                    {project.client}
                    <span className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground" data-oid="ae55493cfb" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:06d0e969d99c"> / {project.title}</span>
                  </>
                ) : (
                  project.title
                )}
              </p>
              <p data-stack-meta className="hidden text-label uppercase text-muted-foreground md:block" data-oid="afdd1f313a" data-oid-shared="true" data-oid-instance-targetable="true">{project.category}</p>
              <p data-stack-meta className="flex items-baseline justify-end gap-ds-md text-label uppercase text-muted-foreground md:justify-between" data-oid="56f15cbfe0" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="hidden md:inline" data-oid="3feebd4caf" data-oid-shared="true" data-oid-instance-targetable="true">{project.year}</span>
                <span className="text-foreground underline-offset-4 group-hover:underline" data-oid="96e7749c78" data-oid-shared="true" data-oid-instance-targetable="true">{numbers?.get(project.id) ?? String(index + 1).padStart(2, "0")}</span>
              </p>
            </Link>

            <div data-stack-body className="relative z-0 -mx-ds-md pb-ds-2xl pt-ds-sm md:-mx-[20px] md:pb-ds-3xl" data-oid="444a85e45b" data-oid-shared="true" data-oid-instance-targetable="true">
              <div data-stack-fold className="w-full will-change-transform" data-oid="6cbb518528" data-oid-shared="true" data-oid-instance-targetable="true">
                <Link
                  to={`/projects/${project.slug}`}
                  data-cursor="View project"
                  className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" data-oid="d9e07fbf35" data-oid-shared="true" data-oid-instance-targetable="true"
                >
                  <Media media={project.thumbnail} className={chapterHeight(project.thumbnail)} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
                  <div className="grid grid-cols-[1fr_auto] items-start gap-ds-md px-ds-md pt-ds-sm md:px-[20px]" data-oid="ed396edcda" data-oid-shared="true" data-oid-instance-targetable="true">
                    <p className="max-w-[52ch] text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground md:translate-y-[6px] md:opacity-0 md:transition-[opacity,transform,color] md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100" data-oid="2727863774" data-oid-shared="true" data-oid-instance-targetable="true">
                      {project.description}
                    </p>
                    <span className="text-label uppercase text-muted-foreground" data-oid="1a57fe5ed2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">{project.category} — {project.year}</span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
