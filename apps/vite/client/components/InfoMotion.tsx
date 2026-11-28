import { useRef } from "react"
export type ExperienceItem = { position: string; organization: string; date: string; description?: string }
export type ContactItem = { label: string; value: string; href: string; external?: boolean }
export type SkillItem = { name: string; group?: string; description?: string }
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"

/**
 * Information page motion pieces. They only animate — every string comes in
 * through props from `content/profile.ts`. All scenes are scrubbed, so they
 * play forwards scrolling down and rewind exactly scrolling up.
 */

const pad = (i: number) => String(i + 1).padStart(2, "0")

/** Introduction paragraph: words brighten progressively with scroll. */
export function IntroWords({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useScrollMotion(ref, ({ root, intensity }) => {
    const words = root.querySelectorAll("[data-word]")
    gsap.fromTo(
      words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.08,
        scrollTrigger: {
          trigger: root,
          start: intensity < 0.5 ? "top 90%" : "top 80%",
          end: intensity < 0.5 ? "bottom 70%" : "bottom 50%",
          scrub: SCRUB,
          invalidateOnRefresh: true,
        },
      },
    )
  }, [text])

  const words = text.split(" ")
  return (
    <p ref={ref} data-type-role="body" data-design-id="information-intro" className="text-[24px] font-medium leading-[1.2] tracking-[-0.03em] md:text-[32px] xl:text-[40px]" data-oid="fb70428e64" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {words.map((w, i) => (
        <span key={i} data-word="" data-oid="5c414636ef" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:aff024fe4ab0|expression:afb607516146">
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  )
}

/** Experience timeline: rows rise in one after another as they enter. */
export function ExperienceList({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLOListElement>(null)

  useScrollMotion(ref, ({ root, intensity }) => {
    root.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
      gsap.fromTo(
        row,
        { opacity: 0, y: 48 * intensity },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: row, start: "top bottom", end: intensity < 0.5 ? "top 85%" : "top 72%", scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
      const line = row.querySelector("[data-line]")
      if (line) {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: row, start: "top bottom", end: "top 65%", scrub: SCRUB, invalidateOnRefresh: true },
          },
        )
      }
    })
  }, [items])

  return (
    <ol ref={ref} className="md:col-span-3" data-oid="240768a422" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {items.map((item, index) => (
        <li key={`${item.position}-${index}`} data-row="" className="relative grid grid-cols-[40px_1fr] gap-x-ds-md gap-y-ds-xs py-ds-md md:grid-cols-[56px_1.3fr_1fr_auto] md:items-baseline md:gap-x-ds-lg md:py-ds-lg" data-oid="436c719fd2" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:span|element:span|element:h3|element:p|element:p|expression:8540277759c8">
          <span data-line="" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left bg-border" data-oid="3b0c1174c1" data-oid-shared="true" data-oid-instance-targetable="true" />
          <span className="text-label uppercase text-muted-foreground" data-oid="3d7f423b96" data-oid-shared="true" data-oid-instance-targetable="true">{`{${pad(index)}}`}</span>
          <h3 className="text-[20px] font-medium leading-[1.15] tracking-[-0.03em] md:text-[28px]" data-oid="f373829f81" data-oid-shared="true" data-oid-instance-targetable="true">{item.position}</h3>
          <p className="col-start-2 text-[16px] font-medium tracking-[-0.01em] text-muted-foreground md:col-start-auto" data-oid="a71db4e2ea" data-oid-shared="true" data-oid-instance-targetable="true">{item.organization}</p>
          <p data-type-role="metadata" className="col-start-2 text-label uppercase text-muted-foreground md:col-start-auto md:text-right" data-oid="e6a4c1c93f" data-oid-shared="true" data-oid-instance-targetable="true">
            <time data-oid="e81473dd76" data-oid-shared="true" data-oid-instance-targetable="true">{item.date}</time>
          </p>
          {item.description ? (
            <p className="col-start-2 max-w-[60ch] text-[16px] leading-[1.5] tracking-[-0.01em] text-muted-foreground md:col-span-3 md:col-start-2" data-oid="25207cdbb9" data-oid-shared="true">{item.description}</p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

/** Editorial offsets for the stacked skill words (desktop only). */
const SKILL_OFFSETS = ["md:pl-0", "md:pl-[28%]", "md:pl-[12%]", "md:pl-[44%]", "md:pl-[6%]", "md:pl-[34%]", "md:pl-[18%]"]

/** Key skills: oversized stacked words that slide in from alternating sides. */
export function SkillsList({ skills }: { skills: SkillItem[] }) {
  const ref = useRef<HTMLUListElement>(null)

  useScrollMotion(ref, ({ root, intensity }) => {
    root.querySelectorAll<HTMLElement>("[data-skill]").forEach((el, i) => {
      const dir = i % 2 === 0 ? -1 : 1
      gsap.fromTo(
        el,
        { xPercent: dir * 8 * intensity, opacity: 0.12 },
        {
          xPercent: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top bottom", end: intensity < 0.5 ? "top 80%" : "top 60%", scrub: SCRUB, invalidateOnRefresh: true },
        },
      )
    })
  }, [skills])

  return (
    <ul ref={ref} className="border-t border-foreground" data-oid="ee890dfcbd" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      {skills.map((skill, index) => (
        <li key={`${skill.name}-${index}`} className={`border-b border-border py-ds-sm ${SKILL_OFFSETS[index % SKILL_OFFSETS.length]}`} data-oid="6376992d05" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-classname-dynamic="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:dbf970b81958">
          <div data-skill="" className="flex items-start gap-ds-sm" data-oid="7811a76e9d" data-oid-shared="true" data-oid-instance-targetable="true">
            <span className="text-[44px] font-semibold leading-[0.95] tracking-[-0.055em] md:text-[80px] xl:text-[128px]" data-oid="c7e093abc4" data-oid-shared="true" data-oid-instance-targetable="true">{skill.name}</span>
            <span className="flex flex-col gap-ds-xs pt-ds-xs" data-oid="2c2018efa9" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="element:span|expression:229f0da8bc62">
              <span className="text-label uppercase text-muted-foreground" data-oid="7b09309b22" data-oid-shared="true" data-oid-instance-targetable="true">{`{${pad(index)}}`}</span>
              {skill.group ? <span className="hidden text-caption uppercase text-muted-foreground md:inline" data-oid="61352c3a7c" data-oid-shared="true">{skill.group}</span> : null}
            </span>
          </div>
          {skill.description ? (
            <p className="mt-ds-xs max-w-[48ch] text-[16px] leading-[1.5] tracking-[-0.01em] text-muted-foreground" data-oid="7e6a47df36" data-oid-shared="true">{skill.description}</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

/** Contact rows: staggered scrubbed reveal. */
export function ContactList({ items }: { items: ContactItem[] }) {
  const ref = useRef<HTMLUListElement>(null)

  useScrollMotion(ref, ({ root, intensity }) => {
    const rows = root.querySelectorAll("[data-contact]")
    gsap.fromTo(
      rows,
      { opacity: 0, y: 32 * intensity },
      {
        opacity: 1,
        y: 0,
        ease: "power2.out",
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: "top 95%", end: intensity < 0.5 ? "top 60%" : "bottom 75%", scrub: SCRUB, invalidateOnRefresh: true },
      },
    )
  }, [items])

  return (
    <ul ref={ref} className="md:col-span-3" data-oid="f9c7ac279c" data-oid-component-root="true">
      {items.map((c, index) => (
        <li key={`${c.label}-${index}`} data-contact="" className="grid grid-cols-1 gap-ds-xs border-b border-border py-ds-md md:grid-cols-3 md:items-baseline md:gap-ds-lg" data-oid="7b9f1f43dd" data-oid-shared="true" data-oid-instance-targetable="true">
          <span className="text-label uppercase text-muted-foreground" data-oid="48022e7410" data-oid-shared="true" data-oid-instance-targetable="true">{c.label}</span>
          <a
            href={c.href}
            target={c.external ? "_blank" : undefined}
            rel={c.external ? "noreferrer" : undefined}
            data-cursor="Open"
            className="w-fit break-all text-[22px] font-medium tracking-[-0.03em] transition-opacity duration-300 hover:opacity-50 md:col-span-2 md:text-[32px]" data-oid="c5b6d4cc6f" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-text-editable="false" data-oid-text-source="expression:dd675d57cda3|expression:0261fcda74e6"
          >
            {c.value}
            {c.external ? " ↗" : ""}
          </a>
        </li>
      ))}
    </ul>
  )
}
