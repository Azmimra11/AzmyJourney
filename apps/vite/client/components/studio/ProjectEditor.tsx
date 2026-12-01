import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, Plus, Trash2 } from "lucide-react"
import { LAYOUT_LABELS, type Project, type ProjectLayout } from "../../content/projects"
import { projectActions, slugify, uniqueSlug } from "../../content/projectStore"
import { GalleryEditor } from "./GalleryEditor"
import { MediaField, SelectField, StudioSection, TextField } from "./StudioFields"
import { CategoryPicker } from "./StudioKit"
import { ImageDisplayEditor } from "./ImageDisplayEditor"
import { GalleryDisplaySettings } from "./GalleryDisplaySettings"

const LAYOUT_OPTIONS = (Object.keys(LAYOUT_LABELS) as ProjectLayout[]).map((value) => ({ value, label: LAYOUT_LABELS[value] }))

export function ProjectEditor({ project }: { project: Project }) {
  const set = (patch: Partial<Project>) => projectActions.update(project.id, patch)
  const [slugDraft, setSlugDraft] = useState(project.slug)
  const [servicesDraft, setServicesDraft] = useState(project.services.join("\n"))
  const [rolesDraft, setRolesDraft] = useState((project.roles ?? []).join("\n"))

  useEffect(() => {
    setSlugDraft(project.slug)
  }, [project.slug])

  const commitSlug = () => {
    const next = uniqueSlug(slugDraft || project.title, project.id)
    setSlugDraft(next)
    if (next !== project.slug) set({ slug: next })
  }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="2ba3390988" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-wrap items-end justify-between gap-ds-md" data-oid="74b571fb78">
        <div data-oid="560e62ef40">
          <p className="text-label uppercase text-muted-foreground" data-oid="f14a8879ca">{project.hidden ? "Hidden — not shown on the site" : "Visible once changes are published"}</p>
          <h2 className="mt-ds-xs text-[40px] font-semibold leading-[0.95] tracking-[-0.045em] md:text-[56px]" data-oid="e16545e6a8">{project.title || "Untitled"}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-ds-sm" data-oid="582bc9024b" data-oid-text-editable="false" data-oid-text-source="element:label|expression:0c2a38d6a978">
          <label className="ds-button ds-button-secondary cursor-pointer" data-oid="b83de5177f">
            <input type="checkbox" checked={!project.hidden} onChange={(e) => set({ hidden: !e.target.checked })} data-oid="1306212bce" />
            Show on site
          </label>
          {!project.hidden ? (
            <Link to={`/projects/${project.slug}`} className="ds-button ds-button-primary" data-oid="093109bc54">
              View on site
              <ArrowUpRight className="h-[14px] w-[14px]" aria-hidden="true" data-oid="ced9cebdc9" />
            </Link>
          ) : null}
        </div>
      </div>

      <StudioSection title="Title & metadata">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="8f33975790">
          <TextField
            label="Title"
            value={project.title}
            onChange={(title) => {
              // Keep untouched default slugs in sync with the title.
              const auto = project.slug.startsWith("untitled-project")
              set(auto ? { title, slug: uniqueSlug(slugify(title) || "untitled-project", project.id) } : { title })
            }}
          />
          <div className="ds-field" data-oid="f975faf3e6">
            <label htmlFor={`slug-${project.id}`} className="ds-field-label" data-oid="ec40ab3508">URL slug</label>
            <input
              id={`slug-${project.id}`}
              type="text"
              value={slugDraft}
              onChange={(e) => setSlugDraft(e.target.value)}
              onBlur={commitSlug}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitSlug()
              }}
              className="ds-input" data-oid="547228f2a7"
            />
            <p className="text-caption text-muted-foreground" data-oid="d05d6c6d9a" data-oid-text-editable="false" data-oid-text-source="text|expression:f36d9c69c7ae">/projects/{slugDraft || "…"}</p>
          </div>
          <TextField label="Client" value={project.client} onChange={(client) => set({ client })} />
          <TextField label="Year" value={project.year} onChange={(year) => set({ year })} />
          <TextField label="Subtitle" value={project.subtitle ?? ""} onChange={(subtitle) => set({ subtitle: subtitle || undefined })} />
          <TextField label="Category (as displayed)" value={project.category} onChange={(category) => set({ category })} />
          <CategoryPicker selected={project.categories ?? []} onChange={(categories) => set({ categories })} />
          <TextField
            label="Roles (one per line)"
            multiline
            rows={3}
            value={rolesDraft}
            onChange={(value) => {
              setRolesDraft(value)
              set({ roles: value.split("\n").map((r) => r.trim()).filter(Boolean) })
            }}
          />
          <SelectField label="Homepage layout" value={project.layout} options={LAYOUT_OPTIONS} onChange={(layout) => set({ layout })} />
        </div>
      </StudioSection>

      <StudioSection title="Text">
        <TextField label="Short description" hint="Shown on hover in the grid and under the project title." value={project.description} onChange={(description) => set({ description })} multiline rows={2} />
        <TextField label="Overview" value={project.overview} onChange={(overview) => set({ overview })} multiline />
        <TextField label="Creative direction" value={project.direction} onChange={(direction) => set({ direction })} multiline />
      </StudioSection>

      <StudioSection title="Services & credits">
        <TextField
          label="Services (one per line)"
          multiline
          rows={4}
          value={servicesDraft}
          onChange={(value) => {
            setServicesDraft(value)
            set({ services: value.split("\n").map((s) => s.trim()).filter(Boolean) })
          }}
        />
        <div className="flex flex-col gap-ds-sm" data-oid="8dc61805c9">
          <p className="ds-field-label" data-oid="661567ab41">Credits</p>
          <ul className="flex flex-col gap-ds-sm" data-oid="16f3555b41">
            {project.credits.map((credit, index) => (
              <li key={index} className="grid grid-cols-[1fr_1fr_auto] items-center gap-ds-sm" data-oid="b4a7d7b56b" data-oid-shared="true">
                <input
                  type="text"
                  aria-label="Role"
                  placeholder="Role"
                  value={credit.role}
                  onChange={(e) => set({ credits: project.credits.map((c, i) => (i === index ? { ...c, role: e.target.value } : c)) })}
                  className="ds-input" data-oid="88ecd06199" data-oid-shared="true"
                />
                <input
                  type="text"
                  aria-label="Name"
                  placeholder="Name"
                  value={credit.name}
                  onChange={(e) => set({ credits: project.credits.map((c, i) => (i === index ? { ...c, name: e.target.value } : c)) })}
                  className="ds-input" data-oid="952e0bc414" data-oid-shared="true"
                />
                <button type="button" aria-label="Remove credit" onClick={() => set({ credits: project.credits.filter((_, i) => i !== index) })} className="ds-button ds-button-secondary px-ds-sm" data-oid="ea0d6fd7ff" data-oid-shared="true">
                  <Trash2 className="h-[14px] w-[14px]" aria-hidden="true" data-oid="2d91ee54d8" data-oid-shared="true" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => set({ credits: [...project.credits, { role: "", name: "" }] })} className="ds-button ds-button-secondary w-fit" data-oid="9e55151588">
            <Plus className="h-[14px] w-[14px]" aria-hidden="true" data-oid="6cf854c2f8" />
            Add credit
          </button>
        </div>
      </StudioSection>

      <StudioSection title="Links">
        <div className="grid grid-cols-1 gap-ds-md md:grid-cols-2" data-oid="a45aecdf75">
          <TextField label="Live project URL" placeholder="https://…" value={project.externalUrl ?? ""} onChange={(v) => set({ externalUrl: v || undefined })} />
          <TextField label="Film / video URL" placeholder="https://youtube.com/watch?v=…" hint="YouTube links show a video player on the project page." value={project.videoUrl ?? ""} onChange={(v) => set({ videoUrl: v || undefined })} />
        </div>
      </StudioSection>

      <StudioSection
        title="Cover media"
        aside={<p className="text-caption text-muted-foreground" data-oid="fa91dcc39f" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">Thumbnail appears on the homepage grid and list hover. Hero opens the project page.</p>}
      >
        <MediaField key={`${project.id}-thumb`} label="Thumbnail" media={project.thumbnail} onChange={(thumbnail) => set({ thumbnail })} />
        <MediaField key={`${project.id}-hero`} label="Hero" media={project.hero} onChange={(hero) => set({ hero })} />
      </StudioSection>

      <ImageDisplayEditor
        title="Hero photo settings"
        description="The project's cover image: the thumbnail on the Projects page and the hero at the top of the project page. Independent from gallery images."
        idKey={`${project.id}-hero`}
        media={project.thumbnail}
        display={project.display}
        onChange={(display) => set({ display })}
      />

      <GalleryDisplaySettings projectId={project.id} blocks={project.gallery} onChange={(gallery) => set({ gallery })} />

      <StudioSection
        title="Gallery"
        aside={<p className="text-caption text-muted-foreground" data-oid="d448939883" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">Blocks render top to bottom on the project page with the existing reveal animations.</p>}
      >
        <GalleryEditor projectId={project.id} blocks={project.gallery} onChange={(gallery) => set({ gallery })} />
      </StudioSection>
    </div>
  )
}
