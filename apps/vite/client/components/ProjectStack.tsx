import { useRef } from "react"
import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import { Media } from "./Media"
import { PROJECT_ROW_GRID, ProjectRowCells } from "./ProjectRow"

/** Full-bleed image height by orientation (kept for any full-width media slot). */
export function chapterHeight(media: MediaAsset): string {
  const [w, h] = (media.ratio || "").split("/").map(Number)
  const r = w && h ? w / h : 16 / 9
  if (r < 0.87) return "max-h-[80vh] md:max-h-none md:h-[85vh]"
  if (r <= 1.15) return "max-h-[80vh] md:max-h-none md:h-[80vh]"
  return "max-h-[80vh] md:max-h-none md:h-[72vh]"
}

/** Vertical offset between stacked thumbnails, so earlier previews peek out above later ones. */
const PEEK = 10

/**
 * PROJECTS — two independent layers.
 *
 * LAYER A · Project index
 *   One contiguous list of rows in normal document flow (title · category · year · number).
 *   Solid backgrounds, never sticky, never transformed, never collapsed.
 *
 * LAYER B · Thumbnail previews
 *   Full-width preview panels, one per project, in the same order. Only these
 *   are sticky and animated: each panel pins under the header and the next one
 *   slides over it while the previous settles back (scale + dim). At the end of
 *   the stack — the hand-off into Contact — the pinned previews fold away together.
 *   Everything is scrubbed to scroll, so it reverses exactly when scrolling up.
 *   The preview layer sits below the index (z-order) and never affects its layout.
 */
export function ProjectStack({ projects, numbers }: { projects: Project[]; numbers?: Map<string, string> }) {
  const stackRef = useRef<HTMLDivElement>(null)
  const numberOf = (project: Project, index: number) => numbers?.get(project.id) ?? String(index + 1).padStart(2, "0")

  useScrollMotion(
    stackRef,
    ({ root, intensity }) => {
      const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-thumb-panel]"))
      const inners = panels.map((p) => p.querySelector<HTMLElement>("[data-thumb-inner]"))

      // Each preview settles back as the next one slides over it.
      panels.forEach((panel, i) => {
        const inner = inners[i]
        const next = panels[i + 1]
        if (!inner || !next) return
        gsap.fromTo(
          inner,
          { scale: 1, opacity: 1 },
          {
            scale: 1 - 0.05 * intensity,
            opacity: 0.55,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
              scrub: SCRUB,
              invalidateOnRefresh: true,
            },
          },
        )
      })

      // Hand-off into Contact: the whole pinned preview stack folds away together.
      // (Animates the panel wrappers, so it never fights the per-step settle on the inner previews.)
      if (panels.length) {
        gsap.fromTo(
          panels,
          { scale: 1, yPercent: 0, opacity: 1, transformOrigin: "center top" },
          {
            scale: 1 - 0.06 * intensity,
            yPercent: -6 * intensity,
            opacity: 0,
            ease: "power2.in",
            stagger: { each: 0.02, from: "end" },
            scrollTrigger: {
              trigger: root,
              start: "bottom bottom",
              end: "bottom 35%",
              scrub: SCRUB,
              invalidateOnRefresh: true,
            },
          },
        )
      }
    },
    [projects],
  )

  return (
    <div className="relative pt-ds-xl md:pt-ds-2xl" data-oid="6a4b7d35dd" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {/* LAYER A — project index */}
      <ol aria-label="Project index" className="relative z-20 bg-background px-ds-md md:px-[20px]" data-oid="dbaf924e11" data-oid-text-editable="false" data-oid-text-source="expression:dcc1485b6bac|element:li">
        {projects.map((project, index) => (
          <li key={project.id} className="relative bg-background" data-oid="a1ccdba2d2" data-oid-shared="true" data-oid-instance-targetable="true">
            <Link
              to={`/projects/${project.slug}`}
              data-cursor="View project"
              className={`group h-[44px] border-t border-foreground bg-background transition-colors duration-300 md:h-[48px] ${PROJECT_ROW_GRID}`} data-oid="cbcf0b30bb" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-classname-dynamic="true"
            >
              <ProjectRowCells project={project} number={numberOf(project, index)} titleClassName="text-[16px] font-semibold tracking-[-0.02em] transition-opacity duration-300 group-hover:opacity-60" />
            </Link>
          </li>
        ))}
        <li aria-hidden="true" className="border-t border-foreground" data-oid="910a912892" />
      </ol>

      {/* LAYER B — thumbnail previews (the only stacking / sticky / animated elements) */}
      <div ref={stackRef} className="relative z-0 mt-ds-xl md:mt-ds-2xl [--stack-top:56px] md:[--stack-top:66px]" data-oid="2be6b02584" data-oid-text-editable="false" data-oid-text-source="expression:48c0bed7ab8d|element:div">
        {projects.map((project, index) => (
          <div
            key={project.id}
            data-thumb-panel
            className="sticky h-[calc(100vh-var(--stack-top)-120px)] min-h-[320px] pb-ds-md"
            style={{ top: `calc(var(--stack-top) + ${Math.min(index, 11) * PEEK}px)`, zIndex: index + 1 }} data-oid="00e5a64b2f" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="top,zIndex"
          >
            <Link
              to={`/projects/${project.slug}`}
              data-cursor="View project"
              data-thumb-inner
              aria-label={`View ${project.title}`}
              className="group flex h-full origin-top flex-col bg-background will-change-transform" data-oid="8e0f6af154" data-oid-shared="true" data-oid-instance-targetable="true"
            >
              <div className="relative min-h-0 flex-1 overflow-hidden" data-oid="992efc5aab" data-oid-shared="true" data-oid-instance-targetable="true">
                <Media media={project.thumbnail} className="h-full" eager={index === 0} zoomOnHover />
              </div>
              <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-ds-md bg-background px-ds-md pt-ds-sm md:px-[20px]" data-oid="21107d298a" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="text-label uppercase text-foreground" data-oid="3b7a2b9b30" data-oid-shared="true" data-oid-instance-targetable="true">{`{${numberOf(project, index)}}`}</span>
                <span className="truncate text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground" data-oid="4be815d945" data-oid-shared="true" data-oid-instance-targetable="true">
                  {project.description}
                </span>
                <span className="text-label uppercase text-muted-foreground" data-oid="07fd1c840b" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">
                  {project.category} — {project.year}
                </span>
              </div>
            </Link>
          </div>
        ))}
        {/* Holds the completed stack in view briefly before the Contact hand-off. */}
        <div aria-hidden="true" className="h-[40vh]" data-oid="75f0450ef9" />
      </div>
    </div>
  )
}
