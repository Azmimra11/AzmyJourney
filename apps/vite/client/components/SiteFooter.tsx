import { Link } from "react-router-dom";
import { site } from "../content/site";

export function SiteFooter({ __mercuryInstanceIndex }) {
  return (
    <footer className="mt-ds-2xl px-ds-md pb-ds-md md:mt-ds-3xl md:px-[20px]" data-oid="e146c7a520" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true">
      <div className="grid grid-cols-2 gap-ds-lg border-t border-foreground pt-ds-sm md:grid-cols-4" data-oid="6342a7528a" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <p className="text-label uppercase" data-oid="012a5321d4" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" data-oid-text-editable="false" data-oid-text-source="text|expression:46f46b7add79|expression:2c461439f18e">© {new Date().getFullYear()} {/* @mercury-dynamic-text-override */__mercuryInstanceIndex === 3 ? "muhammad Azmi ramadhan" : /* @mercury-dynamic-text-override */__mercuryInstanceIndex === 1 ? "muhammad azmi ramadhan" : site.name}</p>
        <p className="text-label uppercase text-muted-foreground" data-oid="a21f0eca37" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{__mercuryInstanceIndex === 3 ? "multidisciplinary designer" : __mercuryInstanceIndex === 1 ? "multidiscipilnary designer" : site.role}</p>
        <p className="hidden text-label uppercase text-muted-foreground md:block" data-oid="e16506328f" data-oid-callsite-deletable="true" data-oid-callsite-editable="true" style={__mercuryInstanceIndex === 1 ? { whiteSpace: "pre-wrap" } : {}}>{__mercuryInstanceIndex === 3 ? "bandung" : __mercuryInstanceIndex === 1 ? "\n" : site.location}</p>
        <div className="flex items-baseline gap-ds-md md:justify-self-end" data-oid="08b2b53021" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
        <Link to="/studio" className="w-fit text-label uppercase text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" data-oid="b8e3e0a06d" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
          Studio
        </Link>
        <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
            className="w-fit text-label uppercase underline-offset-4 hover:underline" data-oid="ff997c8864" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">
            
          Back to top ↑
        </button>
        </div>
      </div>
    </footer>);

}