/**
 * SITE CONTENT — edit personal information, socials and Information page copy here.
 * Nothing in this file is layout; every component reads from it.
 */
import { assetPath } from "../lib/assetPath"

export const site = {
  name: "Elias Marén",
  shortName: "Marén",
  role: "Independent designer & art director",
  location: "Lisbon, Portugal",
  timezone: "WET / GMT+0",
  availability: {
    available: true,
    label: "Available from Jan 2027",
  },
  intro:
    "Multidisciplinary designer and art director building identities, editorial systems and moving images for culture, fashion and independent brands.",
  disciplines: ["Brand Identity", "Art Direction", "Editorial Design", "Typography", "Motion"],
  email: "studio@eliasmaren.com",
  resumeUrl: "https://read.cv/",
  socials: {
    instagram: { label: "Instagram", handle: "@elias.maren", url: "https://www.instagram.com/" },
    linkedin: { label: "LinkedIn", handle: "in/eliasmaren", url: "https://www.linkedin.com/" },
    behance: { label: "Behance", handle: "be/eliasmaren", url: "https://www.behance.net/" },
  },
  portrait: {
    type: "image" as const,
    src: assetPath("mercury-stock/adobe-stock-255796169-8a1545f4eafc.jpg"),
    alt: "Black and white portrait of Elias Marén",
    ratio: "4/5",
  },
}

export const information = {
  statement:
    "I design systems that hold their shape — identities, books and films where typography does the heavy lifting and every image earns its place.",
  background:
    "Trained in graphic design at ECAL Lausanne, I spent six years between studios in Zurich and Amsterdam before setting up an independent practice in 2021. Today I work directly with founders, curators and creative teams, from first sketch to final frame.",
  philosophy:
    "Reduction is not minimalism for its own sake. It is the work of removing everything that does not help an idea land. I look for one strong decision per project, then build a system rigorous enough to carry it across every surface.",
  expertise: [
    "Brand identity & visual systems",
    "Art direction for campaigns",
    "Editorial & book design",
    "Typography & custom lettering",
    "Motion identity & title design",
    "Digital product & web",
    "Photography direction",
  ],
  experience: [
    { years: "2021 — Now", role: "Founder, Independent Practice", place: "Lisbon" },
    { years: "2018 — 2021", role: "Senior Designer, Studio Dumbar", place: "Rotterdam" },
    { years: "2016 — 2018", role: "Designer, Bureau Borsche", place: "Munich" },
    { years: "2015 — 2016", role: "Intern, Pentagram", place: "London" },
  ],
  clients: ["Maison Halden", "Atlas Quarterly", "Ondine Paris", "Kern Foundry", "Kunsthalle Basel", "Ferrum Goods", "MUBI", "Aesop"],
  tools: ["Figma", "Adobe InDesign", "Adobe Illustrator", "Photoshop", "After Effects", "Cinema 4D", "Glyphs", "Webflow"],
  recognition: [
    { year: "2025", title: "Type Directors Club — Certificate of Excellence" },
    { year: "2024", title: "Swiss Design Awards — Nominee" },
    { year: "2023", title: "ADC Europe — Silver, Editorial" },
  ],
}
