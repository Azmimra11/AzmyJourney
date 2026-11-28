import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { layoutClass, projectCategories, type Project } from "../content/projects"
import { useVisibleProjects } from "../content/projectStore"
import { usePublicDoc } from "../content/cmsStore"
import { Media } from "./Media"
import { Reveal } from "./Reveal"
import { ProjectStack } from "./ProjectStack"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"

type View = "images" | "list"

export function ProjectIndex() {
  const [view, setView] = useState<View>("images")
  const visibleProjects = useVisibleProjects()
  const count = String(visibleProjects.length).padStart(2, "0")
  const [filter, setFilter] = useState("All")

  // Global numbering ({01}–{NN}) stays fixed regardless of the active filter.
  const numbers = useMemo(
    () => new Map(visibleProjects.map((p, i) => [p.id, String(i + 1).padStart(2, "0")])),
    [visibleProjects],
  )
  const { categories: categoryOrder } = usePublicDoc()
  // Filters follow the order set in Studio → Projects → Categories.
  const categories = useMemo(() => {
    const used = Array.from(new Set(visibleProjects.flatMap((p) => projectCategories(p))))
    const rank = (name: string) => {
      const i = categoryOrder.findIndex((c) => c.name === name)
      return i === -1 ? Number.MAX_SAFE_INTEGER : i
    }
    return used.sort((a, b) => rank(a) - rank(b))
  }, [visibleProjects, categoryOrder])
  const activeFilter = filter === "All" || categories.includes(filter) ? filter : "All"
  const shown = useMemo(
    () => (activeFilter === "All" ? visibleProjects : visibleProjects.filter((p) => projectCategories(p).includes(activeFilter))),
    [visibleProjects, activeFilter],
  )

  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-[66px] px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="ec612775bc" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-text-editable="false" data-oid-text-source="element:div|element:div|expression:d55973394ef5">
      <div className="grid grid-cols-2 items-baseline gap-ds-lg border-b border-foreground pb-ds-md md:grid-cols-4" data-oid="c774cd34f2">
        <h2 id="projects-title" className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="343febc27e">
          Projects <span className="text-muted-foreground" data-oid="f8fe99b1e4" data-oid-text-editable="false" data-oid-text-source="text|expression:ee9f38e186ba|text">({count})</span>
        </h2>
        <div className="flex items-baseline justify-end gap-ds-md md:justify-start" role="group" aria-label="Project view" data-oid="cebe5e18be">
          <button
            type="button"
            aria-pressed={view === "images"}
            onClick={() => setView("images")}
            className="text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground underline-offset-[5px] transition-colors duration-200 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline" data-oid="1b92a4a9bc"
          >
            Images
          </button>
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className="text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground underline-offset-[5px] transition-colors duration-200 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline" data-oid="054dc6413d"
          >
            List
          </button>
        </div>
        <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="91497c3af7">Category</p>
        <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="52a76f9edd">Year</p>
      </div>

      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap items-baseline gap-x-ds-md gap-y-ds-xs border-b border-border py-ds-sm" data-oid="db78862bbf" data-oid-text-editable="false" data-oid-text-source="element:button|expression:0324863ad087">
        <button
          type="button"
          aria-pressed={activeFilter === "All"}
          onClick={() => setFilter("All")}
          className="text-label uppercase text-muted-foreground underline-offset-4 transition-colors duration-200 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline" data-oid="d938d56f4f" data-oid-text-editable="false" data-oid-text-source="text|expression:ee9f38e186ba|text"
        >
          All ({count})
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={activeFilter === c}
            onClick={() => setFilter(c)}
            className="text-label uppercase text-muted-foreground underline-offset-4 transition-colors duration-200 hover:text-foreground aria-pressed:text-foreground aria-pressed:underline" data-oid="75e82376ab" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:84a516841ba7|text|expression:40e05142537c|text"
          >
            {c} ({visibleProjects.filter((p) => projectCategories(p).includes(c)).length})
          </button>
        ))}
      </div>

      {view === "images" ? <ProjectStack key={activeFilter} projects={shown} numbers={numbers} /> : <ListView key={activeFilter} projects={shown} numbers={numbers} />}
    </section>
  )
}

/** Previous flat grid presentation — kept as an alternative to the persistent stack. */
export function GridView({ projects: visibleProjects }: { projects: Project[] }) {
  return (
    <div className="grid grid-cols-1 gap-x-[20px] gap-y-ds-2xl pt-ds-xl md:grid-cols-12 md:gap-y-ds-3xl md:pt-ds-2xl" data-oid="a2452ba13b" data-oid-component-root="true">
      {visibleProjects.map((project, index) => (
        <Reveal key={project.id} className={`col-span-1 ${layoutClass(project, index)}`} delay={index % 2 === 1 ? 0.12 : 0}>
          <Link
            to={`/projects/${project.slug}`}
            data-cursor="View project"
            className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" data-oid="e27fcb46a5" data-oid-shared="true" data-oid-instance-targetable="true"
          >
            <div className="mb-ds-sm flex items-baseline justify-between gap-ds-md border-t border-foreground pt-ds-sm" data-oid="2296e9ec46" data-oid-shared="true" data-oid-instance-targetable="true">
              <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="7e77355427" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:3babdf0ec92c|element:span" data-oid-instance-targetable="true">
                {project.client}
                <span className="text-muted-foreground" data-oid="f873c74c40" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="text|expression:06d0e969d99c" data-oid-instance-targetable="true"> / {project.title}</span>
              </p>
              <p className="shrink-0 text-label uppercase text-muted-foreground" data-oid="b9d2e681d9" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:8a62d78b5474|text|expression:a4a7f38dc583" data-oid-instance-targetable="true">
                {project.category} — {project.year}
              </p>
            </div>
            <Media media={project.thumbnail} eager={index === 0} zoomOnHover scroll="reveal" speed={index % 2 === 1 ? 1.3 : 0.8} />
            <div className="grid grid-cols-[1fr_auto] items-start gap-ds-md pt-ds-sm" data-oid="54e3548564" data-oid-shared="true" data-oid-instance-targetable="true">
              <p className="max-w-[52ch] text-[15px] leading-[1.4] tracking-[-0.01em] text-muted-foreground transition-colors duration-500 group-hover:text-foreground md:translate-y-[6px] md:opacity-0 md:transition-[opacity,transform,color] md:duration-500 md:group-hover:translate-y-0 md:group-hover:opacity-100" data-oid="4e7d22a28d" data-oid-shared="true" data-oid-instance-targetable="true">
                {project.description}
              </p>
              <span className="text-label uppercase underline-offset-4 group-hover:underline" data-oid="5bba69e8ce" data-oid-shared="true" data-oid-instance-targetable="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  )
}

/**
 * LIST VIEW — full-width editorial canvas.
 * A full-bleed preview stage stays pinned under the header; the index rows scroll
 * beneath it. Hover (or tap on touch) a row to show its project; while scrolling,
 * the stage follows the row passing through the reading line, both directions.
 * All previews stay mounted and crossfade, so switching never flickers.
 */
function ListView({ projects: visibleProjects, numbers }: { projects: Project[]; numbers: Map<string, string> }) {
  const [active, setActive] = useState(0)
  const hovering = useRef(false)
  const pointerType = useRef("mouse")
  const stageRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const current = visibleProjects[Math.min(active, visibleProjects.length - 1)]

  // Scroll sync: the row crossing the reading line (just under the stage) becomes active.
  useEffect(() => {
    const onScroll = () => {
      if (hovering.current) return
      const stage = stageRef.current
      const list = listRef.current
      if (!stage || !list) return
      const stageBottom = stage.getBoundingClientRect().bottom
      const probe = stageBottom + (window.innerHeight - stageBottom) * 0.35
      const rows = Array.from(list.children) as HTMLElement[]
      let next = 0
      rows.forEach((row, i) => {
        if (row.getBoundingClientRect().top <= probe) next = i
      })
      setActive(next)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [visibleProjects])

  // Rows rise in with scroll progress and rewind when scrolling back up.
  useScrollMotion(listRef, ({ root, intensity }) => {
    root.querySelectorAll<HTMLElement>(":scope > li").forEach((row) => {
      gsap.fromTo(
        row,
        { opacity: 0, y: 40 * intensity },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top bottom", end: "top 78%", scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
    })
  }, [visibleProjects])

  if (!current) return null

  return (
    <div className="relative" data-oid="a86eee86e8" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div ref={stageRef} className="sticky top-[56px] z-20 -mx-ds-md bg-background pt-ds-sm md:top-[66px] md:-mx-[20px]" data-oid="0d59b1c63f">
        <Link
          to={`/projects/${current.slug}`}
          data-cursor="View project"
          aria-label={`View ${current.title}`}
          className="relative block h-[46vh] w-full overflow-hidden bg-muted md:h-[64vh]" data-oid="0ffaf25cb9"
        >
          {visibleProjects.map((project, index) => (
            <div
              key={project.id}
              aria-hidden={index !== active}
              data-active={index === active}
              className="absolute inset-0 scale-[1.04] opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none data-[active=true]:z-10 data-[active=true]:scale-100 data-[active=true]:opacity-100" data-oid="070547054f" data-oid-shared="true"
            >
              <Media media={project.thumbnail} className="h-full" eager={index < 2} />
            </div>
          ))}
        </Link>
        <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-ds-md border-b border-foreground px-ds-md py-ds-sm md:grid-cols-4 md:gap-ds-lg md:px-[20px]" data-oid="fb9dc5695b">
          <span className="text-label uppercase text-muted-foreground" data-oid="d087e6f001">{`{${numbers.get(current.id) ?? String(active + 1).padStart(2, "0")}}`}</span>
          <span className="truncate text-[16px] font-semibold tracking-[-0.02em]" data-oid="3c7e207ba5">{current.title}</span>
          <span className="hidden text-label uppercase text-muted-foreground md:block" data-oid="c691ae19dc">{current.category}</span>
          <span className="text-label uppercase text-muted-foreground" data-oid="2cea24baeb">{current.year}</span>
        </div>
      </div>

      <ul
        ref={listRef}
        onPointerLeave={() => {
          hovering.current = false
        }}
        data-oid="feecaa3ee3"
      >
        {visibleProjects.map((project, index) => (
          <li key={project.id} data-oid="7741686c44" data-oid-shared="true">
            <Link
              to={`/projects/${project.slug}`}
              data-cursor="Open"
              aria-current={index === active ? "true" : undefined}
              onPointerDown={(e) => {
                pointerType.current = e.pointerType
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return
                hovering.current = true
                setActive(index)
              }}
              onClick={(e) => {
                // Touch: first tap previews the project, a second tap opens it.
                if (pointerType.current !== "mouse" && index !== active) {
                  e.preventDefault()
                  setActive(index)
                }
              }}
              className="group grid grid-cols-2 items-baseline gap-ds-lg border-b border-border py-ds-md text-muted-foreground transition-colors duration-300 hover:border-foreground hover:text-foreground aria-[current=true]:border-foreground aria-[current=true]:text-foreground md:grid-cols-4 md:py-ds-lg" data-oid="c03495ef74" data-oid-shared="true"
            >
              <span className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="de454a9e17" data-oid-shared="true">{project.client || `{${numbers.get(project.id) ?? ""}}`}</span>
              <span className="text-right text-[22px] font-medium tracking-[-0.03em] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[8px] md:text-left md:text-[32px]" data-oid="a92b3123dc" data-oid-shared="true">
                {project.title}
              </span>
              <span className="hidden text-label uppercase text-muted-foreground md:block" data-oid="ea98087a24" data-oid-shared="true">{project.category}</span>
              <span className="hidden text-label uppercase text-muted-foreground md:block" data-oid="4cb788798f" data-oid-shared="true">{project.year}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Lets the last rows reach the reading line so every project can be previewed by scrolling. */}
      <div aria-hidden="true" className="h-[24vh]" data-oid="4da931ac38" />
    </div>
  )
}
