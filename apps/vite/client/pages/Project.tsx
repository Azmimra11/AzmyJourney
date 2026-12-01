import { useRef } from "react"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { findProject } from "../content/projects"
import { useVisibleProjects } from "../content/projectStore"
import { PageShell } from "../components/PageShell"
import { Media } from "../components/Media"
import { ProjectImage } from "../components/ProjectImage"
import { Reveal } from "../components/Reveal"
import { GalleryBlocks } from "../components/GalleryBlocks"
import { SiteFooter } from "../components/SiteFooter"
import { maskChild, riseChild, staggerParent } from "../components/motion"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"
import NotFound from "./NotFound"

function getYouTubeEmbedUrl(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    const host = url.hostname.toLowerCase().replace(/^www\./, "")
    let id: string | undefined
    if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0]
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const parts = url.pathname.split("/").filter(Boolean)
      if (url.pathname === "/watch") id = url.searchParams.get("v") ?? undefined
      else if (["embed", "shorts", "live"].includes(parts[0] ?? "")) id = parts[1]
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : undefined
  } catch {
    return undefined
  }
}

export default function Project() {
  const { slug } = useParams()
  const visibleProjects = useVisibleProjects()
  const data = findProject(visibleProjects, slug)
  const articleRef = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)

  useScrollMotion(articleRef, ({ intensity }) => {
    // Title lifts away faster than the page while the hero takes over.
    if (titleRef.current) {
      gsap.to(titleRef.current, {
        yPercent: -35 * intensity,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: titleRef.current, start: "top 15%", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      })
    }
    // Prev / next titles slide in from opposite sides, tied to scroll.
    const nav = navRef.current
    if (nav) {
      nav.querySelectorAll<HTMLElement>("[data-scroll-x]").forEach((el) => {
        const dir = Number(el.dataset.scrollX) || 1
        gsap.fromTo(
          el,
          { xPercent: 12 * dir * intensity },
          {
            xPercent: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: nav, start: "top bottom", end: "top 55%", scrub: SCRUB, invalidateOnRefresh: true },
          },
        )
      })
    }
  }, [slug, Boolean(data)])

  if (!data) return <NotFound />
  const { project, index, prev, next } = data
  const total = visibleProjects.length
  const num = (i: number) => String(i + 1).padStart(2, "0")
  const prevNum = num((index - 1 + total) % total)
  const nextNum = num((index + 1) % total)
  const roles = project.roles ?? []
  const videoEmbedUrl = getYouTubeEmbedUrl(project.videoUrl)
  const hasCredits = project.credits.length > 0 || Boolean(project.externalUrl) || Boolean(project.videoUrl)

  return (
    <PageShell>
      <article ref={articleRef} data-design-section="" data-design-id="section:project-detail" data-oid="bbcc133bfb">
        <motion.div variants={staggerParent} initial="hidden" animate="visible" className="px-ds-md pt-ds-xl md:px-[20px] md:pt-ds-2xl" data-oid="6bf318f59f">
          <motion.div variants={riseChild} className="grid grid-cols-2 items-baseline gap-ds-lg border-t border-foreground pt-ds-sm md:grid-cols-4" data-oid="30b291e6af">
            <Link to="/#projects" className="flex w-fit items-center gap-ds-xs text-[16px] font-semibold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-50" data-oid="4b5814b005">
              <ArrowLeft className="h-[16px] w-[16px]" aria-hidden="true" data-oid="e53d68a192" />
              All projects
            </Link>
            <p className="text-right text-[16px] font-semibold tracking-[-0.02em] md:text-left" data-oid="715eedb053">{project.client || project.subtitle || `{${num(index)}}`}</p>
            <p data-type-role="metadata" className="hidden text-label uppercase text-muted-foreground md:block" data-oid="208f421a07">{project.category}</p>
            <p data-type-role="metadata" className="hidden text-label uppercase text-muted-foreground md:block" data-oid="5a2af8ff89" data-oid-text-editable="false" data-oid-text-source="expression:a4a7f38dc583|text|expression:9303908935f0|text|expression:66323b7e6dc3">
              {project.year} — {num(index)} / {num(total - 1)}
            </p>
          </motion.div>
          <div ref={titleRef} className="mt-ds-2xl overflow-hidden md:mt-ds-3xl" data-oid="474b8421e2">
            <motion.div variants={maskChild} data-oid="f412feb6ef">
              <h1 data-type-role="page-heading" data-design-id={`project-page-title:${project.id}`} className="pb-[0.08em] text-[56px] font-semibold leading-[0.9] tracking-[-0.055em] md:text-[120px] xl:text-[180px]" data-oid="5e7f7719cb">{project.title}</h1>
            </motion.div>
          </div>
          <motion.div variants={riseChild} className="mt-ds-lg grid grid-cols-1 md:grid-cols-4" data-oid="18592a2b58" data-oid-text-editable="false" data-oid-text-source="expression:4fcd00e88439|element:p">
            {project.subtitle ? (
              <p className="mb-ds-sm text-label uppercase text-muted-foreground md:col-span-2 md:col-start-2" data-oid="3aa4399a4c">{project.subtitle}</p>
            ) : null}
            <p data-type-role="body" className="max-w-[40ch] text-[20px] font-medium leading-[1.25] tracking-[-0.02em] md:col-span-2 md:col-start-2 md:text-[24px]" data-oid="a975cef565">{project.description}</p>
          </motion.div>
        </motion.div>

        <motion.div variants={riseChild} initial="hidden" animate="visible" transition={{ delay: 0.35 }} className="mt-ds-xl px-ds-md md:mt-ds-2xl md:px-[20px]" data-oid="1f964bfb30">
          {project.display ? (
            // Studio → Hero photo settings (kept at the hero's own proportions).
            <ProjectImage media={project.hero} display={project.display} ratio={project.hero.ratio || "16/9"} eager />
          ) : (
            <Media media={project.hero} eager scroll="hero" />
          )}
        </motion.div>

        <section aria-label="Project information" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="2de415a3b4">
          <div className="grid grid-cols-1 gap-ds-xl border-t border-foreground pt-ds-md md:grid-cols-4 md:gap-ds-lg" data-oid="7842d895f7" data-oid-text-editable="false">
            <Reveal>
              <h2 data-type-role="section-heading" className="text-label uppercase text-muted-foreground" data-oid="c9757c3018">Details</h2>
              <dl className="mt-ds-md flex flex-col gap-ds-md" data-oid="707979d8aa" data-oid-text-editable="false" data-oid-text-source="expression:ad81f6e70441|element:div|element:div|expression:dc13c72eec3f|expression:6ae65aab9af5">
                {project.client ? (
                <div data-oid="3b95076b22">
                  <dt data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="6d118d9974">Client</dt>
                  <dd className="text-[16px] font-medium tracking-[-0.01em]" data-oid="58aaec3cb1">{project.client}</dd>
                </div>
                ) : null}
                <div data-oid="c5d47899c8">
                  <dt data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="8c63c010b4">Year</dt>
                  <dd className="text-[16px] font-medium tracking-[-0.01em]" data-oid="e58919e0db">{project.year}</dd>
                </div>
                <div data-oid="9210664604">
                  <dt data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="701650f49d">Category</dt>
                  <dd className="text-[16px] font-medium tracking-[-0.01em]" data-oid="d0a5ac8b32">{project.category}</dd>
                </div>
                {roles.length ? (
                  <div data-oid="101423412c" data-oid-text-editable="false" data-oid-text-source="element:dt|expression:8e93e47a5087">
                    <dt data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="e75692dc78">Role</dt>
                    {roles.map((r, i) => (
                      <dd key={i} className="text-[16px] font-medium tracking-[-0.01em]" data-oid="6e76c234e6" data-oid-shared="true" data-oid-instance-targetable="true">{r}</dd>
                    ))}
                  </div>
                ) : null}
                {project.services.length ? (
                <div data-oid="558d754c9d" data-oid-text-editable="false" data-oid-text-source="element:dt|expression:16437805f725">
                  <dt data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="36ca25e380">Services</dt>
                  {project.services.map((s, i) => (
                    <dd key={i} className="text-[16px] font-medium tracking-[-0.01em]" data-oid="9ab2e8a147" data-oid-shared="true" data-oid-instance-targetable="true">{s}</dd>
                  ))}
                </div>
                ) : null}
              </dl>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 data-type-role="section-heading" className="text-label uppercase text-muted-foreground" data-oid="619c7dcb33">Overview</h2>
              <p data-type-role="body" className="mt-ds-md text-[17px] leading-[1.5] tracking-[-0.01em]" data-oid="8e1de67379">{project.overview}</p>
            </Reveal>
            {project.direction ? (
            <Reveal delay={0.16}>
              <h2 data-type-role="section-heading" className="text-label uppercase text-muted-foreground" data-oid="525ececd3d">Creative direction</h2>
              <p data-type-role="body" className="mt-ds-md text-[17px] leading-[1.5] tracking-[-0.01em]" data-oid="2f90413aac">{project.direction}</p>
            </Reveal>
            ) : null}
            {hasCredits ? (
            <Reveal delay={0.24}>
              <h2 data-type-role="section-heading" className="text-label uppercase text-muted-foreground" data-oid="c4db6b1b20">Credits</h2>
              <ul className="mt-ds-md flex flex-col gap-ds-sm" data-oid="606180b149">
                {(project.credits ?? []).map((c, i) => (
                  <li key={i} data-oid="f3b74eee3d" data-oid-shared="true" data-oid-instance-targetable="true">
                    <p className="text-label uppercase text-muted-foreground" data-oid="7286b53b5a" data-oid-shared="true" data-oid-instance-targetable="true">{c.role}</p>
                    <p className="text-[16px] font-medium tracking-[-0.01em]" data-oid="b435695648" data-oid-shared="true" data-oid-instance-targetable="true">{c.name}</p>
                  </li>
                ))}
              </ul>
              {project.externalUrl ? (
                <a href={project.externalUrl} target="_blank" rel="noreferrer" className="mt-ds-lg flex w-fit items-center gap-ds-xs text-[16px] font-semibold tracking-[-0.02em] underline underline-offset-4" data-oid="d809b65c2f">
                  View live project
                  <ArrowUpRight className="h-[16px] w-[16px]" aria-hidden="true" data-oid="11a2f7c987" />
                </a>
              ) : null}
              {project.videoUrl ? (
                <a href={project.videoUrl} target="_blank" rel="noreferrer" className="mt-ds-sm flex w-fit items-center gap-ds-xs text-[16px] font-semibold tracking-[-0.02em] underline underline-offset-4" data-oid="ab7c386287">
                  Watch film
                  <ArrowUpRight className="h-[16px] w-[16px]" aria-hidden="true" data-oid="4b337db8ac" />
                </a>
              ) : null}
            </Reveal>
            ) : null}
          </div>
        </section>

        <div className="pt-ds-2xl md:pt-ds-3xl" data-oid="a1c47eb646">
          {videoEmbedUrl ? (
            <section aria-label="Project film" className="px-ds-md pb-ds-2xl md:px-[20px] md:pb-ds-3xl">
              <h2 className="mb-ds-sm text-label uppercase text-muted-foreground">Film</h2>
              <div className="aspect-video w-full overflow-hidden bg-muted">
                <iframe
                  src={videoEmbedUrl}
                  title={`${project.title} film`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </section>
          ) : null}
          <GalleryBlocks blocks={project.gallery} />
        </div>

        <nav ref={navRef} aria-label="More projects" className="mt-ds-2xl grid overflow-hidden grid-cols-1 px-ds-md md:mt-ds-3xl md:grid-cols-2 md:px-[20px]" data-oid="13747372de">
          <Link to={`/projects/${prev.slug}`} data-cursor="Previous" className="group flex flex-col gap-ds-sm border-t border-foreground py-ds-lg md:pr-ds-lg" data-oid="0bbdd2ce2a">
            <span className="flex items-center gap-ds-xs text-label uppercase text-muted-foreground" data-oid="44ef739419" data-oid-text-editable="false">
              <ArrowLeft className="h-[14px] w-[14px] transition-transform duration-300 group-hover:-translate-x-[4px]" aria-hidden="true" data-oid="634f267f53" />
              Previous project — {prevNum}
            </span>
            <span data-scroll-x="-1" className="text-[32px] font-semibold leading-[1] tracking-[-0.045em] transition-opacity duration-300 group-hover:opacity-50 md:text-[64px]" data-oid="5165d57208">{prev.title}</span>
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground" data-oid="c51d584186">{prev.client || prev.category}</span>
          </Link>
          <Link to={`/projects/${next.slug}`} data-cursor="Next" className="group flex flex-col gap-ds-sm border-t border-foreground py-ds-lg md:items-end md:border-l md:pl-ds-lg md:text-right" data-oid="d7962b04e2">
            <span className="flex items-center gap-ds-xs text-label uppercase text-muted-foreground" data-oid="f6511795c6" data-oid-text-editable="false">
              Next project — {nextNum}
              <ArrowRight className="h-[14px] w-[14px] transition-transform duration-300 group-hover:translate-x-[4px]" aria-hidden="true" data-oid="73a323b49f" />
            </span>
            <span data-scroll-x="1" className="text-[32px] font-semibold leading-[1] tracking-[-0.045em] transition-opacity duration-300 group-hover:opacity-50 md:text-[64px]" data-oid="1b3509921a">{next.title}</span>
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground" data-oid="38ce49a62a">{next.client || next.category}</span>
          </Link>
        </nav>
      </article>
      <SiteFooter />
    </PageShell>
  )
}
