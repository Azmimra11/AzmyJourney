import { useRef } from "react"
import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import { Media } from "./Media"
import { PROJECT_ROW_GRID, ProjectRowCells } from "./ProjectRow"

/**
 * Full-bleed chapter height by image orientation (literal classes for Tailwind).
 * Width is always 100% of the page; the image covers the frame from its centre, never stretched.
 */
export function chapterHeight(media: MediaAsset): string {
  const [w, h] = (media.ratio || "").split("/").map(Number)
  const r = w && h ? w / h : 16 / 9
  if (r < 0.87) return "max-h-[80vh] md:max-h-none md:h-[85vh]"
  if (r <= 1.15) return "max-h-[80vh] md:max-h-none md:h-[80vh]"
  return "max-h-[80vh] md:max-h-none md:h-[72vh]"
}

/**
 * PROJECT CHAPTERS — two-phase scroll architecture.
 *
 * PHASE 1 · Browsing (Projects 01 → N)
 *   Every project is a self-contained <article> in normal document flow:
 *   [index row — solid background, full width] + [full-width image chapter].
 *   Nothing is sticky and nothing collapses, so rows keep their positions and
 *   previews stay fully visible in both scroll directions. The only motion is
 *   the existing reversible title settle + image clip reveal.
 *
 * PHASE 2 · Final transition (right before the shared Contact section)
 *   A dedicated outro stage pins under the header. Scrubbed to scroll progress,
 *   every project's image strip folds shut in one coordinated sequence until all
 *   rows sit as a compact stacked index — then Contact scrolls in as the final
 *   section. Scrolling back up re-expands the stack exactly (scrub, not a one-off event).
 */
export function ProjectStack({ projects, numbers }: { projects: Project[]; numbers?: Map<string, string> }) {
  const ref = useRef<HTMLDivElement>(null)
  const outroRef = useRef<HTMLDivElement>(null)
  const numberOf = (project: Project, index: number) => numbers?.get(project.id) ?? String(index + 1).padStart(2, "0")

  // PHASE 1 — per-project entrance only (row title settles as the row enters).
  useScrollMotion(
    ref,
    ({ root, intensity }) => {
      root.querySelectorAll<HTMLElement>("[data-chapter]").forEach((chapter) => {
        const title = chapter.querySelector<HTMLElement>("[data-stack-title]")
        const meta = chapter.querySelectorAll<HTMLElement>("[data-stack-meta]")
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: chapter, start: "top 95%", end: "top 55%", scrub: SCRUB, invalidateOnRefresh: true },
        })
        if (title) tl.fromTo(title, { scale: 1 + 0.25 * intensity }, { scale: 1 }, 0)
        if (meta.length) tl.fromTo(meta, { opacity: 0.25 }, { opacity: 1 }, 0)
      })
    },
    [projects],
  )

  // PHASE 2 — coordinated collapse, bound to the outro stage that leads into Contact.
  useScrollMotion(
    outroRef,
    ({ root, intensity }) => {
      const strips = root.querySelectorAll<HTMLElement>("[data-outro-strip]")
      const images = root.querySelectorAll<HTMLElement>("[data-outro-image]")
      const label = root.querySelector<HTMLElement>("[data-outro-label]")
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root,
          start: "top 15%",
          end: "bottom bottom",
          scrub: SCRUB,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo(strips, { height: () => window.innerHeight * (0.1 + 0.06 * intensity) }, { height: 0, stagger: 0.035 }, 0)
      tl.fromTo(images, { scale: 1.12 }, { scale: 1, stagger: 0.035 }, 0)
      if (label) tl.fromTo(label, { opacity: 0, y: 24 * intensity }, { opacity: 1, y: 0, duration: 0.3 }, ">-0.3")
    },
    [projects],
  )

  return (
    <div className="relative pt-ds-xl md:pt-ds-2xl" data-oid="891d1f1fe2" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:9feefc0fdedf">
      <div ref={ref} data-oid="c670f913d7">
        {projects.map((project, index) => (
          <article key={project.id} data-chapter aria-label={project.title} className="relative pb-ds-2xl md:pb-ds-3xl" data-oid="b6f28f6f53" data-oid-shared="true" data-oid-instance-targetable="true">
            {/* A. Index row — its own full-width, opaque container; never overlapped by media. */}
            <div className="relative z-10 bg-background px-ds-md md:px-[20px]" data-oid="9e08ffb113" data-oid-shared="true" data-oid-instance-targetable="true">
              <Link to={`/projects/${project.slug}`} data-cursor="View project" className={`group h-[44px] border-t border-foreground bg-background md:h-[48px] ${PROJECT_ROW_GRID}`} data-oid="0deb9a127f" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-classname-dynamic="true">
                <ProjectRowCells project={project} number={numberOf(project, index)} titleClassName="text-[16px] font-semibold tracking-[-0.02em]" />
              </Link>
            </div>

            {/* C. Project chapter — full-width image + caption, in normal flow below its row. */}
            <div className="relative z-0 pt-ds-sm" data-oid="37a47ccba1" data-oid-shared="true" data-oid-instance-targetable="true">
              <Link to={`/projects/${project.slug}`} data-cursor="View project" className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" data-oid="153b7d8963" data-oid-shared="true" data-oid-instance-targetable="true">
                <Media media={project.thumbnail} className={chapterHeight(project.thumbnail)} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
                <div className="grid grid-cols-[1fr_auto] items-start gap-ds-md px-ds-md pt-ds-sm md:px-[20px]" data-oid="adbd7dd9be" data-oid-shared="true" data-oid-instance-targetable="true">
                  <p className="max-w-[52ch] text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground md:translate-y-[6px] md:opacity-0 md:transition-[opacity,transform,color] md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100" data-oid="64f987935d" data-oid-shared="true" data-oid-instance-targetable="true">
                    {project.description}
                  </p>
                  <span className="text-label uppercase text-muted-foreground" data-oid="1370d98184" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">
                    {project.category} — {project.year}
                  </span>
                </div>
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* E. Final transition into Contact — the whole stack collapses together here, and only here. */}
      {projects.length > 0 ? (
        <div ref={outroRef} data-stack-outro className="relative h-[170vh]" data-oid="acd048ea22">
          <div className="sticky top-[56px] flex h-[calc(100vh-56px)] flex-col overflow-hidden bg-background md:top-[66px] md:h-[calc(100vh-66px)]" data-oid="d44fce97e7">
            <ul aria-label="Project index" className="relative z-10" data-oid="5396bdee25">
              {projects.map((project, index) => (
                <li key={project.id} className="relative bg-background" data-oid="fdc02cf61e" data-oid-shared="true" data-oid-instance-targetable="true">
                  <div className="relative z-10 bg-background px-ds-md md:px-[20px]" data-oid="bf9348a666" data-oid-shared="true" data-oid-instance-targetable="true">
                    <Link to={`/projects/${project.slug}`} data-cursor="View project" className={`group h-[44px] border-t border-foreground bg-background md:h-[48px] ${PROJECT_ROW_GRID}`} data-oid="42b806ea70" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-classname-dynamic="true">
                      <ProjectRowCells project={project} number={numberOf(project, index)} titleClassName="text-[16px] font-semibold tracking-[-0.02em]" />
                    </Link>
                  </div>
                  {/* Collapsed by default (reduced motion shows the final compact stack). */}
                  <div data-outro-strip aria-hidden="true" className="relative h-0 overflow-hidden" data-oid="ca98fcfcf1" data-oid-shared="true" data-oid-instance-targetable="true">
                    <div data-outro-image className="absolute inset-0 will-change-transform" data-oid="80f84c638a" data-oid-shared="true" data-oid-instance-targetable="true">
                      <Media media={project.thumbnail} className="h-full" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-foreground px-ds-md md:px-[20px]" data-oid="d35a7cfe0a">
              <p data-outro-label className="pt-ds-sm text-label uppercase text-muted-foreground" data-oid="178b6ec252">
                {`{ ${String(projects.length).padStart(2, "0")} projects } — Index`}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
