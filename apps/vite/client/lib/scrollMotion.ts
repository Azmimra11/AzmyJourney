/**
 * SCROLL MOTION ENGINE
 *
 * One place that owns scroll-linked motion for the whole site:
 *  - Lenis smooth scrolling (wheel only; touch keeps native scrolling) driven by
 *    the GSAP ticker and synchronised with ScrollTrigger.
 *  - `useScrollMotion` — scoped, auto-cleaned, responsive ScrollTrigger scenes.
 *    Every scene is scrubbed (tied to scroll position), so it plays forwards when
 *    scrolling down and rewinds exactly when scrolling up.
 *  - A smoothed scroll-velocity signal (`--scroll-velocity`, 0 → 1) that media
 *    layers read for a subtle, readable speed response.
 * prefers-reduced-motion disables smoothing, scenes and velocity: content stays static.
 */
import { useLayoutEffect, useSyncExternalStore, type DependencyList, type RefObject } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }

/** Scrub smoothing (seconds). Short enough to stay responsive on fast scrolls. */
export const SCRUB = 0.6

let lenis: Lenis | null = null
let started = false

export function getLenis() {
  return lenis
}

const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Start smooth scrolling + velocity tracking once. Returns a cleanup function. */
export function startScrollEngine() {
  if (started || typeof window === "undefined") return () => undefined
  started = true
  const reduce = prefersReduced()
  const root = document.documentElement
  root.style.scrollBehavior = "auto"

  let tick: ((time: number) => void) | null = null
  if (!reduce) {
    lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
    })
    lenis.on("scroll", ScrollTrigger.update)
    tick = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }

  // Velocity signal — clamped and smoothed so fast flicks never flicker.
  const proxy = { v: 0 }
  const write = () => root.style.setProperty("--scroll-velocity", proxy.v.toFixed(3))
  const velocityTrigger = reduce
    ? null
    : ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const target = Math.min(Math.abs(self.getVelocity()) / 3500, 1)
          gsap.to(proxy, {
            v: target,
            duration: 0.35,
            ease: "power2.out",
            overwrite: true,
            onUpdate: write,
            onComplete: () => {
              gsap.to(proxy, { v: 0, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: write })
            },
          })
        },
      })

  return () => {
    velocityTrigger?.kill()
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
    started = false
  }
}

/** Scroll to a position or element, through Lenis when it is active. */
export function scrollToTarget(target: number | HTMLElement, opts: { offset?: number; immediate?: boolean } = {}) {
  const { offset = 0, immediate = false } = opts
  if (lenis) {
    lenis.scrollTo(target, { offset, immediate, force: true, duration: 1.2 })
    return
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top, behavior: immediate || prefersReduced() ? "auto" : "smooth" })
}

let refreshTimer = 0
/** Debounced ScrollTrigger.refresh — call after layout changes (route enter, measured media). */
export function requestScrollRefresh(delay = 80) {
  if (typeof window === "undefined") return
  window.clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), delay)
}

/* ─────────────── global motion default (Studio → Design System) ─────────────── */

let globalScale = 1
let globalVersion = 0
const globalListeners = new Set<() => void>()

/**
 * Multiplier for every *default* scroll scene (1 = current). Scenes that opt out
 * with `{ global: false }` — per-project / per-image display settings — ignore it.
 */
export function setGlobalScrollScale(value: number) {
  const next = Math.max(0, Math.min(2, Number.isFinite(value) ? value : 1))
  if (next === globalScale) return
  globalScale = next
  globalVersion++
  globalListeners.forEach((l) => l())
  requestScrollRefresh(120)
}

function useGlobalScrollVersion(enabled: boolean) {
  const version = useSyncExternalStore(
    (l) => {
      globalListeners.add(l)
      return () => globalListeners.delete(l)
    },
    () => globalVersion,
    () => globalVersion,
  )
  return enabled ? version : 0
}

export type ScrollMotionContext = {
  root: HTMLElement
  /** 1 on desktop, reduced on tablet, minimal on mobile. Multiply distances by it. */
  intensity: number
  isDesktop: boolean
  isTablet: boolean
  isMobile: boolean
}

/**
 * Build scrubbed ScrollTrigger scenes scoped to `ref`. Scenes are rebuilt per
 * breakpoint (desktop / tablet / mobile), skipped entirely for reduced motion,
 * and fully reverted on unmount — inline styles are restored.
 */
export function useScrollMotion<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: (ctx: ScrollMotionContext) => void,
  deps: DependencyList = [],
  options: { global?: boolean } = {},
) {
  const useGlobal = options.global !== false
  const version = useGlobalScrollVersion(useGlobal)
  useLayoutEffect(() => {
    const scale = useGlobal ? globalScale : 1
    const root = ref.current
    if (!root) return
    const mm = gsap.matchMedia(root)
    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isTablet: "(min-width: 768px) and (max-width: 1023.98px)",
        isMobile: "(max-width: 767.98px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const c = context.conditions as Record<string, boolean>
        if (c.reduce) return
        setup({
          root,
          intensity: (c.isDesktop ? 1 : c.isTablet ? 0.6 : 0.35) * scale,
          isDesktop: c.isDesktop,
          isTablet: c.isTablet,
          isMobile: c.isMobile,
        })
      },
    )
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])
}
