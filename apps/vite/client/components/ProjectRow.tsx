import { cn } from "@vibe/ui"
import { projectCategories, type Project } from "../content/projects"

/**
 * ONE ROW SYSTEM for every project (stack + list views, header labels).
 * Desktop: Title · Category · Year · Number (1.5fr 0.75fr 0.65fr 40px).
 * Tablet: same four columns, rebalanced. Mobile: Title · Year · Number.
 * `minmax(0, …)` + truncation keeps long titles and multiple categories from
 * ever widening a column, so every row aligns regardless of content.
 */
export const PROJECT_ROW_GRID =
  "grid grid-cols-[minmax(0,1fr)_auto_32px] items-center gap-x-ds-md md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.6fr)_40px] md:gap-x-ds-lg lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.75fr)_minmax(0,0.65fr)_40px]"

export function ProjectRowCells({ project, number, titleClassName }: { project: Project; number: string; titleClassName?: string }) {
  return (
    <>
      {/* The title cell clips, so the enlarged (scaled) title can never spill into the category column. */}
      <span className="min-w-0 overflow-hidden" data-oid="a55d248bf5" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <span data-stack-title className={cn("block origin-left truncate will-change-transform", titleClassName)} data-oid="9ebd575bc5" data-oid-classname-dynamic="true" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          {project.title}
        </span>
      </span>
      <span data-stack-meta className="hidden min-w-0 truncate text-label uppercase text-muted-foreground md:block" data-oid="f2fbdabf41" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        {projectCategories(project).join(", ") || project.category}
      </span>
      <span data-stack-meta className="min-w-0 truncate text-label uppercase text-muted-foreground" data-oid="4988d850d1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        {project.year}
      </span>
      <span data-stack-meta className="text-right text-label uppercase text-foreground underline-offset-4 group-hover:underline" data-oid="0e6ab4296b" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        {number}
      </span>
    </>
  )
}
