import { Link } from "react-router-dom"
import type { MediaAsset, Project } from "../content/projects"
import { Media } from "./Media"

/** Numeric width / height of a media ratio string ("7/5" → 1.4). */
function ratioOf(media: MediaAsset) {
  const [w, h] = (media.ratio || "").split("/").map(Number)
  return w && h ? w / h : 16 / 9
}

/**
 * Landscape previews run the full page width at their own proportions.
 * Portrait / square previews keep their proportions too, sized by height
 * (max ≈ 88vh) and centred, so they never become taller than the screen.
 */
function previewWidth(media: MediaAsset) {
  const r = ratioOf(media)
  return r > 1.15 ? "100%" : `min(100%, calc(88vh * ${r.toFixed(4)}))`
}

/**
 * PROJECTS — visual-first sequence (no index list).
 * Each project is its own full-width preview in original order, with a subtle
 * caption (title · category · year) underneath. Motion comes from the existing
 * scrubbed clip-path reveal + parallax in <Media scroll="reveal">, so previews open
 * as they scroll in and reverse naturally when scrolling back up. No sticky
 * stacking of content, no collapse, nothing transformed outside each preview.
 */
export function ProjectStack({ projects }: { projects: Project[]; numbers?: Map<string, string> }) {
  return (
    <div className="flex flex-col gap-ds-2xl pt-ds-lg md:gap-ds-3xl md:pt-ds-xl" data-oid="c01c62c66d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {projects.map((project, index) => (
        <article key={project.id} aria-label={project.title} data-oid="812ba02b3d" data-oid-shared="true" data-oid-instance-targetable="true">
          <Link
            to={`/projects/${project.slug}`}
            data-cursor="View project"
            className="group mx-auto block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            style={{ width: previewWidth(project.thumbnail) }} data-oid="d8a2195f6f" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width"
          >
            <Media media={project.thumbnail} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
            <div className="flex flex-wrap items-baseline justify-between gap-x-ds-md gap-y-ds-xs px-ds-md pt-ds-sm md:px-[20px]" data-oid="05c17e7e53" data-oid-shared="true" data-oid-instance-targetable="true">
              <h3 className="text-[16px] font-semibold tracking-[-0.02em] underline-offset-4 group-hover:underline" data-oid="8fff66e531" data-oid-shared="true" data-oid-instance-targetable="true">{project.title}</h3>
              <p className="text-label uppercase text-muted-foreground" data-oid="1e2436e0a2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583">
                {project.category} — {project.year}
              </p>
            </div>
          </Link>
        </article>
      ))}
    </div>
  )
}
