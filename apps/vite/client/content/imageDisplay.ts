/**
 * PER-PROJECT IMAGE DISPLAY & MOTION SETTINGS
 * Stored on each project as `display` (optional). Projects without settings keep
 * the site's default reveal animation, so nothing changes until you choose a mode.
 */

export type DisplayMode = "static" | "motion"
export type DisplayFit = "contain" | "cover" | "custom"
export type MotionEasing = "sine.inOut" | "power1.out" | "power2.out" | "none"
export type MotionPreset = "very-subtle" | "subtle" | "moderate" | "custom"

export type MotionSettings = {
  preset: MotionPreset
  /** Overall multiplier for every movement (0 – 1). */
  intensity: number
  /** Parallax travel, % of frame height (0 – 6). */
  scroll: number
  /** Zoom-out on scroll, % (0 – 12). */
  zoom: number
  /** Extra vertical drift in px (0 – 60). */
  vertical: number
  /** Scroll smoothing in seconds (0.2 – 2) — how long the image takes to catch up. */
  duration: number
  easing: MotionEasing
}

export type ImageDisplay = {
  mode: DisplayMode
  fit: DisplayFit
  /** Focal point, 0 – 100 (%). */
  focusX: number
  focusY: number
  /** Manual scale for "custom" fit (1 – 2). */
  scale: number
  motion: MotionSettings
}

export const MOTION_PRESETS: Record<Exclude<MotionPreset, "custom">, Omit<MotionSettings, "preset">> = {
  "very-subtle": { intensity: 0.6, scroll: 1.5, zoom: 3, vertical: 10, duration: 1, easing: "sine.inOut" },
  subtle: { intensity: 0.8, scroll: 2.5, zoom: 5, vertical: 20, duration: 0.8, easing: "power1.out" },
  moderate: { intensity: 1, scroll: 4, zoom: 8, vertical: 36, duration: 0.6, easing: "power2.out" },
}

export const DEFAULT_DISPLAY: ImageDisplay = {
  mode: "static",
  fit: "cover",
  focusX: 50,
  focusY: 50,
  scale: 1,
  motion: { preset: "very-subtle", ...MOTION_PRESETS["very-subtle"] },
}

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" && Number.isFinite(v) ? v : fallback
  return Math.min(max, Math.max(min, n))
}

/** Fill in defaults + clamp everything, so stored or imported data can never produce extreme motion. */
export function resolveDisplay(raw: Partial<ImageDisplay> | undefined): ImageDisplay {
  const d = raw ?? {}
  const m: Partial<MotionSettings> = d.motion ?? {}
  const base = DEFAULT_DISPLAY
  return {
    mode: d.mode === "motion" ? "motion" : "static",
    fit: d.fit === "contain" || d.fit === "custom" ? d.fit : "cover",
    focusX: clamp(d.focusX, 0, 100, 50),
    focusY: clamp(d.focusY, 0, 100, 50),
    scale: clamp(d.scale, 1, 2, 1),
    motion: {
      preset: (["very-subtle", "subtle", "moderate", "custom"] as const).includes(m.preset as MotionPreset) ? (m.preset as MotionPreset) : "very-subtle",
      intensity: clamp(m.intensity, 0, 1, base.motion.intensity),
      scroll: clamp(m.scroll, 0, 6, base.motion.scroll),
      zoom: clamp(m.zoom, 0, 12, base.motion.zoom),
      vertical: clamp(m.vertical, 0, 60, base.motion.vertical),
      duration: clamp(m.duration, 0.2, 2, base.motion.duration),
      easing: (["sine.inOut", "power1.out", "power2.out", "none"] as const).includes(m.easing as MotionEasing) ? (m.easing as MotionEasing) : "sine.inOut",
    },
  }
}

/** Frame height classes for the public Projects page (literal strings for Tailwind). */
export const STATIC_FULLSCREEN_FRAME = "h-[calc(100svh-56px)] md:h-[calc(100svh-66px)]"
