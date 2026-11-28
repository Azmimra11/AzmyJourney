/**
 * DESIGN SYSTEM → CSS
 * Turns the Studio Design System into one stylesheet scoped to the public site
 * (`html[data-design-site]`, never Studio). Only values the owner actually set
 * are emitted — an untouched design produces an empty stylesheet, so the
 * site's built-in typography, colours and layout stay exactly as they are.
 *
 * Precedence: built-in styles < global roles < individual overrides.
 */
import {
  BASELINE_COLORS,
  BREAKPOINTS,
  EASINGS,
  FALLBACK_STACKS,
  activePalette,
  type ColorKey,
  type DesignSystem,
  type ElementOverride,
  type TypeRole,
  type TypeStyle,
} from "../content/designTypes"
import { maskChild, pageVariants, riseChild } from "../components/motion"

const P = "html[data-design-site]"

/** Where each typography role applies on the public site. */
export const ROLE_SELECTORS: Record<TypeRole, string> = {
  display: '[data-type-role="display"]',
  pageHeading: '[data-type-role="page-heading"]',
  projectTitle: "[data-stack-title]",
  sectionHeading: '[data-type-role="section-heading"]',
  body: '[data-type-role="body"]',
  navigation: '[data-design-id="section:nav"] :is(a, p)',
  buttons: '[data-type-role="button"]',
  captions: '[data-type-role="caption"]',
  metadata: '[data-stack-meta], [data-type-role="metadata"]',
  footer: '[data-design-id="section:footer"] :is(p, a, button)',
}

const px = (v: string) => {
  const n = parseFloat(v)
  return Number.isFinite(n) ? `${n}px` : ""
}
const em = (v: string) => {
  const n = parseFloat(v)
  return Number.isFinite(n) ? `${n}em` : ""
}

export function familyValue(family: string, design: Pick<DesignSystem, "fallback">) {
  if (!family) return ""
  const head = family.startsWith("ui-") ? family : `"${family.replace(/"/g, "")}"`
  return `${head}, ${FALLBACK_STACKS[design.fallback] ?? FALLBACK_STACKS["sans-serif"]}`
}

function decl(entries: [string, string][], important = true) {
  return entries
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}${important ? " !important" : ""};`)
    .join(" ")
}

function typeRules(selector: string, style: TypeStyle, design: DesignSystem): string {
  const out: string[] = []
  const body = decl([
    ["font-family", familyValue(style.family, design)],
    ["font-weight", style.weight],
    ["line-height", style.lineHeight && Number.isFinite(parseFloat(style.lineHeight)) ? String(parseFloat(style.lineHeight)) : ""],
    ["letter-spacing", em(style.letterSpacing)],
    ["text-transform", style.transform],
    ["text-align", style.align],
  ])
  if (body) out.push(`${selector} { ${body} }`)
  for (const bp of BREAKPOINTS) {
    const size = px(style.size[bp.key])
    if (size) out.push(`@media ${bp.media} { ${selector} { font-size: ${size} !important; } }`)
  }
  return out.join("\n")
}

const scoped = (selector: string) =>
  selector
    .split(/,(?![^(]*\))/)
    .map((s) => `${P} ${s.trim()}`)
    .join(", ")

function colorRules(design: DesignSystem): string {
  const palette = activePalette(design)
  if (!palette) return ""
  // Only colours that differ from the current site are written.
  const c = (key: ColorKey) => {
    const v = palette.colors[key]
    return v && v.toLowerCase() !== BASELINE_COLORS[key].toLowerCase() ? v : ""
  }
  const vars: [string, string][] = [
    ["--background", c("bgMain")],
    ["--secondary", c("bgSecondary")],
    ["--muted", c("bgSecondary")],
    ["--card", c("bgCard")],
    ["--popover", c("bgCard")],
    ["--foreground", c("textPrimary")],
    ["--card-foreground", c("textPrimary")],
    ["--popover-foreground", c("textPrimary")],
    ["--secondary-foreground", c("textPrimary")],
    ["--accent-foreground", c("textPrimary")],
    ["--ring", c("textPrimary")],
    ["--muted-foreground", c("textSecondary")],
    ["--primary-foreground", c("textInverted")],
    ["--success", c("accent")],
    ["--primary", c("buttonBg")],
    ["--border", c("border")],
    ["--input", c("border")],
  ]
  const out: string[] = []
  const v = decl(vars, false)
  if (v) out.push(`${P} { ${v} }`)
  if (c("textPrimary") || c("bgMain")) out.push(`${P} body { color: var(--foreground); background-color: var(--background); }`)
  if (c("bgSection")) out.push(`${P} [data-design-section] { background-color: ${c("bgSection")}; }`)
  if (c("bgOverlay")) out.push(`${P} [data-design-id="section:nav"][data-scrolled="true"] { background-color: color-mix(in srgb, ${c("bgOverlay")} 90%, transparent) !important; }`)
  if (c("textMuted")) out.push(`${scoped('[data-type-role="caption"], [data-design-id="section:footer"] .text-muted-foreground')} { color: ${c("textMuted")}; }`)
  if (c("navigation")) out.push(`${scoped('[data-design-id="section:nav"] a')} { color: ${c("navigation")}; }`)
  if (c("buttonText"))
    out.push(`${scoped('[data-type-role="button"]:not([aria-pressed]), [data-type-role="button"][aria-pressed="true"]')} { color: ${c("buttonText")}; }`)
  if (c("link")) out.push(`${P} [data-design-link] { color: ${c("link")}; }`)
  if (c("border"))
    out.push(`${scoped('.border-foreground, [data-design-id="section:nav"][data-scrolled="true"]')} { border-color: ${c("border")}; }`)
  const hover = palette.colors.hover
  if (hover)
    out.push(
      `${scoped('[data-design-id="section:nav"] a:hover, [data-design-link]:hover, [data-type-role="button"]:hover, [data-stack-row] a:hover')} { color: ${hover} !important; opacity: 1 !important; }`,
    )
  return out.join("\n")
}

function layoutRules(design: DesignSystem): string {
  const l = design.layout
  const out: string[] = []
  if (px(l.maxWidth)) out.push(`${scoped('main, [data-design-id="section:nav"] > nav')} { max-width: ${px(l.maxWidth)}; margin-inline: auto; }`)
  if (px(l.pageMargin))
    out.push(
      `@media (min-width: 768px) { ${P} .px-ds-md.md\\:px-\\[20px\\] { padding-left: ${px(l.pageMargin)}; padding-right: ${px(l.pageMargin)}; } ${P} .mx-ds-md.md\\:mx-\\[20px\\] { margin-left: ${px(l.pageMargin)}; margin-right: ${px(l.pageMargin)}; } }`,
    )
  if (px(l.pageMarginMobile))
    out.push(
      `@media (max-width: 767.98px) { ${P} .px-ds-md.md\\:px-\\[20px\\] { padding-left: ${px(l.pageMarginMobile)}; padding-right: ${px(l.pageMarginMobile)}; } ${P} .mx-ds-md.md\\:mx-\\[20px\\] { margin-left: ${px(l.pageMarginMobile)}; margin-right: ${px(l.pageMarginMobile)}; } }`,
    )
  if (px(l.sectionSpacing))
    out.push(`@media (min-width: 768px) { ${P} .pt-ds-2xl.md\\:pt-ds-3xl { padding-top: ${px(l.sectionSpacing)}; } ${P} footer.md\\:mt-ds-3xl { margin-top: ${px(l.sectionSpacing)}; } }`)
  if (px(l.sectionSpacingMobile))
    out.push(`@media (max-width: 767.98px) { ${P} .pt-ds-2xl.md\\:pt-ds-3xl { padding-top: ${px(l.sectionSpacingMobile)}; } ${P} footer.mt-ds-2xl { margin-top: ${px(l.sectionSpacingMobile)}; } }`)
  if (px(l.columnGap)) out.push(`${P} [data-design-section] .grid:not([data-design-id="section:gallery"] .grid) { column-gap: ${px(l.columnGap)}; }`)
  if (px(l.gridGap)) out.push(`${P} [data-design-id="section:gallery"] { row-gap: ${px(l.gridGap)}; } ${P} [data-design-id="section:gallery"] .grid { gap: ${px(l.gridGap)}; }`)
  if (px(l.borderWidth))
    out.push(
      `${scoped("[data-design-section] .border-t, [data-design-section].border-t")} { border-top-width: ${px(l.borderWidth)}; } ${scoped('[data-design-section] .border-b, [data-design-id="section:nav"]')} { border-bottom-width: ${px(l.borderWidth)}; }`,
    )
  if (px(l.radius)) out.push(`${scoped('[data-type-role="button"], .ds-button, .ds-input')} { border-radius: ${px(l.radius)}; }`)
  const img = decl(
    [
      ["border-radius", px(l.imageRadius)],
      ["background-color", l.imageBackground],
      ["border-style", px(l.imageBorderWidth) ? "solid" : ""],
      ["border-width", px(l.imageBorderWidth)],
      ["border-color", px(l.imageBorderWidth) ? l.imageBorderColor || "var(--border)" : ""],
    ],
    false,
  )
  if (img) out.push(`${P} [data-design-image] { ${img} }`)
  return out.join("\n")
}

function motionRules(design: DesignSystem): string {
  const m = design.motion
  const out: string[] = []
  // Images keep their own (per-project / per-image) motion — always excluded.
  const notImage = ":not([data-design-image], [data-design-image] *)"
  const ease = EASINGS.find((e) => e.key === m.easing)?.css
  const base = decl(
    [
      ["transition-duration", m.duration && Number(m.duration) >= 0 ? `${Number(m.duration)}ms` : ""],
      ["transition-timing-function", ease ?? ""],
    ],
    false,
  )
  if (base) out.push(`${P} [class*="transition"]${notImage} { ${base} }`)
  if (m.hoverSpeed && Number(m.hoverSpeed) >= 0)
    out.push(`${P} [class*="transition"][class*="hover:"]${notImage} { transition-duration: ${Number(m.hoverSpeed)}ms; }`)
  if (m.intensity === 0) out.push(`${P} .animate-ping { animation: none; }`)
  return out.join("\n")
}

function overrideRules(design: DesignSystem): string {
  const out: string[] = []
  for (const [id, ov] of Object.entries(design.overrides)) {
    if (ov.mode !== "custom") continue
    const sel = `${P} [data-design-id="${id.replace(/"/g, "")}"]`
    out.push(id.startsWith("section:") ? sectionOverride(sel, ov, design) : elementOverride(sel, ov, design))
  }
  return out.filter(Boolean).join("\n")
}

function elementOverride(sel: string, ov: ElementOverride, design: DesignSystem) {
  const out = [typeRules(sel, ov.style, design)]
  const colors = decl([
    ["color", ov.color],
    ["background-color", ov.background],
    ["border-color", ov.borderColor],
  ])
  if (colors) out.push(`${sel} { ${colors} }`)
  return out.filter(Boolean).join("\n")
}

function sectionOverride(sel: string, ov: ElementOverride, design: DesignSystem) {
  const out: string[] = []
  // Section colours re-scope the tokens, so every child (text, hairlines, sticky rows) follows.
  const vars = decl(
    [
      ["--foreground", ov.color],
      ["color", ov.color],
      ["--muted-foreground", ov.secondaryColor],
      ["--background", ov.background],
      ["background-color", ov.background],
      ["--border", ov.borderColor],
    ],
    false,
  )
  if (vars) out.push(`${sel} { ${vars} }`)
  if (ov.borderColor) out.push(`${sel} .border-foreground, ${sel}.border-foreground { border-color: ${ov.borderColor} !important; }`)
  const family = familyValue(ov.style.family, design)
  if (family) out.push(`${sel}, ${sel} * { font-family: ${family} !important; }`)
  return out.join("\n")
}

/** Full stylesheet for the public site. Empty for an untouched design. */
export function buildDesignCss(design: DesignSystem): string {
  const parts: string[] = []
  const base = familyValue(design.defaultFamily, design)
  if (base) parts.push(`${P} { --ds-font-inter: ${base}; font-family: ${base}; }`)
  parts.push(colorRules(design))
  parts.push(layoutRules(design))
  for (const [role, style] of Object.entries(design.roles) as [TypeRole, TypeStyle][]) {
    parts.push(typeRules(scoped(ROLE_SELECTORS[role]), style, design))
  }
  parts.push(motionRules(design))
  parts.push(overrideRules(design))
  return parts.filter(Boolean).join("\n")
}

/* ─────────────── entrance-motion defaults (Framer variants) ─────────────── */

const BEZIERS: Record<string, [number, number, number, number]> = {
  "expo-out": [0.16, 1, 0.3, 1],
  "quart-out": [0.22, 1, 0.36, 1],
  "ease-in-out": [0.65, 0, 0.35, 1],
  "ease-out": [0, 0, 0.2, 1],
  linear: [0, 0, 1, 1],
}

type Mutable = Record<string, unknown> & { transition?: Record<string, unknown> }
const ORIGINAL = {
  pageInitialY: pageVariants.initial.y,
  pageExitY: pageVariants.exit.y,
  pageEnter: pageVariants.enter.transition.duration,
  pageExit: pageVariants.exit.transition.duration,
  riseY: riseChild.hidden.y,
  rise: riseChild.visible.transition.duration,
  mask: maskChild.visible.transition.duration,
  maskY: maskChild.hidden.y,
  ease: pageVariants.enter.transition.ease,
}
/** Reference duration (ms) of the site's default page transition. */
export const BASE_DURATION_MS = 700

/**
 * Adjust the site's DEFAULT entrance animations (page transitions, staggered
 * rises, mask reveals). Per-project / per-image display motion is untouched.
 */
export function applyMotionDefaults(design: DesignSystem) {
  const m = design.motion
  const factor = m.duration && Number(m.duration) >= 0 ? Number(m.duration) / BASE_DURATION_MS : 1
  const k = Math.max(0, Math.min(2, m.intensity))
  const ease = BEZIERS[m.easing] ?? ORIGINAL.ease
  const enter = pageVariants.enter.transition as Mutable
  const exit = pageVariants.exit.transition as Mutable
  const rise = riseChild.visible.transition as Mutable
  const mask = maskChild.visible.transition as Mutable
  ;(pageVariants.initial as Mutable).y = ORIGINAL.pageInitialY * k
  ;(pageVariants.exit as Mutable).y = ORIGINAL.pageExitY * k
  ;(riseChild.hidden as Mutable).y = ORIGINAL.riseY * k
  ;(maskChild.hidden as Mutable).y = k === 0 ? "0%" : ORIGINAL.maskY
  enter.duration = ORIGINAL.pageEnter * factor
  exit.duration = ORIGINAL.pageExit * factor
  rise.duration = ORIGINAL.rise * factor
  mask.duration = ORIGINAL.mask * factor
  enter.ease = ease
  exit.ease = ease
  rise.ease = ease
  mask.ease = ease
}
