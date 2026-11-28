/**
 * PROFILE CONTENT — the single source for the Information page.
 * Source of truth: "Azmi's Resume 2026 - Graphic Design" (PDF).
 * Edit text, add/remove experience or skills, or swap the portrait here —
 * the page and its animations read everything from this object.
 */
import type { MediaAsset } from "./projects"

export type ExperienceItem = { position: string; organization: string; date: string }
export type ContactItem = { label: string; value: string; href: string; external?: boolean }

export const profile = {
  name: "Azmi Ramadhan",
  firstName: "Azmi",
  lastName: "Ramadhan",
  identity: "Multidisciplinary Designer",
  location: "Bandung, Indonesia",
  age: "22 Years old",

  introduction:
    "Based in Bandung, I am a dedicated multidisciplinary designer with a strong passion for continuous learning across the creative industry. I approach design as an evolving discipline—constantly refining my skills across graphic design, video, motion, and photography. My goal is to collaborate thoughtfully and deliver visual solutions that are not only aesthetically pleasing, but also functional, meaningful, and impactful for every project I take on.",

  /**
   * PORTRAIT — replace with the resume portrait.
   * Put the file in `apps/vite/public/profile/` (e.g. `azmi-portrait.jpg`) and set
   * `src: "profile/azmi-portrait.jpg"`. A full https URL also works.
   * `ratio` matches the resume photo; use "auto" to measure the file instead.
   */
  portrait: {
    type: "image",
    src: "",
    alt: "Portrait of Azmi Ramadhan",
    ratio: "3/4",
  } as MediaAsset,

  education: {
    program: "Visual Communication Design",
    institution: "Institut Teknologi Nasional Bandung",
    period: "2022–2026",
  },

  experience: [
    { position: "Gaffer & Graphic Design", organization: "50:50 Production (Derana Short Movie)", date: "September 2022" },
    { position: "Sound Recordist", organization: "Stodios Picture (Cessa Webseries)", date: "October 2023" },
    { position: "Part-time Social Media Specialist", organization: "Jijou Coffee and Social", date: "December 2023 – May 2024" },
    { position: "Freelance Graphic Design", organization: "Mother K-MOM", date: "November 2024" },
    { position: "Researcher on BIOPHYS SPRING 2025", organization: "24th International Workshop for Young Scientist", date: "May 2025" },
    { position: "Graphic Design (Intern)", organization: "Kasa Heritage Jakarta", date: "June 2025 – February 2026" },
    { position: "Typedesign Contributor", organization: "Goodwheel Studio", date: "January 2026 – November 2026" },
  ] as ExperienceItem[],

  skills: ["Branding", "Editorial", "Digital Imaging", "Motion", "Photography", "Videography", "Typedesign"],

  contactInvitation: "Have a project, a brief or an idea in mind? Let’s talk.",

  contacts: [
    { label: "Email", value: "Muhammadazmi538@gmail.com", href: "mailto:Muhammadazmi538@gmail.com" },
    { label: "Instagram", value: "@azmimraa", href: "https://instagram.com/azmimraa", external: true },
    { label: "GitHub", value: "Azmimra11", href: "https://github.com/Azmimra11", external: true },
    { label: "Behance", value: "Azmi Ramadhan", href: "https://www.behance.net/gallery/257860855/Creative-Journey-2026", external: true },
    { label: "Phone", value: "+62 895-3515-81241", href: "tel:+62895351581241" },
  ] as ContactItem[],
}
