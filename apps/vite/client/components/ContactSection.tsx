import { usePublicDoc } from "../content/cmsStore";
import { Reveal } from "./Reveal";

export function ContactSection({ id = "contact", headingLevel = "h2", __mercuryInstanceIndex }: {id?: string;headingLevel?: "h1" | "h2";__mercuryInstanceIndex?: number;}) {
  const Heading = headingLevel;
  const { contact, profile } = usePublicDoc();
  const socials = contact.socials.filter((s) => s.visible && s.url.trim());
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-[66px] px-ds-md pt-ds-2xl md:px-[20px] md:pt-ds-3xl" data-oid="5e466ac310" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:67301d7e1135|element:div">
      <div className="grid grid-cols-1 gap-ds-xl border-t border-foreground pt-ds-md md:grid-cols-4 md:gap-ds-lg" data-oid="17df6cec48" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <p className="text-[16px] font-semibold tracking-[-0.02em]" data-oid="19f4647239" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Contact</p>
        <Reveal className="md:col-span-3">
          <Heading id={`${id}-title`} className="max-w-[18ch] text-[44px] font-semibold leading-[0.95] tracking-[-0.05em] md:text-[88px] xl:text-[120px]">
            {contact.headline}
          </Heading>
        </Reveal>
      </div>

      {contact.email ?
      <Reveal>
          <a
          href={`mailto:${contact.email}`}
          data-cursor="Write"
          className="mt-ds-2xl block w-fit text-[28px] font-medium tracking-[-0.04em] underline decoration-1 underline-offset-[10px] transition-opacity duration-300 hover:opacity-50 sm:text-[44px] md:text-[64px] xl:ml-[25%]"
          style={__mercuryInstanceIndex === 1 ? { fontSize: "36px" } : {}} data-oid="4e7c12af2c" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">

            {contact.email}
          </a>
        </Reveal> :
      null}

      <div className="mt-ds-2xl grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-md md:grid-cols-4" data-oid="cd0d67f81d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:div|expression:4214e5593f2b">
        <div data-oid="b81c27cdaa" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="element:h3|element:p|expression:1c30a5d1f038">
          <h3 className="text-label uppercase text-muted-foreground" data-oid="fb2e1d8d33" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">Location</h3>
          <p className="mt-ds-sm text-[16px] font-medium tracking-[-0.01em]" data-oid="2a1f41d9be" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{profile.location}</p>
          {contact.timezone ? <p className="text-[16px] font-medium tracking-[-0.01em] text-muted-foreground" data-oid="18603ac374" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{contact.timezone}</p> : null}
        </div>
        {socials.map((social, index) =>
        <div key={social.id} data-index={index} data-oid="fcddffe4a6" data-oid-shared="true">
            <h3 className="text-label uppercase text-muted-foreground" data-oid="0865679d97" data-oid-shared="true">{social.platform}</h3>
            <a href={social.url} target="_blank" rel="noreferrer" className="mt-ds-sm block w-fit text-[16px] font-medium tracking-[-0.01em] underline-offset-4 hover:underline" data-oid="836fa3bf39" data-oid-shared="true" data-oid-text-editable="false" data-oid-text-source="expression:c9bfb134cf2b|text">
              {social.handle || social.platform} ↗
            </a>
          </div>
        )}
      </div>
    </section>);

}
