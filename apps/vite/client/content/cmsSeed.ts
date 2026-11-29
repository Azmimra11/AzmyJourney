/**
 * SEED CONTENT — the starting point for the CMS (and "Reset to defaults").
 * Profile data comes from the 2026 resume; projects from the Creative Journey
 * 2026 collection (or the projects already edited in Studio on this browser).
 */
import type { CmsDoc, Experience, Skill } from "./cmsTypes"
import { defaultProjects, projectCategories, type Project } from "./projects"
import { profile as resume } from "./profile"
import { parseCollection } from "./projectSchema"
import { defaultDesign, normalizeDesign } from "./designTypes"
import { defaultHeadlineStyle, normalizeHeadlineStyle } from "./headline"

const LEGACY_PROJECTS_KEY = "portfolio.projects.v3"

function legacyProjects(): Project[] | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(LEGACY_PROJECTS_KEY)
    return raw ? parseCollection(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

const slugId = (prefix: string, value: string, i: number) =>
  `${prefix}-${value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || i}`

export function createSeed(useLegacy = true): CmsDoc {
  const projects = structuredClone((useLegacy && legacyProjects()) || defaultProjects)
  const categoryNames = Array.from(new Set(projects.flatMap((p) => projectCategories(p))))

  const experience: Experience[] = resume.experience.map((e, i) => {
    const [start, end] = e.date.split(/\s+[–—-]\s+/)
    return {
      id: `x-${i + 1}`,
      position: e.position,
      organization: e.organization,
      startDate: start ?? "",
      endDate: end ?? "",
      description: "",
    }
  })

  const groupOf: Record<string, string> = {
    Branding: "g-identity",
    Editorial: "g-identity",
    Typedesign: "g-identity",
    "Digital Imaging": "g-image",
    Photography: "g-image",
    Motion: "g-moving",
    Videography: "g-moving",
  }
  const skills: Skill[] = resume.skills.map((name, i) => ({
    id: slugId("s", name, i),
    name,
    description: "",
    groupId: groupOf[name] ?? "",
  }))

  const [startYear, endYear] = resume.education.period.split(/[–—-]/)

  return {
    version: 1,
    settings: {
      siteTitle: "Azmi’s Creative Journey",
      siteDescription:
        "Portfolio of Muhammad Azmi Ramadhan — multidisciplinary designer based in Bandung, Indonesia, working across branding, editorial, motion, photography and type design.",
      logoText: "Azmi's Creative Journey",
      favicon: "",
      copyright: "Muhammad Azmi Ramadhan",
      heroLabel: "Index — CREATIVE JOURNEY 2026",
      availability: { available: true, label: "Ready to Hire", description: "" },
      seo: {
        pageTitle: "Azmi Ramadhan — Creative Journey 2026",
        metaDescription:
          "Selected work by Muhammad Azmi Ramadhan, a multidisciplinary designer from Bandung: branding, editorial, digital imaging, motion, photography and type design.",
        ogTitle: "",
        ogDescription: "",
        ogImage: "",
        twitterHandle: "",
      },
    },
    profile: {
      fullName: "Muhammad Azmi Ramadhan",
      title: resume.identity,
      location: resume.location,
      age: resume.age,
      shortIntro:
        "Multidisciplinary designer and art director building identities, editorial systems and moving images for culture, fashion and independent brands.",
      biography: "",
      mainHeadline: resume.name,
      mainHeadlineStyle: defaultHeadlineStyle(),
      introductionHeadline: resume.name,
      introductionHeadlineStyle: defaultHeadlineStyle(),
      introduction: resume.introduction,
      additionalBio: "",
      photo: { ...resume.portrait },
      introImage: { type: "image", src: "", alt: "", ratio: "3/4" },
      disciplines: ["Branding", "Campaign", "Editorial Design", "Typography", "Motion", "Videography"],
    },
    projects,
    categories: categoryNames.map((name, i) => ({ id: slugId("c", name, i), name, description: "" })),
    education: [
      {
        id: "e-1",
        institution: resume.education.institution,
        program: resume.education.program,
        startYear: (startYear ?? "").trim(),
        endYear: (endYear ?? "").trim(),
        description: "",
      },
    ],
    experience,
    skills,
    skillGroups: [
      { id: "g-identity", name: "Visual Identity" },
      { id: "g-image", name: "Image Making" },
      { id: "g-moving", name: "Moving Image" },
    ],
    contact: {
      email: "muhammadazmi538@gmail.com",
      phone: "+62 895-3515-81241",
      headline: "Have a project in mind? Let’s make it precise.",
      description: resume.contactInvitation,
      timezone: "",
      socials: [
        { id: "so-instagram", platform: "Instagram", handle: "@azmimraa", url: "https://instagram.com/azmimraa", visible: true },
        { id: "so-behance", platform: "Behance", handle: "Azmi Ramadhan", url: "https://www.behance.net/gallery/257860855/Creative-Journey-2026", visible: true },
        { id: "so-github", platform: "GitHub", handle: "Azmimra11", url: "https://github.com/Azmimra11", visible: true },
        { id: "so-linkedin", platform: "LinkedIn", handle: "", url: "", visible: false },
      ],
    },
    navigation: [
      { id: "n-projects", label: "Projects", shortLabel: "", to: "/#projects", visible: true },
      { id: "n-information", label: "Information", shortLabel: "Info", to: "/information", visible: true },
      { id: "n-contact", label: "Contact", shortLabel: "", to: "/contact", visible: true },
    ],
    media: [],
    design: defaultDesign(),
  }
}

const arr = <T,>(value: unknown, fallback: T[]): T[] => (Array.isArray(value) ? (value as T[]) : fallback)
const obj = (value: unknown): Record<string, unknown> => (value && typeof value === "object" ? (value as Record<string, unknown>) : {})

/** Merge stored / imported data over the seed so missing fields never crash the site. */
export function normalizeDoc(raw: unknown, seed: CmsDoc = createSeed(false)): CmsDoc {
  const r = obj(raw)
  const settings = obj(r.settings)
  const profile = obj(r.profile)
  const contact = obj(r.contact)
  let projects = seed.projects
  if (Array.isArray(r.projects)) {
    try {
      projects = parseCollection(r.projects)
    } catch {
      // Keep every valid project instead of silently replacing the whole list with the seed.
      const valid = r.projects.flatMap((p) => {
        try {
          return parseCollection([p])
        } catch {
          return []
        }
      })
      if (valid.length || r.projects.length === 0) projects = valid
    }
  }
  // Legacy docs had one shared `headline`; split it into two independent fields.
  const legacyHeadline = typeof profile.headline === "string" ? profile.headline : null
  const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback)
  return {
    version: 1,
    settings: {
      ...seed.settings,
      ...settings,
      availability: { ...seed.settings.availability, ...obj(settings.availability) },
      seo: { ...seed.settings.seo, ...obj(settings.seo) },
    } as CmsDoc["settings"],
    profile: {
      ...seed.profile,
      ...profile,
      photo: { ...seed.profile.photo, ...obj(profile.photo) },
      introImage: { ...seed.profile.introImage, ...obj(profile.introImage) },
      disciplines: arr(profile.disciplines, seed.profile.disciplines),
      mainHeadline: str(profile.mainHeadline, legacyHeadline ?? seed.profile.mainHeadline),
      mainHeadlineStyle: normalizeHeadlineStyle(profile.mainHeadlineStyle),
      introductionHeadline: str(profile.introductionHeadline, legacyHeadline ?? seed.profile.introductionHeadline),
      introductionHeadlineStyle: normalizeHeadlineStyle(profile.introductionHeadlineStyle),
    } as CmsDoc["profile"],
    projects,
    categories: arr(r.categories, seed.categories),
    education: arr(r.education, seed.education),
    experience: arr(r.experience, seed.experience),
    skills: arr(r.skills, seed.skills),
    skillGroups: arr(r.skillGroups, seed.skillGroups),
    contact: { ...seed.contact, ...contact, socials: arr(contact.socials, seed.contact.socials) } as CmsDoc["contact"],
    navigation: arr(r.navigation, seed.navigation),
    media: arr(r.media, []),
    design: normalizeDesign(r.design),
  }
}
