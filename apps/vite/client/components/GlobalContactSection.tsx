import { usePublicDoc } from "../content/cmsStore";
import { Reveal } from "./Reveal";

/**
 * GLOBAL CONTACT SECTION — the single Contact design used on every route
 * (homepage, Information, /contact). Content comes only from Studio →
 * Contact & social (headline, email, visible social links) and Profile (location).
 * Never add page-specific overrides: every instance must render identically.
 */
export function GlobalContactSection({ headingLevel = "h2" }: {headingLevel?: "h1" | "h2";}) {
  const Heading = headingLevel;
  const { contact, profile } = usePublicDoc();
  const socials = contact.socials.filter((s) => s.visible && s.url.trim());
  return (
    <section id="contact" aria-labelledby="contact-title" data-design-section="" data-design-id="section:contact" className="scroll-mt-[66px] px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="be4cb62ce8" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:1c12fc4b6551|element:div">
      <div className="grid grid-cols-1 gap-ds-xl border-t border-foreground pt-ds-md md:grid-cols-4 md:gap-ds-lg" data-oid="bb7a0bc186" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="49e0224d6f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Contact</p>
        <Reveal className="md:col-span-3">
          <Heading id="contact-title" data-type-role="section-heading" data-design-id="contact-heading" className="max-w-[18ch] text-[44px] font-semibold leading-[0.95] tracking-[-0.05em] md:text-[88px] xl:text-[120px]">
            {contact.headline}
          </Heading>
        </Reveal>
      </div>

      {contact.email ?
      <Reveal>
          <a
          href={`mailto:${contact.email}`}
          data-cursor="Write"
          data-design-link=""
          data-design-id="contact-email"
          className="mt-ds-2xl block w-fit break-all text-[28px] font-medium tracking-[-0.04em] underline decoration-1 underline-offset-[10px] transition-opacity duration-300 hover:opacity-50 sm:text-[36px] xl:ml-[25%]" data-oid="ec04f9f787" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">

            {contact.email}
          </a>
        </Reveal> :
      null}

      <div className="mt-ds-2xl grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-md md:grid-cols-4" data-oid="ec1cdd8470" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:b1e2adb03c38">
        <div data-oid="58effac57a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:h3|element:p|expression:08e52fe49a15">
          <h3 data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="6858c45007" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Location</h3>
          <p className="mt-ds-sm text-[16px] font-medium tracking-[-0.01em]" data-oid="8ac70d2cf3" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{profile.location}</p>
          {contact.timezone ? <p className="text-[16px] font-medium tracking-[-0.01em] text-muted-foreground" data-oid="4fccee7b29" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{contact.timezone}</p> : null}
        </div>
        {socials.map((social, index) =>
        <div key={social.id} data-index={index} data-oid="eda4464c60" data-oid-shared="true">
            <h3 data-type-role="metadata" className="text-label uppercase text-muted-foreground" data-oid="30eb360bae" data-oid-shared="true">{social.platform}</h3>
            <a href={social.url} target="_blank" rel="noreferrer" data-design-link="" className="mt-ds-sm block w-fit break-all text-[16px] font-medium tracking-[-0.01em] underline-offset-4 hover:underline" data-oid="fc1bd62aab" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:c9bfb134cf2b|text">
              {social.handle || social.platform} ↗
            </a>
          </div>
        )}
      </div>
    </section>);

}
