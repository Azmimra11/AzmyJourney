/**
 * PROJECT SCHEMA + DEFAULT COLLECTION
 *
 * You normally never edit this file. Manage projects visually at `/studio`
 * (add, duplicate, edit, reorder, hide, remove — with live preview). Studio
 * edits are saved in the browser; use Studio → "Export JSON" to back them up
 * and "Import JSON" to restore them on any device.
 *
 * The list below is the built-in default collection that Studio starts from
 * (and returns to with "Reset to defaults").
 *
 * MEDIA `src` accepts:
 *   - a path inside `apps/vite/public/` such as "projects/my-slug/hero.jpg"
 *   - a full URL (https://…)
 *   - an uploaded image (Studio stores it as a data URL)
 * `ratio` reserves space before load. Studio auto-detects it from the asset
 * when you replace a file; "auto" measures the asset at runtime.
 *
 * LAYOUT controls the thumbnail footprint on the homepage 12-column grid.
 * "auto" follows the site's established rhythm based on the project's position.
 */

export type MediaAsset = {
  type: "image" | "video"
  src: string
  alt: string
  /** "3/2", "16/9", "4/5"… or "auto" to measure the asset. */
  ratio: string
  /** Poster frame for videos (path or URL). */
  poster?: string
  fit?: "cover" | "contain"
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
  client: string
  year: string
  category: string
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

const stock = (file: string) => `mercury-stock/${file}`

export const defaultProjects: Project[] = [
  {
    id: "p-nocturne",
    slug: "nocturne",
    title: "Nocturne",
    client: "Maison Halden",
    year: "2026",
    category: "Brand Identity",
    services: ["Identity system", "Stationery", "Packaging", "Guidelines"],
    description: "A black-on-black identity for a Parisian fragrance house that only opens after dark.",
    overview:
      "Maison Halden asked for an identity that felt like walking into a room with the lights off. The system is built from a single condensed wordmark, debossed rather than printed, so the brand is discovered by touch before it is read.",
    direction:
      "Every surface is black. Hierarchy comes from finish — matte, gloss, blind emboss — instead of colour. Typography is set tight and small, leaving the material to speak.",
    thumbnail: { type: "image", src: stock("adobe-stock-217131566-6d5f79c0ceae.jpg"), alt: "Black branded stationery set on black paper", ratio: "16/9" },
    hero: { type: "image", src: stock("adobe-stock-359957633-a9a2d6b32027.jpg"), alt: "Black envelope on black background", ratio: "3/2" },
    gallery: [
      { kind: "text", text: "Debossed, never printed — the brand is felt before it is seen." },
      {
        kind: "pair",
        media: [
          { type: "image", src: stock("adobe-stock-190611505-e6bd3dac4568.jpg"), alt: "Black business card", ratio: "4/5" },
          { type: "image", src: stock("adobe-stock-455230401-54a8a9d5ff1b.jpg"), alt: "Blank business card detail", ratio: "4/5" },
        ],
        caption: "Business cards — triplex board, blind emboss",
      },
    ],
    credits: [
      { role: "Creative Direction", name: "Elias Marén" },
      { role: "Print", name: "Atelier Pressoir" },
    ],
    externalUrl: "https://www.behance.net/",
    layout: "full",
  },
  {
    id: "p-form-follows-weather",
    slug: "form-follows-weather",
    title: "Form Follows Weather",
    client: "Atlas Quarterly",
    year: "2025",
    category: "Editorial Design",
    services: ["Art direction", "Editorial system", "Typography"],
    description: "Redesign of an architecture quarterly around a grid that bends with the season.",
    overview:
      "Atlas Quarterly covers architecture through climate. The redesign introduces a modular grid whose column count changes with each issue's season — four in winter, seven at the height of summer.",
    direction:
      "A single grotesk in two weights, generous margins, and photography always run to the bleed. The cover is typographic only: the issue number, set enormous.",
    thumbnail: { type: "image", src: stock("adobe-stock-463332415-e972d11ebae2.jpg"), alt: "Magazine resting on light fabric", ratio: "4/5" },
    hero: { type: "image", src: stock("adobe-stock-166934444-c9400bd8f47f.jpg"), alt: "Open magazine spread on white table", ratio: "16/9" },
    gallery: [
      { kind: "full", media: { type: "image", src: stock("adobe-stock-1884178682-d2a12d18baae.jpg"), alt: "Open catalogue top view", ratio: "3/2" }, caption: "Issue 14 — Winter, four-column grid" },
      { kind: "inset", media: { type: "image", src: stock("adobe-stock-187919931-833ec59b0484.jpg"), alt: "Brochure mockup on light background", ratio: "3/2" } },
    ],
    credits: [
      { role: "Editor in Chief", name: "Mara Lindqvist" },
      { role: "Design", name: "Elias Marén" },
    ],
    layout: "narrow",
  },
  {
    id: "p-silver-hour",
    slug: "silver-hour",
    title: "Silver Hour",
    client: "Ondine Paris",
    year: "2025",
    category: "Campaign / Art Direction",
    services: ["Campaign concept", "Art direction", "Photography direction"],
    description: "A monochrome eyewear campaign shot entirely in the last twenty minutes of daylight.",
    overview:
      "For its AW25 eyewear collection, Ondine Paris wanted a campaign without colour or props. We shot in silver gelatin light — the last minutes before dusk — and let the frames do the talking.",
    direction:
      "Tight crops, hard shadows and a strict black-and-white grade. Copy was reduced to a single line per execution, set flush left in the lower margin.",
    thumbnail: { type: "image", src: stock("adobe-stock-385501054-4470464bf50d.jpg"), alt: "Black and white film portrait of a woman in a hat", ratio: "16/10" },
    hero: { type: "image", src: stock("adobe-stock-1359014520-7a2b31c24c63.jpg"), alt: "Woman in oversized sunglasses against dark background", ratio: "4/5" },
    gallery: [
      {
        kind: "pair",
        media: [
          { type: "image", src: stock("adobe-stock-511689562-289c16884b7c.jpg"), alt: "Retro black and white portrait", ratio: "3/4" },
          { type: "image", src: stock("adobe-stock-311309061-898900f86959.jpg"), alt: "Portrait on dark background", ratio: "3/4" },
        ],
        caption: "Key visuals — OOH and print",
      },
      { kind: "text", text: "No colour. No props. Twenty minutes of light." },
    ],
    credits: [
      { role: "Art Direction", name: "Elias Marén" },
      { role: "Photography", name: "Inès Vauclair" },
    ],
    layout: "wide",
  },
  {
    id: "p-grotesk-specimen",
    slug: "grotesk-specimen",
    title: "Grotesk Specimen No. 4",
    client: "Kern Foundry",
    year: "2024",
    category: "Typography",
    services: ["Type specimen", "Poster series", "Exhibition"],
    description: "Poster series and exhibition launching a nine-weight neo-grotesk family.",
    overview:
      "Kern Foundry commissioned a specimen for its new neo-grotesk. Instead of a booklet, we produced nine posters — one per weight — each composed from a single word that describes its weight.",
    direction:
      "The posters were hung salon-style in the foundry's Zurich space. Each one is set at a single size, pushing the letterforms to the edges of the sheet.",
    thumbnail: { type: "image", src: stock("adobe-stock-482375066-504997274d25.jpg"), alt: "Black poster frame leaning against dark wall", ratio: "3/2" },
    hero: { type: "image", src: stock("adobe-stock-489835176-9fe4c09676b6.jpg"), alt: "Two poster frames on concrete wall", ratio: "7/5" },
    gallery: [
      {
        kind: "pair",
        media: [
          { type: "image", src: stock("adobe-stock-636185598-070e885ce7e4.jpg"), alt: "Large white poster frame in sunlit room", ratio: "4/5" },
          { type: "image", src: stock("adobe-stock-513644979-468027f36782.jpg"), alt: "Black photo frame on wooden table", ratio: "4/5" },
        ],
        caption: "Installation view — Kern Foundry, Zurich",
      },
    ],
    credits: [],
    layout: "centered",
  },
  {
    id: "p-concrete-poems",
    slug: "concrete-poems",
    title: "Concrete Poems",
    client: "Kunsthalle Basel",
    year: "2024",
    category: "Photography",
    services: ["Photography", "Exhibition graphics", "Catalogue"],
    description: "A photographic study of brutalist interiors for an exhibition on post-war architecture.",
    overview:
      "Commissioned alongside the exhibition 'Raw Material', this series documents twelve brutalist interiors across Switzerland and Germany, photographed in natural light only.",
    direction:
      "Every frame is composed on a strict axis. The catalogue pairs each photograph with the building's section drawing at the same scale.",
    thumbnail: { type: "image", src: stock("adobe-stock-526925886-f4ff50136d07.jpg"), alt: "Square concrete stairwell in black and white", ratio: "1/1" },
    hero: { type: "image", src: stock("adobe-stock-389295176-281f15fdb793.jpg"), alt: "Brutalist concrete ceiling with geometric shadows", ratio: "3/2" },
    gallery: [
      { kind: "text", text: "Twelve buildings. Natural light only. One axis per frame." },
      {
        kind: "pair",
        media: [
          { type: "image", src: stock("adobe-stock-309227639-2bd77eef90d0.jpg"), alt: "Concrete building detail", ratio: "1/1" },
          { type: "image", src: stock("adobe-stock-142311685-fe4a49a3ba18.jpg"), alt: "Modern concrete staircase", ratio: "1/1" },
        ],
      },
    ],
    credits: [],
    layout: "half",
  },
  {
    id: "p-object-theory",
    slug: "object-theory",
    title: "Object Theory",
    client: "Ferrum Goods",
    year: "2023",
    category: "Motion Graphics",
    services: ["Motion identity", "3D direction", "Digital design"],
    description: "Motion identity and launch film built from six primitive shapes.",
    overview:
      "Ferrum Goods makes cast-iron objects for the home. The motion identity reduces the product line to six primitives that assemble, collapse and re-form across launch film, web and social.",
    direction:
      "A neutral studio set, one key light, and movement timed to the weight of iron — slow to start, decisive to land.",
    thumbnail: { type: "image", src: stock("adobe-stock-514362591-0b6a7008826b.jpg"), alt: "Minimal geometric scene for product presentation", ratio: "1/1" },
    hero: { type: "image", src: stock("adobe-stock-430163904-7f652b532ff2.jpg"), alt: "White studio with black floor and spotlight", ratio: "16/9" },
    gallery: [
      { kind: "inset", media: { type: "image", src: stock("adobe-stock-607660761-b82e9155bafa.jpg"), alt: "White round podiums with leaves", ratio: "3/2" }, caption: "Frame 01:12 — assembly sequence" },
      { kind: "full", media: { type: "image", src: stock("adobe-stock-514282907-d23d99860f8f.jpg"), alt: "Empty grey studio background", ratio: "16/9" } },
    ],
    credits: [
      { role: "Direction", name: "Elias Marén" },
      { role: "3D", name: "Studio Forma" },
      { role: "Sound", name: "Nils Arvo" },
    ],
    layout: "half",
  },
]

/** Blank template used by Studio → "Add project". Inherits every template automatically. */
export function blankProject(id: string, slug: string): Project {
  return {
    id,
    slug,
    title: "Untitled Project",
    client: "Client Name",
    year: String(new Date().getFullYear()),
    category: "Category",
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
