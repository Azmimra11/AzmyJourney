import { useRef } from "react";
import { motion } from "framer-motion";
import { gsap, useScrollMotion } from "../lib/scrollMotion";
import { usePublicDoc } from "../content/cmsStore";
import { headlineCss } from "../content/headline";
import { maskChild, riseChild, staggerParent } from "./motion";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const { profile, settings } = usePublicDoc();
  const available = settings.availability.available;
  // Main Headline — its own field; never shared with the Information heading.
  const headline = profile.mainHeadline;
  const headlineStyle = profile.mainHeadlineStyle;

  // Scroll-away: the info grid lifts and dims, the name drifts slower (parallax). Fully reversible.
  useScrollMotion(sectionRef, ({ root, intensity }) => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true }
    });
    tl.to(infoRef.current, { y: -90 * intensity, opacity: 0.15 }, 0);
    tl.to(nameRef.current, { yPercent: 28 * intensity, xPercent: -2 * intensity }, 0);
  });

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" data-design-section="" data-design-id="section:hero" className="px-ds-md md:px-[20px]" data-oid="49191c5b28" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <motion.div
        ref={infoRef}
        variants={staggerParent}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-x-ds-lg gap-y-ds-xl border-t border-foreground pt-ds-md md:grid-cols-4 md:pt-ds-lg" data-oid="1a25e7fd25">
        
        <motion.div variants={riseChild} className="col-span-2 md:col-span-1" data-oid="e6f47344a2">
          <p data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="4a40fdc1eb">{settings.heroLabel}</p>
        </motion.div>
        <motion.div variants={riseChild} className="col-span-2" data-oid="daaf36a134">
          <p data-type-role="body" data-design-id="hero-intro" className="max-w-[34ch] text-[22px] font-medium leading-[1.2] tracking-[-0.025em] md:text-[28px]" data-oid="4ee0ebdac0">{profile.shortIntro}</p>
        </motion.div>
        <motion.div variants={riseChild} className="col-span-2 flex flex-col gap-ds-lg md:col-span-1" data-oid="5ec67b3125">
          <div data-oid="1de44b3b57">
            <h2 data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="6d152a432c">Disciplines</h2>
            <ul className="mt-ds-sm text-[16px] font-medium leading-[1.35] tracking-[-0.01em]" data-oid="34fef0b6ca">
              {profile.disciplines.map((d, index) =>
              <li key={index} data-oid="95c3ee98b6" data-oid-shared="true" data-oid-instance-targetable="true">{d}</li>
              )}
            </ul>
          </div>
        </motion.div>
        <motion.div variants={riseChild} className="md:col-start-1" data-oid="c91cd9612c">
          <h2 data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="8646a13462">Based in</h2>
          <p className="mt-ds-sm text-[16px] font-medium tracking-[-0.01em]" data-oid="ee02342fe4">{profile.location}</p>
        </motion.div>
        <motion.div variants={riseChild} data-oid="8b4ae92629" data-oid-text-editable="false" data-oid-text-source="element:h2|element:p|expression:99ebc4f4b4f8">
          <h2 data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="78bbdbf8c7">Status</h2>
          <p className="mt-ds-sm flex items-center gap-ds-sm text-[16px] font-medium tracking-[-0.01em]" data-oid="05f14f209f" data-oid-text-editable="false" data-oid-text-source="element:span|expression:6e93f70ff90b">
            <span data-available={available} className="h-[8px] w-[8px] rounded-full bg-muted-foreground data-[available=true]:bg-success" aria-hidden="true" data-oid="d14ca3d7a6" />
            {settings.availability.label}
          </p>
          {settings.availability.description ? <p className="mt-ds-xs text-[16px] font-medium tracking-[-0.01em] text-muted-foreground" data-oid="2e7270b6d0">{settings.availability.description}</p> : null}
        </motion.div>
      </motion.div>

      <motion.div
        ref={nameRef}
        variants={staggerParent}
        initial="hidden"
        animate="visible"
        className="mt-ds-2xl overflow-hidden md:mt-ds-3xl" data-oid="439a1ee64e">
        
        {headlineStyle.visible ?
        <motion.div variants={maskChild} data-oid="7cc64c15e3">
          <h1
            id="hero-title"
            data-type-role="display"
            data-design-id="hero-name"
            className="pb-[0.06em] font-semibold leading-[0.82] tracking-[-0.06em]" data-oid="259dd539bb" style={headlineCss(headlineStyle, { fontSize: 230, align: "center" })} data-oid-style-dynamic="*">{headline}</h1>
        </motion.div> :
        <h1 id="hero-title" className="sr-only" data-oid="50d71c0a74">{headline}</h1>
        }
      </motion.div>
    </section>);

}