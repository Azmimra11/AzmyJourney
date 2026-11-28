import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import { Media } from "./Media"
import { PROJECT_ROW_GRID, ProjectRowCells } from "./ProjectRow"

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

/**
 * PERSISTENT STACK — each project is a layer: [sticky index row] + [full-width body].
 *
 * Layout architecture (why rows never misalign or overlap):
 *  - Projects are rendered in GROUPS of `maxStack`. Rows are sticky inside their
 *    group, so within a group every docked row gets its own slot and stays as a
 *    compact stack while later projects scroll underneath.
 *  - When a group ends, its docked rows scroll away together and the next group
 *    starts docking from slot 0 — no two rows ever share a slot, so a row can't
 *    be hidden under another row or under a preview.
 *  - Rows are a fixed height and use the shared four-column row grid; bodies sit
 *    below rows in z-order and never affect row positions.
 *
 * Scrubbed (reversible) timelines per project:
 *   - row: title settles from a slightly enlarged state while it travels to its dock.
 *   - body: image opens with a clip-path reveal, then folds back under the stack.
 * Sticky positioning is plain CSS, so the stack also works with reduced motion.
 */
const ROW_DESKTOP = 48
const ROW_MOBILE = 44

function useMaxStack() {
  const compute = () => {
    if (typeof window === "undefined") return 6
    const mobile = window.innerWidth < 768
    const row = mobile ? ROW_MOBILE : ROW_DESKTOP
    return Math.max(2, Math.floor((window.innerHeight * (mobile ? 0.2 : 0.25)) / row))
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
  const groups = useMemo(() => {
    const out: Project[][] = []
    for (let i = 0; i < projects.length; i += maxStack) out.push(projects.slice(i, i + maxStack))
    return out
  }, [projects, maxStack])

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
        if (title) rowTl.fromTo(title, { scale: 1 + 0.25 * intensity }, { scale: 1 }, 0)
        if (meta.length) rowTl.fromTo(meta, { opacity: 0.25 }, { opacity: 1 }, 0)

        // Body: folds into the stack while sliding under the docked rows.
        if (fold) {
          gsap.fromTo(
            fold,
            { scale: 1, opacity: 1, transformOrigin: "center top" },
            {
              scale: 1 - 0.05 * intensity,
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
    <div ref={ref} className="relative pt-ds-xl [--stack-row:44px] [--stack-top:56px] md:pt-ds-2xl md:[--stack-row:48px] md:[--stack-top:66px]" data-oid="c901d009a2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {groups.map((group, g) => (
        <div key={`${g}-${group[0]?.id}`} data-stack-group className="relative" data-oid="10a5563f73" data-oid-shared="true" data-oid-instance-targetable="true">
          {group.map((project, slot) => {
            const index = g * maxStack + slot
            const number = numbers?.get(project.id) ?? String(index + 1).padStart(2, "0")
            return (
              <div key={project.id} data-stack-layer className="contents" data-oid="992efc5aab" data-oid-shared="true" data-oid-instance-targetable="true">
                <div data-stack-anchor aria-hidden="true" className="h-0" data-oid="56a59cdc4a" data-oid-shared="true" data-oid-instance-targetable="true" />
                <Link
                  to={`/projects/${project.slug}`}
                  data-stack-row
                  data-cursor="View project"
                  className={`group sticky h-[44px] border-t border-foreground bg-background md:h-[48px] ${PROJECT_ROW_GRID}`}
                  style={{ top: `calc(var(--stack-top) + ${slot} * var(--stack-row))`, zIndex: 10 + slot }} data-oid="3408fb4780" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="top,zIndex" data-oid-classname-dynamic="true"
                >
                  <ProjectRowCells project={project} number={number} titleClassName="text-[16px] font-semibold tracking-[-0.02em]" />
                </Link>

                <div data-stack-body className="relative z-0 -mx-ds-md pb-ds-2xl pt-ds-sm md:-mx-[20px] md:pb-ds-3xl" data-oid="b95450619e" data-oid-shared="true" data-oid-instance-targetable="true">
                  <div data-stack-fold className="w-full will-change-transform" data-oid="5b43bb7b7e" data-oid-shared="true" data-oid-instance-targetable="true">
                    <Link
                      to={`/projects/${project.slug}`}
                      data-cursor="View project"
                      className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" data-oid="26c5360d52" data-oid-shared="true" data-oid-instance-targetable="true"
                    >
                      <Media media={project.thumbnail} className={chapterHeight(project.thumbnail)} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
                      <div className="grid grid-cols-[1fr_auto] items-start gap-ds-md px-ds-md pt-ds-sm md:px-[20px]" data-oid="9dd197150b" data-oid-shared="true" data-oid-instance-targetable="true">
                        <p className="max-w-[52ch] text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground md:translate-y-[6px] md:opacity-0 md:transition-[opacity,transform,color] md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100" data-oid="b50d0155c5" data-oid-shared="true" data-oid-instance-targetable="true">
                          {project.description}
                        </p>
                        <span className="text-label uppercase text-muted-foreground" data-oid="1ef61e753a" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">
                          {project.category} — {project.year}
                        </span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
