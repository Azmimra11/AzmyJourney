import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import { Media } from "./Media"
import { ProjectImage } from "./ProjectImage"
import { STATIC_FULLSCREEN_FRAME } from "../content/imageDisplay"
import { PROJECT_ROW_GRID, ProjectRowCells } from "./ProjectRow"

/**
 * Full-bleed image height by orientation (literal classes for Tailwind).
 * The image covers its frame from the centre — never stretched.
 */
export function chapterHeight(media: MediaAsset): string {
  const [w, h] = (media.ratio || "").split("/").map(Number)
  const r = w && h ? w / h : 16 / 9
  if (r < 0.87) return "max-h-[80vh] md:max-h-none md:h-[85vh]"
  if (r <= 1.15) return "max-h-[80vh] md:max-h-none md:h-[80vh]"
  return "max-h-[80vh] md:max-h-none md:h-[72vh]"
}

/**
 * PERSISTENT INDEX STACK
 *
 *   [sticky index row] + [full-width preview] per project, all siblings in one
 *   container. As you scroll, each row docks under the header directly beneath
 *   the previous one, so the visited projects build up into a stacked index while
 *   the next preview scrolls up underneath it. Scrolling up undocks them in reverse.
 *
 *  - Rows: full-width, solid background, fixed height, one shared 4-column grid.
 *    They sit above every preview in z-order, so a title can never be covered.
 *  - Every docked row has its own slot. If the viewport can't hold all rows,
 *    projects are grouped: a group's rows leave together before the next group
 *    docks, so rows never share a slot or overlap.
 *  - Previews: full-width, normal flow, clip-path reveal on entry.
 *    They simply pass under the docked rows — no collapse, no compression.
 */
const ROW_DESKTOP = 48
const ROW_MOBILE = 44

function useMaxStack() {
  const compute = () => {
    if (typeof window === "undefined") return 12
    const mobile = window.innerWidth < 768
    const row = mobile ? ROW_MOBILE : ROW_DESKTOP
    return Math.max(2, Math.floor((window.innerHeight * (mobile ? 0.4 : 0.5)) / row))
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

  // Row title settles from a slightly enlarged state as it travels to its dock (scrubbed, reversible).
  useScrollMotion(
    ref,
    ({ root, intensity }) => {
      root.querySelectorAll<HTMLElement>("[data-stack-row]").forEach((row) => {
        const anchor = row.previousElementSibling as HTMLElement | null
        const title = row.querySelector<HTMLElement>("[data-stack-title]")
        const meta = row.querySelectorAll<HTMLElement>("[data-stack-meta]")
        if (!anchor) return
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: anchor,
            start: "top 92%",
            end: () => `top ${parseFloat(getComputedStyle(row).top) || 0}px`,
            scrub: SCRUB,
            invalidateOnRefresh: true,
          },
        })
        if (title) tl.fromTo(title, { scale: 1 + 0.25 * intensity }, { scale: 1 }, 0)
        if (meta.length) tl.fromTo(meta, { opacity: 0.25 }, { opacity: 1 }, 0)
      })
    },
    [projects, maxStack],
  )

  return (
    <div ref={ref} className="relative pt-ds-xl [--stack-row:44px] [--stack-top:56px] md:pt-ds-2xl md:[--stack-row:48px] md:[--stack-top:66px]" data-oid="08fb2ca873" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {groups.map((group, g) => (
        <div key={`${g}-${group[0]?.id}`} data-stack-group className="relative" data-oid="8d0745e0e3" data-oid-shared="true" data-oid-instance-targetable="true">
          {group.map((project, slot) => {
            const index = g * maxStack + slot
            const number = numbers?.get(project.id) ?? String(index + 1).padStart(2, "0")
            return (
              <div key={project.id} className="contents" data-oid="06fabbe334" data-oid-shared="true" data-oid-instance-targetable="true">
                <div data-stack-anchor aria-hidden="true" className="h-0" data-oid="adbd7dd9be" data-oid-shared="true" data-oid-instance-targetable="true" />
                {/* Index row — full-width opaque sticky bar; docks into its own slot. */}
                <div
                  data-stack-row
                  className="sticky bg-background px-ds-md md:px-[20px]"
                  style={{ top: `calc(var(--stack-top) + ${slot} * var(--stack-row))`, zIndex: 20 + slot }} data-oid="f310988c94" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="top,zIndex"
                >
                  <Link to={`/projects/${project.slug}`} data-cursor="View project" className={`group h-[44px] border-t border-foreground bg-background md:h-[48px] ${PROJECT_ROW_GRID}`} data-oid="f0e9f72e49" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-classname-dynamic="true">
                    <ProjectRowCells project={project} number={number} titleClassName="text-[16px] font-semibold tracking-[-0.02em]" />
                  </Link>
                </div>

                {/* Preview — full width, normal flow, passes beneath the docked rows. */}
                <div className="relative z-0 pb-ds-2xl pt-ds-sm md:pb-ds-3xl" data-oid="70f424a1a4" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Link to={`/projects/${project.slug}`} data-cursor="View project" className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" data-oid="fc1b3f2002" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:bee6e663340e|element:div">
                    {project.display ? (
                      // Studio → Image display & motion: per-project static fullscreen or subtle motion.
                      <ProjectImage
                        media={project.thumbnail}
                        display={project.display}
                        className={project.display.mode === "static" ? STATIC_FULLSCREEN_FRAME : chapterHeight(project.thumbnail)}
                        eager={index === 0}
                      />
                    ) : (
                      <Media media={project.thumbnail} className={chapterHeight(project.thumbnail)} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
                    )}
                    <div className="grid grid-cols-[1fr_auto] items-start gap-ds-md px-ds-md pt-ds-sm md:px-[20px]" data-oid="7cedd7d55a" data-oid-shared="true" data-oid-instance-targetable="true">
                      <p data-type-role="caption" className="max-w-[52ch] text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground md:translate-y-[6px] md:opacity-0 md:transition-[opacity,transform,color] md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100" data-oid="1d56bc69a1" data-oid-shared="true" data-oid-instance-targetable="true">
                        {project.description}
                      </p>
                      <span data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="1aac0a909c" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">
                        {project.category} — {project.year}
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
