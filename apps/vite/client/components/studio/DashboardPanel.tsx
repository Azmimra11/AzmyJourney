import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"
import { useCmsStatus, useDraft, usePublicDoc } from "../../content/cmsStore"
import { formatDateTime, profileCompletion } from "../../content/cmsInsights"
import { projectCategories } from "../../content/projects"
import { PanelHeader, StatusDot } from "./StudioKit"

export function DashboardPanel({ onPublish, onSave, busy = false }: { onPublish: () => void; onSave: () => void; busy?: boolean }) {
  const draft = useDraft()
  const live = usePublicDoc()
  const status = useCmsStatus()
  const published = draft.projects.filter((p) => !p.hidden).length
  const drafts = draft.projects.length - published
  const usedCategories = new Set(draft.projects.flatMap((p) => projectCategories(p)))
  const categoryCount = new Set([...draft.categories.map((c) => c.name), ...usedCategories]).size
  const completion = profileCompletion(draft)
  const lastUpdate = [status.draftSavedAt, status.publishedAt].filter(Boolean).sort().pop() ?? null
  const liveCount = live.projects.filter((p) => !p.hidden).length

  const publishing = status.dirty
    ? { tone: "warning" as const, label: "Unsaved edits", detail: "You have changes that are only in this Studio session." }
    : status.unpublished
      ? { tone: "warning" as const, label: "Draft not published", detail: "Your saved draft differs from the live site." }
      : { tone: "success" as const, label: "Live · up to date", detail: "The public site shows your latest content." }

  return (
    <div className="flex flex-col gap-ds-xl" data-oid="707fdc4f9e" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <PanelHeader eyebrow="Overview" title="Dashboard" description={`Welcome back, ${draft.profile.fullName.split(" ")[0] || "there"}. Here's the state of your portfolio.`} />

      <div className="grid grid-cols-2 border-l border-t border-border md:grid-cols-3" data-oid="9d6d5cd524">
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="c8b6938e43">
          <p className="text-label uppercase text-muted-foreground" data-oid="2259c9e275">Visible projects</p>
          <p className="text-[72px] font-semibold leading-[0.9] tracking-[-0.055em]" data-oid="9d0d1d06be">{String(published).padStart(2, "0")}</p>
          <p className="text-caption text-muted-foreground" data-oid="deb012a7d0" data-oid-text-editable="false" data-oid-text-source="expression:565041d5fe6e|text">{liveCount} on the live site now</p>
        </div>
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="6aafa70588">
          <p className="text-label uppercase text-muted-foreground" data-oid="d1b004be67">Hidden projects</p>
          <p className="text-[72px] font-semibold leading-[0.9] tracking-[-0.055em]" data-oid="41e4c6f70c">{String(drafts).padStart(2, "0")}</p>
          <p className="text-caption text-muted-foreground" data-oid="2f0db85494">Hidden from the public site</p>
        </div>
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="b38fd2ee3a">
          <p className="text-label uppercase text-muted-foreground" data-oid="1fc5e5413e">Categories</p>
          <p className="text-[72px] font-semibold leading-[0.9] tracking-[-0.055em]" data-oid="1f89bcc395">{String(categoryCount).padStart(2, "0")}</p>
          <p className="text-caption text-muted-foreground" data-oid="06ad9ba752">Homepage filters</p>
        </div>
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="750c6bf790">
          <p className="text-label uppercase text-muted-foreground" data-oid="cf7d6e929a">Profile completion</p>
          <p className="text-[72px] font-semibold leading-[0.9] tracking-[-0.055em]" data-oid="203b0077e1" data-oid-text-editable="false" data-oid-text-source="expression:a12587a9d7a0|text">{completion.percent}%</p>
          <div className="h-[2px] w-full bg-border" data-oid="7db50e9ef8">
            <div className="h-full bg-foreground" style={{ width: `${completion.percent}%` }} data-oid="77db69e200" data-oid-style-dynamic="width" />
          </div>
        </div>
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="3ae11cd826">
          <p className="text-label uppercase text-muted-foreground" data-oid="b7e710a31e">Last content update</p>
          <p className="text-[28px] font-semibold leading-[1.05] tracking-[-0.04em]" data-oid="e123d4cbe4">{formatDateTime(lastUpdate)}</p>
          <p className="text-caption text-muted-foreground" data-oid="8bffabe851" data-oid-text-editable="false" data-oid-text-source="text|expression:f8263b272294">Published {formatDateTime(status.publishedAt)}</p>
        </div>
        <div className="flex flex-col gap-ds-sm border-b border-r border-border p-ds-lg" data-oid="9f9ecaac3f">
          <p className="text-label uppercase text-muted-foreground" data-oid="f1845f8cb9">Publishing status</p>
          <p className="flex items-center gap-ds-sm text-[28px] font-semibold leading-[1.05] tracking-[-0.04em]" data-oid="6378703eb8" data-oid-text-editable="false">
            <StatusDot tone={publishing.tone} />
            {publishing.label}
          </p>
          <p className="text-caption text-muted-foreground" data-oid="2a7a9ce0a2">{publishing.detail}</p>
          <div className="mt-auto flex flex-wrap gap-ds-xs pt-ds-sm" data-oid="97775ced6a">
            <button type="button" disabled={!status.dirty || busy} onClick={onSave} className="ds-button ds-button-secondary disabled:opacity-40" data-oid="7cdf466119">
              {busy ? "Saving…" : "Save draft"}
            </button>
            <button type="button" disabled={(!status.dirty && !status.unpublished) || busy} onClick={onPublish} className="ds-button ds-button-primary disabled:opacity-40" data-oid="c042861313">
              {busy ? "Publishing…" : "Publish changes"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-ds-xl lg:grid-cols-2 lg:gap-ds-lg" data-oid="49a6247676">
        <section className="border-t border-foreground pt-ds-md" data-oid="cdecbd426b" data-oid-text-editable="false" data-oid-text-source="element:h2|expression:3d32c1d2e50d">
          <h2 className="text-label uppercase text-muted-foreground" data-oid="96298a10c9">To complete your profile</h2>
          {completion.missing.length ? (
            <ul className="mt-ds-md" data-oid="e3f75aa1b0">
              {completion.missing.map((item) => (
                <li key={item} className="flex items-center justify-between border-b border-border py-ds-sm" data-oid="d998628121" data-oid-shared="true">
                  <span className="text-[16px] font-medium tracking-[-0.01em]" data-oid="f1b6077bb7" data-oid-shared="true">{item}</span>
                  <Link to={item.includes("Contact") || item.includes("Phone") || item.includes("Social") ? "/studio/contact" : item.includes("Education") ? "/studio/education" : item.includes("Experience") ? "/studio/experience" : item === "Skills" ? "/studio/skills" : "/studio/profile"} className="text-label uppercase underline-offset-4 hover:underline" data-oid="b7c84a9a4f" data-oid-shared="true">
                    Add →
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-ds-md text-[16px]" data-oid="f03e8828c2">Everything's filled in.</p>
          )}
        </section>

        <section className="border-t border-foreground pt-ds-md" data-oid="fee1d74f7b">
          <h2 className="text-label uppercase text-muted-foreground" data-oid="b244d36a60">Content at a glance</h2>
          <dl className="mt-ds-md grid grid-cols-2" data-oid="2a587f075c">
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="bd72abb3e6">Education entries</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="9527ebebe9">{draft.education.length}</dd>
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="cc8952b8ae">Experience entries</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="59416417c5">{draft.experience.length}</dd>
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="339fa7fc6e">Skills</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="0fe9aa8b8b">{draft.skills.length}</dd>
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="8fab72e454">Social links shown</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="6b65dfbda0">{draft.contact.socials.filter((s) => s.visible && s.url).length}</dd>
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="be6dee52de">Media assets</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="a6822291f0">{draft.media.length}</dd>
            <dt className="border-b border-border py-ds-sm text-[16px] font-medium" data-oid="fa7fba649c">Projects without a thumbnail</dt>
            <dd className="border-b border-border py-ds-sm text-right text-[16px] font-medium" data-oid="a9c20ddea5">{draft.projects.filter((p) => !p.thumbnail.src).length}</dd>
          </dl>
          <Link to="/" target="_blank" className="mt-ds-md inline-flex items-center gap-ds-xs text-label uppercase underline-offset-4 hover:underline" data-oid="6b0ad3d2fe">
            Open live site
            <ArrowUpRight className="h-[12px] w-[12px]" aria-hidden="true" data-oid="7e639230a1" />
          </Link>
        </section>
      </div>
    </div>
  )
}
