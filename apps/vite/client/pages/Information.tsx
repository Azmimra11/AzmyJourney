import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { information, site } from "../content/site"
import { PageShell } from "../components/PageShell"
import { Media } from "../components/Media"
import { Reveal } from "../components/Reveal"
import { SiteFooter } from "../components/SiteFooter"
import { riseChild, staggerParent } from "../components/motion"

export default function Information() {
  return (
    <PageShell>
      <motion.section variants={staggerParent} initial="hidden" animate="visible" aria-labelledby="info-title" className="px-ds-md pt-ds-xl md:px-[20px] md:pt-ds-2xl" data-oid="33e2adc310">
        <motion.div variants={riseChild} className="grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-sm md:grid-cols-4" data-oid="138823a587">
          <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="b06c685c96">Information</p>
          <p className="text-right text-[16px] font-semibold tracking-[-0.02em] text-muted-foreground md:text-left" data-oid="325fafd3b2">{site.role}</p>
        </motion.div>
        <motion.div variants={riseChild} className="mt-ds-2xl grid grid-cols-1 md:mt-ds-3xl md:grid-cols-4" data-oid="0927eb5d24">
          <h1 id="info-title" className="text-[36px] font-semibold leading-[1] tracking-[-0.045em] md:col-span-3 md:col-start-2 md:text-[64px] xl:text-[84px]" data-oid="c31e098e7d">
            {information.statement}
          </h1>
        </motion.div>
      </motion.section>

      <section aria-label="About" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="4e0a928210">
        <div className="grid grid-cols-1 gap-ds-xl md:grid-cols-4 md:gap-[20px]" data-oid="289bfb8d13">
          <Reveal className="md:col-span-1">
            <Media media={site.portrait} eager />
            <p className="mt-ds-sm text-label uppercase text-muted-foreground" data-oid="fe80eae885" data-oid-text-editable="false" data-oid-text-source="expression:2c461439f18e|text|expression:fa22e1ef51a2">{site.name} — {site.location}</p>
          </Reveal>
          <div className="grid grid-cols-1 gap-ds-xl md:col-span-3 md:grid-cols-3 md:gap-ds-lg" data-oid="3828a0dc44">
            <Reveal>
              <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="f6aabe2df8">Background</h2>
              <p className="mt-ds-md text-[17px] leading-[1.5] tracking-[-0.01em]" data-oid="8694f1749d">{information.background}</p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="ab9cf435d8">Philosophy</h2>
              <p className="mt-ds-md text-[17px] leading-[1.5] tracking-[-0.01em]" data-oid="efbb0ee448">{information.philosophy}</p>
            </Reveal>
            <Reveal delay={0.16}>
              <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="93449c2352">Expertise</h2>
              <ul className="mt-ds-md" data-oid="035722b346">
                {information.expertise.map((item, index) => (
                  <li key={index} className="text-[17px] font-medium leading-[1.45] tracking-[-0.01em]" data-oid="b56a5a08d9" data-oid-shared="true" data-oid-instance-targetable="true">{item}</li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="experience-title" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="d5e51c6a50">
        <div className="grid grid-cols-1 gap-ds-md border-t border-foreground pt-ds-sm md:grid-cols-4 md:gap-ds-lg" data-oid="6f85182df2">
          <h2 id="experience-title" className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="96340c0076">Selected experience</h2>
          <ul className="md:col-span-3" data-oid="3bdc197c8e">
            {information.experience.map((item, index) => (
              <li key={index} className="grid grid-cols-[1fr_auto] gap-ds-md border-b border-border py-ds-md md:grid-cols-3 md:gap-ds-lg" data-oid="686ceb083c" data-oid-shared="true" data-oid-instance-targetable="true">
                <span className="text-label uppercase text-muted-foreground md:pt-[8px]" data-oid="16aa4407ca" data-oid-shared="true" data-oid-instance-targetable="true">{item.years}</span>
                <span className="col-span-2 text-[22px] font-medium tracking-[-0.03em] md:col-span-1 md:text-[28px]" data-oid="9a84d123b2" data-oid-shared="true" data-oid-instance-targetable="true">{item.role}</span>
                <span className="text-[16px] font-medium tracking-[-0.01em] text-muted-foreground md:pt-[8px]" data-oid="bfb0581d4d" data-oid-shared="true" data-oid-instance-targetable="true">{item.place}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Clients, tools and recognition" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="f5d7df4d25">
        <div className="grid grid-cols-1 gap-ds-xl md:grid-cols-4 md:gap-ds-lg" data-oid="c897a7bebd">
          <Reveal>
            <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="61739cc6a8">Selected clients</h2>
            <ul className="mt-ds-md" data-oid="d719813f7c">
              {information.clients.map((c, index) => (
                <li key={index} className="text-[17px] font-medium leading-[1.45] tracking-[-0.01em]" data-oid="e2d67f7833" data-oid-shared="true" data-oid-instance-targetable="true">{c}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="32e4b1d9fb">Software & tools</h2>
            <ul className="mt-ds-md" data-oid="1df3c7bef1">
              {information.tools.map((t, index) => (
                <li key={index} className="text-[17px] font-medium leading-[1.45] tracking-[-0.01em]" data-oid="2b3611699d" data-oid-shared="true" data-oid-instance-targetable="true">{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.16}>
            <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="e543fe421f">Recognition</h2>
            <ul className="mt-ds-md flex flex-col gap-ds-sm" data-oid="4435fed04c">
              {information.recognition.map((r, index) => (
                <li key={index} data-oid="46cc3ac7d1" data-oid-shared="true" data-oid-instance-targetable="true">
                  <p className="text-label uppercase text-muted-foreground" data-oid="5f60cab331" data-oid-shared="true" data-oid-instance-targetable="true">{r.year}</p>
                  <p className="text-[17px] font-medium leading-[1.35] tracking-[-0.01em]" data-oid="f318d60cd0" data-oid-shared="true" data-oid-instance-targetable="true">{r.title}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.24}>
            <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="14707df4ee">Resume</h2>
            <a href={site.resumeUrl} target="_blank" rel="noreferrer" data-cursor="Open" className="ds-button ds-button-primary mt-ds-md gap-ds-sm" data-oid="28f6a394fa">
              Download CV
              <ArrowUpRight className="h-[14px] w-[14px]" aria-hidden="true" data-oid="1629017fba" />
            </a>
            <a href={`mailto:${site.email}`} className="mt-ds-md block w-fit text-[16px] font-semibold tracking-[-0.02em] underline underline-offset-4" data-oid="ac2834fd02">
              {site.email}
            </a>
          </Reveal>
        </div>
      </section>
      <SiteFooter />
    </PageShell>
  )
}
