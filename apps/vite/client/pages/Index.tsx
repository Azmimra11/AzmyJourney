import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Hero } from "../components/Hero";
import { PageShell } from "../components/PageShell";
import { ProjectIndex } from "../components/ProjectIndex";
import { ContactSection } from "../components/ContactSection";
import { SiteFooter } from "../components/SiteFooter";
import { scrollToId } from "../components/scroll";

export default function Index() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => scrollToId(hash.slice(1)), 120);
    return () => window.clearTimeout(t);
  }, [hash]);

  return (
    <PageShell>
      <div className="pt-ds-xl md:pt-ds-2xl" data-oid="57cbc2cdd9">
        <Hero />
      </div>
      <ProjectIndex />
      <ContactSection __mercuryInstanceIndex={1} />
      <SiteFooter __mercuryInstanceIndex={3} />
    </PageShell>);

}