import { Link } from "react-router-dom";
import { isPreviewMode, usePublicDoc } from "../content/cmsStore";

export function SiteFooter({ showLocation = true }: {showLocation?: boolean;}) {
  const { settings, profile } = usePublicDoc();
  return (
    <footer data-design-section="" data-design-id="section:footer" className="mt-ds-2xl px-ds-md pb-ds-md md:mt-ds-3xl md:px-[20px]" data-oid="12f5990420" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <div className="grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-sm md:grid-cols-4" data-oid="6a8c0f1e9d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <p className="text-label uppercase" data-oid="e16506328f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="text|expression:46f46b7add79|expression:3400d7c21f2c">© {new Date().getFullYear()} {settings.copyright}</p>
        <p className="text-label uppercase text-muted-foreground" data-oid="ff997c8864" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{profile.title}</p>
        <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="08b2b53021" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{showLocation ? profile.location : ""}</p>
        <div className="flex items-baseline gap-ds-md md:justify-self-end" data-oid="b8e3e0a06d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="expression:c11e647af84c|element:button">
          {isPreviewMode ? null :
          <Link to="/studio" className="w-fit text-label uppercase text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" data-oid="862cb0cf16" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
              Studio
            </Link>
          }
          <button
            type="button"
            data-type-role="button"
            data-design-id="button:back-to-top"
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
            className="w-fit text-label uppercase underline-offset-4 hover:underline" data-oid="7a6410ade8" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">

            Back to top ↑
          </button>
        </div>
      </div>
    </footer>);

}
