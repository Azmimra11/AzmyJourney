/**
 * HEADLINE FIELDS — independent text + typography for the two large headings.
 *  - `profile.mainHeadline`         → Projects page (homepage hero) only.
 *  - `profile.introductionHeadline` → Information page introduction only.
 * `null` style values mean "use the existing design".
 */
import type { CSSProperties } from "react"

export type HeadlineAlign = "default" | "left" | "center" | "right"

export type HeadlineStyle = {
  visible: boolean
  /** Desktop font size in px. Scales down fluidly on smaller screens. */
  fontSize: number | null
  weight: number | null
  /** Letter spacing in em, e.g. -0.06. */
  letterSpacing: number | null
  lineHeight: number | null
  align: HeadlineAlign
}

export const defaultHeadlineStyle = (): HeadlineStyle => ({
  visible: true,
  fontSize: null,
  weight: null,
  letterSpacing: null,
  lineHeight: null,
  align: "default",
})

const num = (v: unknown, min: number, max: number): number | null =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : null

export function normalizeHeadlineStyle(raw: unknown): HeadlineStyle {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}
  const align = r.align
  return {
    visible: typeof r.visible === "boolean" ? r.visible : true,
    fontSize: num(r.fontSize, 12, 400),
    weight: num(r.weight, 100, 900),
    letterSpacing: num(r.letterSpacing, -0.2, 0.5),
    lineHeight: num(r.lineHeight, 0.6, 2),
    align: align === "left" || align === "center" || align === "right" ? align : "default",
  }
}

/** Fluid size: reaches `px` on wide screens, shrinks with the viewport, never below ~44px. */
export function fluidSize(px: number) {
  const min = Math.min(px, 44)
  return `clamp(${min}px, ${(px / 16).toFixed(3)}vw, ${px}px)`
}

/**
 * Inline style for a headline. `base` holds the design defaults that must be
 * applied inline (e.g. the hero's size and alignment); everything else falls
 * back to the element's existing classes.
 */
export function headlineCss(style: HeadlineStyle, base: { fontSize?: number; align?: Exclude<HeadlineAlign, "default"> } = {}): CSSProperties {
  const css: CSSProperties = { overflowWrap: "break-word", textWrap: "balance" } as CSSProperties
  const size = style.fontSize ?? base.fontSize
  if (size) css.fontSize = fluidSize(size)
  if (style.weight) css.fontWeight = style.weight
  if (style.letterSpacing !== null) css.letterSpacing = `${style.letterSpacing}em`
  if (style.lineHeight) css.lineHeight = style.lineHeight
  const align = style.align === "default" ? base.align : style.align
  if (align) css.textAlign = align
  return css
}
