/**
 * CMS DATA MODEL — one document, split into named collections.
 * Studio edits a *draft* copy; the public site renders the *published* copy.
 * Media fields hold a path, a URL, or a media-library reference ("media:<id>").
 */
import type { MediaAsset, Project } from "./projects"
import type { DesignSystem } from "./designTypes"
import type { HeadlineStyle } from "./headline"

export type { MediaAsset, Project }

export type SiteSettings = {
  siteTitle: string
  siteDescription: string
  /** Text shown as the logo in the top-left of the header. */
  logoText: string
  /** Media reference for the browser tab icon. */
  favicon: string
  /** Name / text after the © in the footer. */
  copyright: string
  /** Small label at the top-left of the homepage hero. */
  heroLabel: string
  availability: { available: boolean; label: string; description: string }
  seo: {
    pageTitle: string
    metaDescription: string
    ogTitle: string
    ogDescription: string
    ogImage: string
    twitterHandle: string
  }
}

export type Profile = {
  fullName: string
  title: string
  location: string
  age: string
  /** Homepage hero paragraph. */
  shortIntro: string
  biography: string
  /** Main Headline — the large display text on the Projects page (homepage hero) only. */
  mainHeadline: string
  mainHeadlineStyle: HeadlineStyle
  /** Introduction Heading — the large heading on the Information page only. */
  introductionHeadline: string
  introductionHeadlineStyle: HeadlineStyle
  introduction: string
  additionalBio: string
  photo: MediaAsset
  /** Optional image for the Information introduction — falls back to `photo`. */
  introImage: MediaAsset
  /** Disciplines list on the homepage hero. */
  disciplines: string[]
}

export type Category = { id: string; name: string; description: string }

export type Education = {
  id: string
  institution: string
  program: string
  startYear: string
  endYear: string
  description: string
}

export type Experience = {
  id: string
  position: string
  organization: string
  startDate: string
  endDate: string
  description: string
}

export type SkillGroup = { id: string; name: string }
export type Skill = { id: string; name: string; description: string; groupId: string }

export type SocialLink = { id: string; platform: string; handle: string; url: string; visible: boolean }

export type Contact = {
  email: string
  phone: string
  headline: string
  description: string
  timezone: string
  socials: SocialLink[]
}

export type NavItem = { id: string; label: string; shortLabel: string; to: string; visible: boolean }

export const MEDIA_FOLDERS = ["Thumbnails", "Hero images", "Gallery", "Profile", "Videos", "Other"] as const
export type MediaFolder = (typeof MEDIA_FOLDERS)[number]

export type MediaRecord = {
  id: string
  name: string
  type: "image" | "video"
  mime: string
  size: number
  /** Hosting path or URL after sync; empty while a new file is only in this browser. */
  src: string
  ratio: string
  folder: MediaFolder
  uploadedAt: string
}

export type CmsDoc = {
  version: 1
  settings: SiteSettings
  profile: Profile
  projects: Project[]
  categories: Category[]
  education: Education[]
  experience: Experience[]
  skills: Skill[]
  skillGroups: SkillGroup[]
  contact: Contact
  navigation: NavItem[]
  media: MediaRecord[]
  /** Studio → Design System: global typography, colours, layout and motion defaults. */
  design: DesignSystem
}
