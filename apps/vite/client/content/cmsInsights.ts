/** Derived values shared by public pages and the Studio dashboard. */
import type { CmsDoc, Experience } from "./cmsTypes"

/** "Azmi Ramadhan" → ["Azmi", "Ramadhan"] for the two-line display name. */
export function splitHeadline(headline: string): [string, string] {
  const clean = headline.trim()
  const i = clean.indexOf(" ")
  return i === -1 ? [clean, ""] : [clean.slice(0, i), clean.slice(i + 1)]
}

export function experienceDate(e: Pick<Experience, "startDate" | "endDate">) {
  const start = e.startDate.trim()
  const end = e.endDate.trim()
  if (!end || end === start) return start
  if (!start) return end
  return `${start} – ${end}`
}

export function yearRange(start: string, end: string) {
  const s = start.trim()
  const e = end.trim()
  if (!e || e === s) return s
  if (!s) return e
  return `${s}–${e}`
}

/** "2022 — 2026" from the earliest / latest year mentioned in experience dates. */
export function yearSpan(list: Experience[]) {
  const years = list.flatMap((e) => `${e.startDate} ${e.endDate}`.match(/\d{4}/g) ?? []).map(Number)
  if (!years.length) return ""
  const min = Math.min(...years)
  const max = Math.max(...years)
  return min === max ? String(min) : `${min} — ${max}`
}

export function profileCompletion(doc: CmsDoc) {
  const p = doc.profile
  const checks: [string, boolean][] = [
    ["Full name", Boolean(p.fullName.trim())],
    ["Professional title", Boolean(p.title.trim())],
    ["Location", Boolean(p.location.trim())],
    ["Short introduction", Boolean(p.shortIntro.trim())],
    ["Main headline", Boolean(p.mainHeadline.trim())],
    ["Introduction heading", Boolean(p.introductionHeadline.trim())],
    ["Introduction paragraph", Boolean(p.introduction.trim())],
    ["Long biography", Boolean(p.biography.trim())],
    ["Profile photograph", Boolean(p.photo.src)],
    ["Education entry", doc.education.length > 0],
    ["Experience entry", doc.experience.length > 0],
    ["Skills", doc.skills.length > 0],
    ["Contact email", Boolean(doc.contact.email.trim())],
    ["Phone number", Boolean(doc.contact.phone.trim())],
    ["Social link", doc.contact.socials.some((s) => s.visible && s.url.trim())],
  ]
  const done = checks.filter(([, ok]) => ok).length
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter(([, ok]) => !ok).map(([label]) => label),
  }
}

export function formatDateTime(iso: string | null) {
  if (!iso) return "Never"
  const d = new Date(iso)
  return d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export function formatDate(iso: string | null) {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
}
