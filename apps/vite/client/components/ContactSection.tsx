import { site } from "../content/site";
import { Reveal } from "./Reveal";

export function ContactSection({ id = "contact", headingLevel = "h2", __mercuryInstanceIndex }: {id?: string;headingLevel?: "h1" | "h2";__mercuryInstanceIndex?: number;}) {
  const Heading = headingLevel;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[66px] px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="69d0f2c023" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <div className="grid grid-cols-1 gap-ds-xl border-t border-foreground pt-ds-md md:grid-cols-4 md:gap-ds-lg" data-oid="ce730fce1d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="8803a461d1" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Contact</p>
        <Reveal className="md:col-span-3">
          <Heading id={`${id}-title`} className="max-w-[18ch] text-[44px] font-semibold leading-[0.95] tracking-[-0.05em] md:text-[88px] xl:text-[120px]">
            Have a project in mind? Let’s make it precise.
          </Heading>
        </Reveal>
      </div>

      <Reveal>
        <a
          href={`mailto:${site.email}`}
          data-cursor="Write"
          className="mt-ds-2xl block w-fit text-[28px] font-medium tracking-[-0.04em] underline decoration-1 underline-offset-[10px] transition-opacity duration-300 hover:opacity-50 sm:text-[44px] md:text-[64px] xl:ml-[25%]" data-oid="d21e9b399b" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" style={__mercuryInstanceIndex === 1 ? { fontSize: "36px" } : {}}>
          
          {__mercuryInstanceIndex === 1 ? "muhammadazmi538@gmail.com" : site.email}
        </a>
      </Reveal>

      <div className="mt-ds-2xl grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-md md:grid-cols-4" data-oid="f139e784d8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <div data-oid="94019e46fb" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="7feb8729ad" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Location</h3>
          <p className="mt-ds-sm text-[16px] font-medium tracking-[-0.01em]" data-oid="913e04c3fd" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{__mercuryInstanceIndex === 1 ? "Bandung, Indonesia" : site.location}</p>
          <p className="text-[16px] font-medium tracking-[-0.01em] text-muted-foreground" data-oid="c1dabe9e88" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" style={__mercuryInstanceIndex === 1 ? { whiteSpace: "pre-wrap" } : {}}>{__mercuryInstanceIndex === 1 ? "\n" : site.timezone}</p>
        </div>
        <div data-oid="b81c27cdaa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="fb2e1d8d33" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Instagram</h3>
          <a href={site.socials.instagram.url} target="_blank" rel="noreferrer" className="mt-ds-sm block w-fit text-[16px] font-medium tracking-[-0.01em] underline-offset-4 hover:underline" data-oid="2a1f41d9be" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:6695b70d65a3|text">
            {/* @mercury-dynamic-text-override */__mercuryInstanceIndex === 1 ? "@azmimraa" : site.socials.instagram.handle} ↗
          </a>
        </div>
        <div data-oid="fcddffe4a6" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="8877cb9e93" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">LinkedIn</h3>
          <a href={site.socials.linkedin.url} target="_blank" rel="noreferrer" className="mt-ds-sm block w-fit text-[16px] font-medium tracking-[-0.01em] underline-offset-4 hover:underline" data-oid="baccac379b" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:314aca78d485|text">
            {site.socials.linkedin.handle} ↗
          </a>
        </div>
        <div data-oid="767f6b7c73" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="d535489715" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Behance</h3>
          <a href={site.socials.behance.url} target="_blank" rel="noreferrer" className="mt-ds-sm block w-fit text-[16px] font-medium tracking-[-0.01em] underline-offset-4 hover:underline" data-oid="7d8269c202" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:da604f4d33df|text">
            {site.socials.behance.handle} ↗
          </a>
        </div>
      </div>
    </section>);

}