/** Project validation + id/slug helpers shared by the CMS store and Studio. */
import { z } from "zod"
import type { Project } from "./projects"

const mediaSchema = z.object({
  type: z.enum(["image", "video"]),
  src: z.string(),
  alt: z.string().default(""),
  ratio: z.string().default("16/9"),
  poster: z.string().optional(),
  fit: z.enum(["cover", "contain"]).optional(),
  display: z.any().optional(),
}).passthrough()

const gallerySchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("full"), media: mediaSchema, caption: z.string().optional() }).passthrough(),
  z.object({ kind: z.literal("inset"), media: mediaSchema, caption: z.string().optional() }).passthrough(),
  z.object({ kind: z.literal("pair"), media: z.tuple([mediaSchema, mediaSchema]), caption: z.string().optional() }).passthrough(),
  z.object({ kind: z.literal("text"), text: z.string() }).passthrough(),
])

const projectSchema = z.object({
  id: z.string().optional(),
  // An empty slug is repaired from the title below instead of rejecting the whole collection.
  slug: z.string().default(""),
  title: z.string(),
  subtitle: z.string().optional(),
  categories: z.array(z.string()).optional(),
  roles: z.array(z.string()).optional(),
  client: z.string().default(""),
  year: z.string().default(""),
  category: z.string().default(""),
  services: z.array(z.string()).default([]),
  description: z.string().default(""),
  overview: z.string().default(""),
  direction: z.string().default(""),
  thumbnail: mediaSchema,
  hero: mediaSchema,
  gallery: z.array(gallerySchema).default([]),
  credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
  videoUrl: z.string().optional(),
  externalUrl: z.string().optional(),
  hidden: z.boolean().optional(),
  // Per-project image display & motion settings — normalised by resolveDisplay() at render time.
  display: z.any().optional(),
  layout: z.enum(["auto", "full", "wide", "narrow", "half", "centered"]).catch("auto"),
}).passthrough()

const collectionSchema = z.array(projectSchema)

export function newId(prefix = "p") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Validate unknown data (storage / imported file) into a clean collection. */
export function parseCollection(raw: unknown): Project[] {
  const list = Array.isArray(raw) ? raw : (raw as { projects?: unknown })?.projects
  const parsed = collectionSchema.parse(list)
  const seen = new Set<string>()
  return parsed.map((p) => {
    let slug = slugify(p.slug) || slugify(p.title) || "project"
    while (seen.has(slug)) slug = `${slug}-2`
    seen.add(slug)
    return { ...p, slug, id: p.id || newId() } as Project
  })
}
