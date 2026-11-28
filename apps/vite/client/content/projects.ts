/**
 * PROJECT SCHEMA + DEFAULT COLLECTION
 *
 * You normally never edit this file. Manage projects visually at `/studio`
 * (add, duplicate, edit, reorder, hide, remove — with live preview). Studio
 * edits are saved in the browser; use Studio → "Export JSON" to back them up
 * and "Import JSON" to restore them on any device.
 *
 * The list below is the built-in default collection that Studio starts from
 * (and returns to with "Reset to defaults"). Source: "Creative Journey 2026"
 * cover sections (Section_Cover.pdf), 11 projects in original order.
 *
 * MEDIA `src` accepts:
 *   - a path inside `apps/vite/public/` such as "projects/tenggo/cover.jpg"
 *   - a full URL (https://…)
 *   - an uploaded image (Studio stores it as a data URL)
 * An empty `src` renders a clearly labelled placeholder.
 * `ratio` reserves space before load. Studio auto-detects it from the asset
 * when you replace a file; "auto" measures the asset at runtime.
 *
 * LAYOUT controls the thumbnail footprint on the homepage 12-column grid.
 * "auto" follows the site's established rhythm based on the project's position.
 */

import type { ImageDisplay } from "./imageDisplay"

export type MediaAsset = {
  type: "image" | "video"
  src: string
  alt: string
  /** "3/2", "16/9", "4/5"… or "auto" to measure the asset. */
  ratio: string
  /** Poster frame for videos (path or URL). */
  poster?: string
  fit?: "cover" | "contain"
  /** Per-image display & motion settings (Studio). Absent = site default reveal. */
  display?: ImageDisplay
}

export type GalleryBlock =
  | { kind: "full"; media: MediaAsset; caption?: string }
  | { kind: "inset"; media: MediaAsset; caption?: string }
  | { kind: "pair"; media: [MediaAsset, MediaAsset]; caption?: string }
  | { kind: "text"; text: string }

export type ProjectLayout = "auto" | "full" | "wide" | "narrow" | "half" | "centered"

export type Project = {
  /** Stable internal id — never shown, survives slug changes. */
  id: string
  slug: string
  title: string
  subtitle?: string
  client: string
  year: string
  /** Primary category label as displayed. */
  category: string
  /** Filter categories — a project can appear under several filters. Falls back to `category`. */
  categories?: string[]
  roles?: string[]
  services: string[]
  description: string
  overview: string
  direction: string
  thumbnail: MediaAsset
  hero: MediaAsset
  gallery: GalleryBlock[]
  credits: { role: string; name: string }[]
  videoUrl?: string
  externalUrl?: string
  hidden?: boolean
  /** Per-project image display & motion settings (Studio). Absent = site default reveal. */
  display?: ImageDisplay
  layout: ProjectLayout
}

/** Homepage grid footprint per layout preset (literal classes so Tailwind generates them). */
export const LAYOUT_CLASSES: Record<Exclude<ProjectLayout, "auto">, string> = {
  full: "md:col-span-12",
  wide: "md:col-span-7",
  narrow: "md:col-span-5",
  half: "md:col-span-6",
  centered: "md:col-span-8 md:col-start-3",
}

export const LAYOUT_LABELS: Record<ProjectLayout, string> = {
  auto: "Auto (follow site rhythm)",
  full: "Full width — 12 columns",
  wide: "Wide — 7 columns",
  narrow: "Narrow — 5 columns",
  half: "Half — 6 columns",
  centered: "Centered — 8 columns",
}

/** The site's established rhythm, repeated for "auto" layouts. */
const RHYTHM: Exclude<ProjectLayout, "auto">[] = ["full", "narrow", "wide", "centered", "half", "half"]

export function layoutClass(project: Project, index: number): string {
  const preset = project.layout === "auto" ? RHYTHM[index % RHYTHM.length] : project.layout
  return LAYOUT_CLASSES[preset] ?? LAYOUT_CLASSES.full
}

/** Filter categories for a project (deduplicated, never empty when a category exists). */
export function projectCategories(project: Project): string[] {
  const list = project.categories?.length ? project.categories : [project.category]
  return Array.from(new Set(list.map((c) => c.trim()).filter(Boolean)))
}

/** Cover placeholder — replace `src` in Studio with the extracted cover artwork. */
const cover = (title: string): MediaAsset => ({
  type: "image",
  src: "",
  alt: `Cover artwork — ${title}`,
  ratio: "7/5",
})

/** Empty gallery slot, ready for future project images. */
const galleryPlaceholder = (title: string): GalleryBlock[] => [
  { kind: "full", media: { type: "image", src: "", alt: `${title} — gallery image`, ratio: "16/9" } },
]

type Seed = {
  slug: string
  title: string
  subtitle?: string
  category: string
  categories?: string[]
  roles?: string[]
  description: string
  overview: string
}

const seed = (s: Seed): Project => ({
  id: `p-${s.slug}`,
  slug: s.slug,
  title: s.title,
  subtitle: s.subtitle,
  client: "",
  year: "2026",
  category: s.category,
  categories: s.categories ?? [s.category],
  roles: s.roles ?? [],
  services: [],
  description: s.description,
  overview: s.overview,
  direction: "",
  thumbnail: cover(s.title),
  hero: cover(s.title),
  gallery: galleryPlaceholder(s.title),
  credits: [],
  layout: "auto",
})

export const defaultProjects: Project[] = [
  seed({
    slug: "tenggo",
    title: "Tenggo",
    category: "Branding",
    description:
      "A comprehensive branding project developed for a final thesis, designed around a foldable electric scooter. The project positions Tenggo as a practical micromobility solution connecting the first and last mile of daily urban commuting.",
    overview:
      "Tenggo is a comprehensive branding project developed for my final thesis, designed around a foldable electric scooter created by a Product Design classmate. In Indonesia, e-scooters are often dismissed as simple toys rather than serious transportation. Tenggo redefines this narrative—positioning the product as a vital micromobility solution that seamlessly bridges the first and last mile of daily urban commuting.",
  }),
  seed({
    slug: "conture-concrete-lab",
    title: "Conture Concrete Lab",
    subtitle: "E-Catalog Micro Layer Concrete",
    category: "Editorial",
    roles: ["Freelance", "Graphic Design"],
    description:
      "An editorial catalog presentation for Micro Layer Concrete, emphasizing clean and informative product communication, specifications, production processes, architectural applications, and visual storytelling.",
    overview:
      "Conture Concrete Lab is a product catalog presentation developed to introduce Micro Layer Concrete, a material that transforms mining tailings into architectural surfaces. The project focuses on creating a clean, informative editorial experience that brings together material exploration, product specifications, production processes, and architectural applications. Through a structured grid system, refined typography, earthy visual tones, and detailed imagery, the design balances technical information with visual storytelling.",
  }),
  seed({
    slug: "vintage-wheeler",
    title: "Vintage Wheeler",
    category: "Editorial",
    roles: ["Graphic Design", "Copywriter"],
    description:
      "A collaborative automotive magazine project centered around classic car culture, history, and lifestyle, combining retro aesthetics with contemporary editorial design.",
    overview:
      "Vintage Wheeler is a collaborative automotive magazine project centered around classic car culture, history, and lifestyle. Blending rich automotive heritage with a modern, catchy street aesthetics, the publication explores iconic vintage cars, street racing culture, and timeless car enthusiasm. As the Graphic Designer and Copywriter, I helped shape the publication's visual layout, cover aesthetics, and editorial narrative.",
  }),
  seed({
    slug: "kasa-heritage",
    title: "Kasa Heritage",
    category: "Key Visual, Social Media, Motion Graphic",
    categories: ["Key Visual", "Social Media", "Motion Graphic"],
    roles: ["Jr. Graphic Design", "Motion Grapher", "Video Editor"],
    description:
      "Visual design and motion work developed during a Graphic Design internship at Kasa Heritage, including campaign key visuals, social media content, digital marketing collateral, and animated promotional content.",
    overview:
      "A curated showcase of visual design and motion work created during my Graphic Design internship at Kasa Heritage. Collaborating closely with senior art direction, I co-created Key Visuals for upcoming collection launches and led the design rollout across digital platforms. My role focused on translating brand aesthetics into engaging marketing collateral and animated content for campaign promotions.",
  }),
  seed({
    slug: "mother-k-mom",
    title: "Mother K-MOM",
    category: "Social Media",
    roles: ["Freelance", "Graphic Design"],
    description:
      "Social media graphic design project for Mother K-MOM Indonesia, creating refined digital content, Instagram designs, promotional assets, and brand-consistent visual communication.",
    overview:
      "A social media graphic design project for Mother K-KMOM Indonesia. My main responsibility was crafting refined digital imaging for Instagram content, ensuring every post stayed true to the brand's existing Key Visuals and visual hierarchy. The goal was to deliver clean, engaging, and consistent visuals for product promotions and brand awareness.",
  }),
  seed({
    slug: "final-round-film",
    title: "Final Round Film",
    category: "Poster",
    roles: ["Digital Imaging"],
    description:
      "A movie poster design for Final Round, a short film by Remontada Pictures, translating the film's narrative, emotion, and internal struggle into a compelling cinematic visual.",
    overview:
      "A movie poster design created for Final Round, a short film by Remontada Pictures. The core objective was to translate the film's narrative, emotion, and internal struggle into a single compelling visual frame. By combining dramatic lighting, pixelated typography, and a centered boxing ring composition, the poster sets a tense, gritty, and cinematic tone for the film.",
  }),
  seed({
    slug: "soda-badak-persuasive",
    title: "Soda Badak Persuasive",
    category: "Poster",
    description:
      "A personal digital imaging project centered on Soda Badak, exploring a persuasive visual concept through detailed compositing and dramatic lighting.",
    overview:
      "A personal digital imaging project centered on Soda Badak, one of Indonesia's most beloved heritage sodas. The goal was to translate the brand's identity into a powerful visual concept. Through detailed compositing and dramatic lighting control, the artwork elevates the iconic drink into a legendary treasure.",
  }),
  seed({
    slug: "the-intern-title-sequence",
    title: "“The Intern” Title Sequence",
    category: "Motion",
    roles: ["Motion Designer"],
    description:
      "A personal motion design exploration creating an alternative title sequence for Warner Bros. 2015 film, The Intern, combining digital imaging techniques with motion graphics.",
    overview:
      "A personal motion design exploration crafting an alternative title sequence for Warner Bros' 2015 film, The Intern. Combining digital imaging techniques with fluid motion graphics, this project reinterprets the film's opening visual identity. The sequence focuses on setting a polished, contemporary corporate mood through careful spatial composition, visual pacing, and seamless typography integration.",
  }),
  seed({
    slug: "firstdate-blink-182-music-video",
    title: "Firstdate - Blink 182 Music Video",
    category: "Video",
    roles: ["Director"],
    description:
      "A creative remake project of Blink-182's iconic First Date music video, developed collaboratively with friends and translating the song's nostalgic narrative into a visually engaging music video.",
    overview:
      "A creative remake project of Blink-182's iconic \"First Date\" music video, produced collaboratively with friends. Serving as the main Director, I was responsible for translating the song's underlying themes and nostalgic narrative into a visually engaging story. The project showcases end-to-end creative direction, performance storytelling, and a gritty visual style tailored to the track's pop-punk spirit.",
  }),
  seed({
    slug: "wheels-and-wings-photoshoot",
    title: "Wheels and Wings Photoshoot",
    category: "Photo",
    roles: ["Freelance Photographer"],
    description:
      "An experimental commercial photoshoot for the streetwear brand Wheels and Wings, exploring dynamic framing, natural lighting, and authentic streetwear aesthetics.",
    overview:
      "An experimental commercial photoshoot for the streetwear brand Wheels and Wings. Taking on the role of freelance photographer for this project provided a valuable opportunity to push my creative boundaries and explore new approaches in fashion photography. The visual direction emphasizes the raw, dynamic energy of the brand, utilizing outdoor settings and natural lighting to capture its authentic streetwear spirit.",
  }),
  seed({
    slug: "pamungkas-hardcore-romance-photo-documentation",
    title: "Pamungkas (Hardcore Romance) Photo Documentation",
    category: "Photo",
    roles: ["Photographer"],
    description:
      "Visual documentation of a live music performance, capturing the energy, atmosphere, and artistic expression of the event.",
    overview:
      "A visual playground. This personal project is driven entirely by curiosity and experimentation. Free from strict guidelines, it serves as a creative sandbox where I test new ideas, explore different design approaches, and simply enjoy the process of making.",
  }),
]

/** Blank template used by Studio → "Add project". Inherits every template automatically. */
export function blankProject(id: string, slug: string): Project {
  return {
    id,
    slug,
    title: "Untitled Project",
    client: "",
    year: String(new Date().getFullYear()),
    category: "Category",
    categories: [],
    roles: [],
    services: [],
    description: "Short one-line description.",
    overview: "",
    direction: "",
    thumbnail: { type: "image", src: "", alt: "", ratio: "16/9" },
    hero: { type: "image", src: "", alt: "", ratio: "16/9" },
    gallery: [],
    credits: [],
    hidden: true,
    layout: "auto",
  }
}

/** Find a published project plus its neighbours for prev / next navigation. */
export function findProject(visible: Project[], slug: string | undefined) {
  const index = visible.findIndex((p) => p.slug === slug)
  if (index === -1) return null
  const total = visible.length
  return {
    project: visible[index],
    index,
    prev: visible[(index - 1 + total) % total],
    next: visible[(index + 1) % total],
  }
}
