/**
 * GLOBAL DESIGN SYSTEM — data model + defaults.
 *
 * Every value is OPTIONAL in practice: an empty string ("") means "keep the
 * site's current built-in style". The defaults are therefore all empty, so
 * introducing the design system changes nothing until the owner edits a value.
 */

export type Breakpoint = "desktop" | "tablet" | "mobile"
export const BREAKPOINTS: { key: Breakpoint; label: string; media: string }[] = [
  { key: "desktop", label: "Desktop", media: "(min-width: 1024px)" },
  { key: "tablet", label: "Tablet", media: "(min-width: 768px) and (max-width: 1023.98px)" },
  { key: "mobile", label: "Mobile", media: "(max-width: 767.98px)" },
]

/* ─────────────── typography ─────────────── */

export const TYPE_ROLES = [
  { key: "display", label: "Display / Hero", hint: "The large name on the homepage hero." },
  { key: "pageHeading", label: "Page headings", hint: "Project page titles and the Information name." },
  { key: "projectTitle", label: "Project titles", hint: "Titles in the Projects index rows." },
  { key: "sectionHeading", label: "Section headings", hint: "Projects, the Contact headline and Information / project section labels." },
  { key: "body", label: "Body text", hint: "Hero intro, Information introduction and project overview text." },
  { key: "navigation", label: "Navigation", hint: "Logo, menu links and availability in the header." },
  { key: "buttons", label: "Buttons", hint: "View and filter buttons, Back to top." },
  { key: "captions", label: "Captions", hint: "Image captions and project descriptions under previews." },
  { key: "metadata", label: "Metadata", hint: "Category, year, client and small uppercase labels." },
  { key: "footer", label: "Footer", hint: "Copyright and footer links." },
] as const

export type TypeRole = (typeof TYPE_ROLES)[number]["key"]

export type TextTransform = "" | "none" | "uppercase" | "lowercase" | "capitalize"
export type TextAlign = "" | "left" | "center" | "right" | "justify"

export type TypeStyle = {
  /** Font family name ("" = current). */
  family: string
  /** CSS font-weight, e.g. "400" ("" = current). */
  weight: string
  /** Font size in px per breakpoint ("" = current). */
  size: Record<Breakpoint, string>
  /** Unitless line height, e.g. "1.2" ("" = current). */
  lineHeight: string
  /** Letter spacing in em, e.g. "-0.02" ("" = current). */
  letterSpacing: string
  transform: TextTransform
  align: TextAlign
}

export const emptyTypeStyle = (): TypeStyle => ({
  family: "",
  weight: "",
  size: { desktop: "", tablet: "", mobile: "" },
  lineHeight: "",
  letterSpacing: "",
  transform: "",
  align: "",
})

export type FontFormat = "woff2" | "woff" | "truetype" | "opentype"

export type FontRecord = {
  id: string
  /** Family name used in CSS (several files can share a family, e.g. Regular + Bold). */
  family: string
  fileName: string
  /** Library reference "media:<id>" — the file itself lives in IndexedDB. */
  file: string
  format: FontFormat
  /** "400", or a range for variable fonts, e.g. "100 900". */
  weight: string
  style: "normal" | "italic"
  size: number
  uploadedAt: string
}

export const FALLBACK_STACKS = {
  "sans-serif": '"Inter", ui-sans-serif, system-ui, sans-serif',
  serif: 'ui-serif, Georgia, "Times New Roman", serif',
  monospace: 'ui-monospace, "SFMono-Regular", Menlo, monospace',
} as const
export type FallbackKey = keyof typeof FALLBACK_STACKS

/** Families that are always available without uploading. */
export const BUILT_IN_FAMILIES = [
  { family: "Inter", label: "Inter (current site font)" },
  { family: "Helvetica Neue", label: "Helvetica Neue (system)" },
  { family: "Georgia", label: "Georgia (system serif)" },
  { family: "ui-monospace", label: "System monospace" },
]

/* ─────────────── colors ─────────────── */

export const COLOR_GROUPS = [
  {
    label: "Backgrounds",
    keys: [
      { key: "bgMain", label: "Main background", hint: "Page canvas, sticky project rows, header." },
      { key: "bgSecondary", label: "Secondary background", hint: "Image placeholders and muted surfaces." },
      { key: "bgSection", label: "Section background", hint: "Hero, Projects, Information, Contact and Footer sections." },
      { key: "bgCard", label: "Card background", hint: "Cards and popovers." },
      { key: "bgOverlay", label: "Overlay background", hint: "Header background after scrolling." },
    ],
  },
  {
    label: "Text",
    keys: [
      { key: "textPrimary", label: "Primary text", hint: "Headings, body and the black hairlines' ink." },
      { key: "textSecondary", label: "Secondary text", hint: "Grey metadata and labels." },
      { key: "textMuted", label: "Muted text", hint: "Captions and footer text." },
      { key: "textInverted", label: "Inverted text", hint: "Text on dark (primary) surfaces." },
    ],
  },
  {
    label: "Interface",
    keys: [
      { key: "accent", label: "Accent", hint: "Availability dot and cursor dot." },
      { key: "navigation", label: "Navigation", hint: "Header logo and menu links." },
      { key: "buttonBg", label: "Button background", hint: "Filled buttons." },
      { key: "buttonText", label: "Button text", hint: "View / filter buttons and Back to top." },
      { key: "link", label: "Links", hint: "Email and social links." },
      { key: "border", label: "Borders", hint: "Hairline dividers." },
      { key: "hover", label: "Hover", hint: "Text colour of links and buttons on hover." },
    ],
  },
] as const

export type ColorKey = (typeof COLOR_GROUPS)[number]["keys"][number]["key"]
export type ColorSet = Record<ColorKey, string>

/** The site's current built-in colours, shown as the value when a palette leaves a colour unset. */
export const BASELINE_COLORS: ColorSet = {
  bgMain: "#ffffff",
  bgSecondary: "#f4f3ef",
  bgSection: "#ffffff",
  bgCard: "#ffffff",
  bgOverlay: "#ffffff",
  textPrimary: "#0a0a0a",
  textSecondary: "#6b6b6b",
  textMuted: "#6b6b6b",
  textInverted: "#ffffff",
  accent: "#206f3d",
  navigation: "#0a0a0a",
  buttonBg: "#0a0a0a",
  buttonText: "#0a0a0a",
  link: "#0a0a0a",
  border: "#0a0a0a",
  hover: "#0a0a0a",
}

const emptyColors = (): ColorSet =>
  Object.fromEntries(Object.keys(BASELINE_COLORS).map((k) => [k, ""])) as ColorSet

export type PalettePreset = "light" | "dark" | "neutral" | "custom"
export type Palette = { id: string; name: string; preset: PalettePreset; colors: ColorSet }

export const PRESET_COLORS: Record<PalettePreset, ColorSet> = {
  // Light = the current site, untouched.
  light: emptyColors(),
  dark: {
    ...emptyColors(),
    bgMain: "#0b0b0b",
    bgSecondary: "#1a1a1a",
    bgCard: "#111111",
    bgOverlay: "#0b0b0b",
    textPrimary: "#f4f4f2",
    textSecondary: "#9a9a96",
    textMuted: "#8a8a86",
    textInverted: "#0b0b0b",
    accent: "#3ddc84",
    navigation: "#f4f4f2",
    buttonBg: "#f4f4f2",
    buttonText: "#f4f4f2",
    link: "#f4f4f2",
    border: "#f4f4f2",
  },
  neutral: {
    ...emptyColors(),
    bgMain: "#f3f0e9",
    bgSecondary: "#e7e2d6",
    bgCard: "#f8f6f1",
    bgOverlay: "#f3f0e9",
    textPrimary: "#1c1a17",
    textSecondary: "#6f6a60",
    textMuted: "#8a8478",
    textInverted: "#f3f0e9",
    accent: "#b5542b",
    navigation: "#1c1a17",
    buttonBg: "#1c1a17",
    buttonText: "#1c1a17",
    link: "#1c1a17",
    border: "#1c1a17",
  },
  custom: emptyColors(),
}

export const defaultPalettes = (): Palette[] => [
  { id: "pal-light", name: "Light", preset: "light", colors: { ...PRESET_COLORS.light } },
  { id: "pal-dark", name: "Dark", preset: "dark", colors: { ...PRESET_COLORS.dark } },
  { id: "pal-neutral", name: "Neutral", preset: "neutral", colors: { ...PRESET_COLORS.neutral } },
  { id: "pal-custom", name: "Custom", preset: "custom", colors: { ...PRESET_COLORS.custom } },
]

/* ─────────────── layout & motion ─────────────── */

export type DesignLayout = {
  /** px, "" = full width (current). */
  maxWidth: string
  pageMargin: string
  pageMarginMobile: string
  /** Space above each section, px. */
  sectionSpacing: string
  sectionSpacingMobile: string
  /** Column gap inside content grids, px. */
  columnGap: string
  /** Gap between gallery images, px. */
  gridGap: string
  borderWidth: string
  /** Corner radius for buttons and fields, px. */
  radius: string
  imageRadius: string
  imageBackground: string
  imageBorderWidth: string
  imageBorderColor: string
}

export const LAYOUT_BASELINE: Record<keyof DesignLayout, string> = {
  maxWidth: "Full width",
  pageMargin: "20",
  pageMarginMobile: "16",
  sectionSpacing: "160",
  sectionSpacingMobile: "80",
  columnGap: "24",
  gridGap: "80",
  borderWidth: "1",
  radius: "0",
  imageRadius: "0",
  imageBackground: "#f4f3ef",
  imageBorderWidth: "0",
  imageBorderColor: "#e6e6e6",
}

export const emptyLayout = (): DesignLayout => ({
  maxWidth: "",
  pageMargin: "",
  pageMarginMobile: "",
  sectionSpacing: "",
  sectionSpacingMobile: "",
  columnGap: "",
  gridGap: "",
  borderWidth: "",
  radius: "",
  imageRadius: "",
  imageBackground: "",
  imageBorderWidth: "",
  imageBorderColor: "",
})

export const EASINGS = [
  { key: "", label: "Current (site default)", css: "", gsap: "" },
  { key: "expo-out", label: "Expo out — editorial", css: "cubic-bezier(0.16, 1, 0.3, 1)", gsap: "expo.out" },
  { key: "quart-out", label: "Quart out — soft", css: "cubic-bezier(0.22, 1, 0.36, 1)", gsap: "power3.out" },
  { key: "ease-in-out", label: "Ease in-out", css: "cubic-bezier(0.65, 0, 0.35, 1)", gsap: "power2.inOut" },
  { key: "ease-out", label: "Ease out", css: "cubic-bezier(0, 0, 0.2, 1)", gsap: "power1.out" },
  { key: "linear", label: "Linear", css: "linear", gsap: "none" },
] as const

export type DesignMotion = {
  /** Default transition / entrance duration in ms ("" = current). */
  duration: string
  /** Key from EASINGS ("" = current). */
  easing: string
  /** Hover transition duration in ms ("" = current). */
  hoverSpeed: string
  /** Global motion intensity, 0 – 2 (1 = current). */
  intensity: number
  /** Scroll animation intensity, 0 – 2 (1 = current). */
  scrollIntensity: number
}

export const emptyMotion = (): DesignMotion => ({ duration: "", easing: "", hoverSpeed: "", intensity: 1, scrollIntensity: 1 })

/* ─────────────── individual overrides ─────────────── */

export type ElementOverride = {
  /** "global" keeps the saved custom values but uses the global style. */
  mode: "global" | "custom"
  style: TypeStyle
  color: string
  secondaryColor: string
  background: string
  borderColor: string
}

export const emptyOverride = (): ElementOverride => ({
  mode: "custom",
  style: emptyTypeStyle(),
  color: "",
  secondaryColor: "",
  background: "",
  borderColor: "",
})

/* ─────────────── document ─────────────── */

export type DesignSnapshot = Omit<DesignSystem, "history">

export type DesignSystem = {
  fonts: FontRecord[]
  /** Site-wide font family ("" = Inter, current). */
  defaultFamily: string
  fallback: FallbackKey
  roles: Record<TypeRole, TypeStyle>
  palettes: Palette[]
  activePaletteId: string
  layout: DesignLayout
  motion: DesignMotion
  overrides: Record<string, ElementOverride>
  /** Previously saved designs (newest first) for "Restore previous design". */
  history: { savedAt: string; design: DesignSnapshot }[]
}

export function defaultDesign(): DesignSystem {
  return {
    fonts: [],
    defaultFamily: "",
    fallback: "sans-serif",
    roles: Object.fromEntries(TYPE_ROLES.map((r) => [r.key, emptyTypeStyle()])) as Record<TypeRole, TypeStyle>,
    palettes: defaultPalettes(),
    activePaletteId: "pal-light",
    layout: emptyLayout(),
    motion: emptyMotion(),
    overrides: {},
    history: [],
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v)
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d)
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d)

function normalizeStyle(raw: unknown): TypeStyle {
  const base = emptyTypeStyle()
  if (!isObj(raw)) return base
  const size = isObj(raw.size) ? raw.size : {}
  return {
    family: str(raw.family),
    weight: str(raw.weight),
    size: { desktop: str(size.desktop), tablet: str(size.tablet), mobile: str(size.mobile) },
    lineHeight: str(raw.lineHeight),
    letterSpacing: str(raw.letterSpacing),
    transform: str(raw.transform) as TextTransform,
    align: str(raw.align) as TextAlign,
  }
}

function normalizeOverride(raw: unknown): ElementOverride {
  const base = emptyOverride()
  if (!isObj(raw)) return base
  return {
    mode: raw.mode === "global" ? "global" : "custom",
    style: normalizeStyle(raw.style),
    color: str(raw.color),
    secondaryColor: str(raw.secondaryColor),
    background: str(raw.background),
    borderColor: str(raw.borderColor),
  }
}

/** Merge stored design data over the defaults (older documents have none). */
export function normalizeDesign(raw: unknown, withHistory = true): DesignSystem {
  const d = defaultDesign()
  if (!isObj(raw)) return d
  const roles = isObj(raw.roles) ? raw.roles : {}
  const palettes = Array.isArray(raw.palettes)
    ? raw.palettes.filter(isObj).map((p, i) => ({
        id: str(p.id, `pal-${i}`),
        name: str(p.name, "Palette"),
        preset: (["light", "dark", "neutral", "custom"].includes(str(p.preset)) ? p.preset : "custom") as PalettePreset,
        colors: { ...emptyColors(), ...(isObj(p.colors) ? (p.colors as Partial<ColorSet>) : {}) },
      }))
    : d.palettes
  const layout = isObj(raw.layout) ? raw.layout : {}
  const motion = isObj(raw.motion) ? raw.motion : {}
  const overrides = isObj(raw.overrides) ? raw.overrides : {}
  const fallback = str(raw.fallback, "sans-serif")
  return {
    fonts: Array.isArray(raw.fonts) ? (raw.fonts.filter(isObj) as unknown as FontRecord[]) : [],
    defaultFamily: str(raw.defaultFamily),
    fallback: (fallback in FALLBACK_STACKS ? fallback : "sans-serif") as FallbackKey,
    roles: Object.fromEntries(TYPE_ROLES.map((r) => [r.key, normalizeStyle(roles[r.key])])) as Record<TypeRole, TypeStyle>,
    palettes: palettes.length ? palettes : d.palettes,
    activePaletteId: str(raw.activePaletteId, d.activePaletteId),
    layout: Object.fromEntries(Object.keys(emptyLayout()).map((k) => [k, str(layout[k])])) as DesignLayout,
    motion: {
      duration: str(motion.duration),
      easing: str(motion.easing),
      hoverSpeed: str(motion.hoverSpeed),
      intensity: num(motion.intensity, 1),
      scrollIntensity: num(motion.scrollIntensity, 1),
    },
    overrides: Object.fromEntries(Object.entries(overrides).map(([k, v]) => [k, normalizeOverride(v)])),
    history:
      withHistory && Array.isArray(raw.history)
        ? raw.history
            .filter(isObj)
            .slice(0, 8)
            .map((h) => ({ savedAt: str(h.savedAt), design: snapshotOf(normalizeDesign(h.design, false)) }))
        : [],
  }
}

export function snapshotOf(design: DesignSystem): DesignSnapshot {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { history, ...rest } = design
  return structuredClone(rest)
}

export function activePalette(design: DesignSystem): Palette | undefined {
  return design.palettes.find((p) => p.id === design.activePaletteId) ?? design.palettes[0]
}
