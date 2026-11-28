import { useEffect, useState, type CSSProperties } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { usePublicDoc } from "../content/cmsStore";
import type { NavItem } from "../content/cmsTypes";
import { scrollToId } from "./scroll";

const NAV_LINK =
  "w-fit text-[15px] font-semibold tracking-[-0.02em] underline-offset-[5px] decoration-1 transition-opacity duration-200 hover:opacity-50 aria-[current=page]:underline md:text-[16px]";

const hashOf = (to: string) => (to.startsWith("/#") ? to.slice(2) : to.startsWith("#") ? to.slice(1) : null);

export function SiteHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { settings, navigation } = usePublicDoc();
  const items = navigation.filter((n) => n.visible && n.label.trim());
  const hashIds = items.map((n) => hashOf(n.to)).filter((h): h is string => Boolean(h));
  const hashKey = hashIds.join("|");
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string | null>(null);

  useEffect(() => {
    const ids = hashKey ? hashKey.split("|") : [];
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const hit = ids.find((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < window.innerHeight * 0.5 && r.bottom > 80;
      });
      setActiveHash(hit ?? null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname, hashKey]);

  const goHash = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    // Scroll in place when the section exists on this page (e.g. the shared Contact section).
    if (document.getElementById(id)) scrollToId(id);else
    navigate(`/#${id}`);
  };

  const renderItem = (item: NavItem) => {
    const label = item.shortLabel ?
    <>
        <span className="hidden sm:inline" data-oid="776c40c47d">{item.label}</span>
        <span className="sm:hidden" data-oid="f3fb75a1b9">{item.shortLabel}</span>
      </> :

    item.label;

    if (/^(https?:|mailto:|tel:)/i.test(item.to)) {
      return (
        <a key={item.id} href={item.to} target={item.to.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={NAV_LINK} data-oid="df5bcc218d" data-oid-component-root="true" data-oid-classname-dynamic="true">
          {label}
        </a>);

    }
    const hash = hashOf(item.to);
    if (hash) {
      const active = pathname === "/" && activeHash === hash || hash === "projects" && pathname.startsWith("/projects");
      return (
        <a key={item.id} href={`#${hash}`} onClick={(e) => goHash(e, hash)} aria-current={active ? "page" : undefined} className={NAV_LINK} data-oid="34128cdec9" data-oid-component-root="true" data-oid-classname-dynamic="true">
          {label}
        </a>);

    }
    const sectionId = item.to === "/contact" ? "contact" : null;
    return (
      <Link
        key={item.id}
        to={item.to}
        onClick={(e) => {
          // Contact lives in one shared section on every page — scroll to it instead of reloading a page.
          if (sectionId && document.getElementById(sectionId)) goHash(e, sectionId);
        }}
        aria-current={pathname === item.to ? "page" : undefined}
        className={NAV_LINK} data-oid="cc16745765" data-oid-component-root="true" data-oid-classname-dynamic="true">
        {label}
      </Link>);

  };

  const n = Math.max(items.length, 1);
  const middle = items.slice(0, -1);
  const last = items[items.length - 1];
  const available = settings.availability.available;

  return (
    <header
      data-scrolled={scrolled}
      data-design-id="section:nav"
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-background transition-[border-color,background-color] duration-500 data-[scrolled=true]:border-foreground data-[scrolled=true]:bg-background/90 data-[scrolled=true]:backdrop-blur-md" data-oid="3b4463436a" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">

      <nav
        aria-label="Primary"
        style={{ "--nav-n": n, "--nav-cols": n + 1 } as CSSProperties}
        className="grid grid-cols-[1fr_repeat(var(--nav-n),auto)] items-baseline gap-ds-md px-ds-md py-ds-md md:grid-cols-[repeat(var(--nav-cols),minmax(0,1fr))] md:gap-ds-lg md:px-[20px] md:py-[22px]" data-oid="b5b977b9c5" data-oid-text-editable="false" data-oid-style-dynamic="--nav-n,--nav-cols">

        <Link to="/" className="text-[15px] font-semibold tracking-[-0.02em] md:text-[16px]" data-oid="3ec972f57a">
          {settings.logoText}
        </Link>
        {middle.map((item) => renderItem(item))}
        <div className="flex items-baseline justify-between gap-ds-md" data-oid="0529345bcb" data-oid-text-editable="false" data-oid-text-source="expression:bdb5038106e9|expression:4b551a2bc25f">
          {last ? renderItem(last) : <span data-oid="99624c5953" />}
          {settings.availability.label ?
          <p className="hidden items-center gap-ds-sm text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground lg:flex" data-oid="7848021e25" data-oid-text-editable="false" data-oid-text-source="element:span|expression:6e93f70ff90b">
              <span className="relative flex h-[8px] w-[8px]" aria-hidden="true" data-oid="7bbf18c38a" data-oid-text-editable="false" data-oid-text-source="expression:3840a5b849de|element:span">
                {available ? <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" data-oid="0bea6f9224" /> : null}
                <span data-available={available} className="relative h-[8px] w-[8px] rounded-full bg-muted-foreground data-[available=true]:bg-success" data-oid="fa4aec53c2" />
              </span>
              {settings.availability.label}
            </p> :
          null}
        </div>
      </nav>
    </header>);

}
