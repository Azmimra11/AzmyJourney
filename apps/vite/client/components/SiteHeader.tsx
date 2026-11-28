import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { site } from "../content/site"
import { scrollToId } from "./scroll"

export function SiteHeader() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [inProjects, setInProjects] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      const el = document.getElementById("projects")
      if (el) {
        const r = el.getBoundingClientRect()
        setInProjects(r.top < window.innerHeight * 0.5 && r.bottom > 80)
      } else {
        setInProjects(false)
      }
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [pathname])

  const goProjects = (e: React.MouseEvent) => {
    e.preventDefault()
    if (pathname === "/") scrollToId("projects")
    else navigate("/#projects")
  }

  const projectsActive = (pathname === "/" && inProjects) || pathname.startsWith("/projects")

  return (
    <header
      data-scrolled={scrolled}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-background transition-[border-color,background-color] duration-500 data-[scrolled=true]:border-foreground data-[scrolled=true]:bg-background/90 data-[scrolled=true]:backdrop-blur-md" data-oid="2192bc1d26" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true"
    >
      <nav aria-label="Primary" className="grid grid-cols-[1fr_auto_auto_auto] items-baseline gap-ds-md px-ds-md py-ds-md md:grid-cols-4 md:gap-ds-lg md:px-[20px] md:py-[22px]" data-oid="92f4754d27">
        <Link to="/" className="text-[15px] font-semibold tracking-[-0.02em] md:text-[16px]" data-oid="d9e9009e2a">
          {site.name}
        </Link>
        <a
          href="#projects"
          onClick={goProjects}
          aria-current={projectsActive ? "page" : undefined}
          className="w-fit text-[15px] font-semibold tracking-[-0.02em] underline-offset-[5px] decoration-1 transition-opacity duration-200 hover:opacity-50 aria-[current=page]:underline md:text-[16px]" data-oid="72305b0cac"
        >
          Projects
        </a>
        <Link
          to="/information"
          aria-current={pathname === "/information" ? "page" : undefined}
          className="w-fit text-[15px] font-semibold tracking-[-0.02em] underline-offset-[5px] decoration-1 transition-opacity duration-200 hover:opacity-50 aria-[current=page]:underline md:text-[16px]" data-oid="8186dc6a33"
        >
          <span className="hidden sm:inline" data-oid="0f5b68808b">Information</span>
          <span className="sm:hidden" data-oid="63a41c8389">Info</span>
        </Link>
        <div className="flex items-baseline justify-between gap-ds-md" data-oid="13e5b466f1">
          <Link
            to="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className="w-fit text-[15px] font-semibold tracking-[-0.02em] underline-offset-[5px] decoration-1 transition-opacity duration-200 hover:opacity-50 aria-[current=page]:underline md:text-[16px]" data-oid="4130348a6c"
          >
            Contact
          </Link>
          <p className="hidden items-center gap-ds-sm text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground lg:flex" data-oid="9bc9e5aee4" data-oid-text-editable="false" data-oid-text-source="element:span|expression:113c645d40db">
            <span className="relative flex h-[8px] w-[8px]" aria-hidden="true" data-oid="fc301be9b2">
              <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" data-oid="6fb345a71a" />
              <span className="relative h-[8px] w-[8px] rounded-full bg-success" data-oid="0e951334f8" />
            </span>
            {site.availability.label}
          </p>
        </div>
      </nav>
    </header>
  )
}
