import { useRef, type ReactNode } from "react"
import { gsap, SCRUB, useScrollMotion } from "../lib/scrollMotion"

type RevealProps = {
  children: ReactNode
  className?: string
  /** Staggers the scroll range (not a timer): higher values finish later in the scroll. */
  delay?: number
}

/**
 * Scroll-linked reveal: opacity + vertical translation scrubbed to scroll
 * position. Plays forward when scrolling down, rewinds when scrolling up.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useScrollMotion(ref, ({ root, intensity }) => {
    const lag = Math.round(delay * 100 * intensity)
    gsap.fromTo(
      root,
      { opacity: 0, y: 64 * intensity },
      {
        opacity: 1,
        y: 0,
        ease: "power2.out",
        scrollTrigger: {
          trigger: root,
          start: `top+=${lag} bottom`,
          end: `top+=${lag} ${intensity < 0.5 ? 85 : 68}%`,
          scrub: SCRUB,
          invalidateOnRefresh: true,
        },
      },
    )
  }, [delay])

  return (
    <div ref={ref} className={className} data-oid="709e08e065" data-oid-component-root="true" data-oid-classname-dynamic="true">
      {children}
    </div>
  )
}
