import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { usePublicDoc } from "../content/cmsStore";
import { experienceDate, splitHeadline, yearRange, yearSpan } from "../content/cmsInsights";
import { PageShell } from "../components/PageShell";
import { Media } from "../components/Media";
import { Reveal } from "../components/Reveal";
import { SiteFooter } from "../components/SiteFooter";
import { ContactList, ExperienceList, IntroWords, SkillsList, type ContactItem } from "../components/InfoMotion";
import { maskChild, riseChild, staggerParent } from "../components/motion";
import { gsap, useScrollMotion } from "../lib/scrollMotion";

export default function Information() {
  const nameRef = useRef<HTMLDivElement>(null);
  const { profile, contact, education, experience, skills, skillGroups } = usePublicDoc();
  const [firstLine, secondLine] = splitHeadline(profile.headline);
  const portrait = profile.introImage.src ? profile.introImage : profile.photo;
  const span = yearSpan(experience);
  const experienceItems = experience.map((e) => ({ position: e.position, organization: e.organization, date: experienceDate(e), description: e.description }));
  const skillItems = skills.map((s) => ({ name: s.name, description: s.description, group: skillGroups.find((g) => g.id === s.groupId)?.name ?? "" }));
  const contactItems: ContactItem[] = [
  ...(contact.email ? [{ label: "Email", value: contact.email, href: `mailto:${contact.email}` }] : []),
  ...contact.socials.filter((s) => s.visible && s.url.trim()).map((s) => ({ label: s.platform, value: s.handle || s.platform, href: s.url, external: true })),
  ...(contact.phone ? [{ label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` }] : [])];


  // Name lines drift apart as the introduction scrolls away (reverses on the way back).
  useScrollMotion(nameRef, ({ root, intensity }) => {
    root.querySelectorAll<HTMLElement>("[data-scroll-x]").forEach((line) => {
      const dir = Number(line.dataset.scrollX);
      gsap.fromTo(
        line,
        { xPercent: 0 },
        {
          xPercent: dir * 6 * intensity,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 20%", end: "bottom top", scrub: true, invalidateOnRefresh: true }
        }
      );
    });
  });

  return (
    <PageShell>
      <div className="overflow-x-clip" data-oid="7355265d97">
        {/* SECTION A — INTRODUCTION */}
        <motion.section variants={staggerParent} initial="hidden" animate="visible" aria-labelledby="info-title" className="px-ds-md pt-ds-xl md:px-[20px] md:pt-ds-2xl" data-oid="fb54909115">
          <motion.div variants={riseChild} className="grid grid-cols-2 items-baseline gap-ds-lg border-t border-foreground pt-ds-sm md:grid-cols-4" data-oid="311b4f7d21">
            <Link to="/#projects" className="flex w-fit items-center gap-ds-xs text-[16px] font-semibold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-50" data-oid="3d2e832688">
              <ArrowLeft className="h-[16px] w-[16px]" aria-hidden="true" data-oid="8585d8190c" />
              Projects
            </Link>
            <p className="text-right text-[16px] font-semibold tracking-[-0.02em] md:text-left" data-oid="71bed9eaca">{profile.title}</p>
            <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="73c6f72b5c">{profile.location}</p>
            <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="b02855349f">{profile.age ? `{ ${profile.age} }` : ""}</p>
          </motion.div>

          <div ref={nameRef} className="mt-ds-2xl md:mt-ds-3xl" data-oid="8adb70832a">
            <h1 id="info-title" className="sr-only" data-oid="54d4cc0381">{profile.headline}</h1>
            <div aria-hidden="true" className="overflow-hidden" data-oid="d86ff5f079">
              <motion.div variants={maskChild} data-oid="17eb2cab3c">
                <p data-scroll-x="-1" className="pb-[0.06em] text-[64px] font-semibold leading-[0.9] tracking-[-0.055em] md:text-[120px] xl:text-[180px]" data-oid="84018121f4">{firstLine}</p>
              </motion.div>
            </div>
            <div aria-hidden="true" className="overflow-hidden md:pl-[25%]" data-oid="46a92621cc">
              <motion.div variants={maskChild} data-oid="aee956ba6b">
                <p data-scroll-x="1" className="pb-[0.08em] text-[64px] font-semibold leading-[0.9] tracking-[-0.055em] md:text-[120px] xl:text-[180px]" data-oid="fcaa9d3697">{secondLine}</p>
              </motion.div>
            </div>
          </div>

          <motion.div variants={riseChild} className="mt-ds-lg grid grid-cols-2 gap-ds-lg md:hidden" data-oid="98e43714fd">
            <p className="text-label uppercase text-muted-foreground" data-oid="35b294489b">{profile.location}</p>
            <p className="text-right text-label uppercase text-muted-foreground" data-oid="f5d8ba60d7">{profile.age ? `{ ${profile.age} }` : ""}</p>
          </motion.div>
        </motion.section>

        <section aria-label="Introduction" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="c897a7bebd">
          <div className="grid grid-cols-1 gap-ds-xl md:grid-cols-4 md:gap-[20px]" data-oid="c7ffb8111e">
            <Reveal className="md:col-span-1">
              <h2 className="border-t border-foreground pt-ds-sm text-label uppercase text-muted-foreground" data-oid="ad0a75076d">{"{ Introduction }"}</h2>
            </Reveal>
            <div className="md:col-span-2" data-oid="c3f10825ff" data-oid-text-editable="false">
              <IntroWords text={profile.introduction} />
              {profile.biography ? <p className="mt-ds-lg max-w-[60ch] whitespace-pre-line text-[17px] leading-[1.5] tracking-[-0.01em]" data-oid="4786e0d1c6">{profile.biography}</p> : null}
              {profile.additionalBio ? <p className="mt-ds-md max-w-[60ch] whitespace-pre-line text-[17px] leading-[1.5] tracking-[-0.01em] text-muted-foreground" data-oid="29b414c720">{profile.additionalBio}</p> : null}
            </div>
            <div className="md:col-span-1" data-oid="20c467af31">
              <Media media={portrait} eager scroll="reveal" speed={0.6} />
              <p className="mt-ds-sm text-label uppercase text-muted-foreground" data-oid="edf7e8b997">{`${profile.fullName} — ${profile.location}`}</p>
            </div>
          </div>
        </section>

        {/* SECTION B — EDUCATION */}
        <section aria-labelledby="education-title" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="80029d50d8">
          <div className="grid grid-cols-1 gap-ds-md border-t border-foreground pt-ds-sm md:grid-cols-4 md:gap-ds-lg" data-oid="b2b2eeb5b4">
            <h2 id="education-title" className="text-label uppercase text-muted-foreground" data-oid="e543fe421f">{"{ Education }"}</h2>
            <div className="flex flex-col gap-ds-xl md:col-span-3" data-oid="c0f84d816a">
              {education.map((ed) =>
              <div key={ed.id} className="grid grid-cols-1 gap-ds-md md:grid-cols-3 md:gap-ds-lg" data-oid="fb87a8dc88" data-oid-shared="true" data-oid-instance-targetable="true">
                  <Reveal className="md:col-span-2">
                    <h3 className="text-[28px] font-medium leading-[1.1] tracking-[-0.03em] md:text-[48px]" data-oid="dfa2565a60" data-oid-shared="true" data-oid-instance-targetable="true">{ed.program}</h3>
                    <p className="mt-ds-sm text-[17px] font-medium tracking-[-0.01em] text-muted-foreground" data-oid="05e5d086bf" data-oid-shared="true" data-oid-instance-targetable="true">{ed.institution}</p>
                    {ed.description ? <p className="mt-ds-md max-w-[60ch] text-[16px] leading-[1.5] tracking-[-0.01em] text-muted-foreground" data-oid="bf5e0f7200" data-oid-shared="true">{ed.description}</p> : null}
                  </Reveal>
                  <Reveal delay={0.08}>
                    <p className="text-label uppercase text-muted-foreground md:pt-ds-sm md:text-right" data-oid="20d2dd1ee0" data-oid-shared="true" data-oid-instance-targetable="true">
                      <time data-oid="d51c89f09e" data-oid-shared="true" data-oid-instance-targetable="true">{yearRange(ed.startYear, ed.endYear)}</time>
                    </p>
                  </Reveal>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION C — EXPERIENCE */}
        <section aria-labelledby="experience-title" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="79ddd9c38f">
          <div className="grid grid-cols-1 gap-ds-md border-t border-foreground pt-ds-sm md:grid-cols-4 md:gap-ds-lg" data-oid="94354bc48a">
            <div data-oid="ac2834fd02">
              <h2 id="experience-title" className="text-label uppercase text-muted-foreground" data-oid="2de1ade08a">{"{ Experience }"}</h2>
              <p className="mt-ds-sm text-[16px] font-semibold tracking-[-0.02em]" data-oid="5807bd4a1b">{`${String(experience.length).padStart(2, "0")} roles${span ? `, ${span}` : ""}`}</p>
            </div>
            <ExperienceList items={experienceItems} />
          </div>
        </section>

        {/* SECTION D — KEY SKILLS */}
        <section aria-labelledby="skills-title" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="bd3bd94868">
          <div className="mb-ds-md flex items-baseline justify-between gap-ds-lg" data-oid="933b13331b">
            <h2 id="skills-title" className="text-label uppercase text-muted-foreground" data-oid="7aebaa0e8f">{"{ Key Skills }"}</h2>
            <p className="text-label uppercase text-muted-foreground" data-oid="a415a3425f">{`${String(skills.length).padStart(2, "0")} disciplines`}</p>
          </div>
          <SkillsList skills={skillItems} />
        </section>

        {/* SECTION E — CONTACT */}
        <section aria-labelledby="contact-title" className="px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="905d0dbe5e">
          <div className="grid grid-cols-1 gap-ds-md border-t border-foreground pt-ds-sm md:grid-cols-4 md:gap-ds-lg" data-oid="9aaae7aca7">
            <h2 id="contact-title" className="text-label uppercase text-muted-foreground" data-oid="114a17156a">{"{ Contacts }"}</h2>
            <Reveal className="md:col-span-3">
              <p className="max-w-[18ch] text-[36px] font-semibold leading-[1] tracking-[-0.045em] md:text-[64px] xl:text-[84px]" data-oid="42536a6e1f">{contact.description}</p>
            </Reveal>
          </div>
          <div className="mt-ds-xl grid grid-cols-1 md:mt-ds-2xl md:grid-cols-4 md:gap-ds-lg" data-oid="1503f0afa5">
            <div className="hidden md:block" data-oid="eb59f1b51d" />
            <ContactList items={contactItems} />
          </div>
          <div className="mt-ds-xl grid grid-cols-1 md:grid-cols-4 md:gap-ds-lg" data-oid="5e3b2457f9">
            <Reveal className="md:col-start-2">
              <Link to="/#projects" data-cursor="Open" className="ds-button ds-button-primary gap-ds-xs" data-oid="0265fbfa0b">
                <ArrowLeft className="h-[14px] w-[14px]" aria-hidden="true" data-oid="43561c140f" />
                Back to Projects
              </Link>
            </Reveal>
          </div>
        </section>
      </div>
      <SiteFooter showLocation={false} />
    </PageShell>);

}