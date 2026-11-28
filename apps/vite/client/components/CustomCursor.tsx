import { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

/**
 * Contextual cursor label. Any element with `data-cursor="Label"` shows a
 * small pill following the pointer. Only on fine pointers (no touch).
 */
export function CustomCursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 })
  const [label, setLabel] = useState<string | null>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)")
    setEnabled(mq.matches)
    if (!mq.matches) return
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]")
      setLabel(target?.dataset.cursor ?? null)
    }
    const onLeave = () => setLabel(null)
    window.addEventListener("pointermove", onMove)
    document.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("pointerleave", onLeave)
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{ x: sx, y: sy }} data-oid="0c6d5c1869" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-style-dynamic="x,y"
    >
      <div
        data-active={label !== null}
        className="flex origin-top-left translate-x-[14px] translate-y-[14px] scale-50 items-center gap-ds-sm bg-foreground px-ds-sm py-ds-xs opacity-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[active=true]:scale-100 data-[active=true]:opacity-100" data-oid="4412920526"
      >
        <span className="h-[6px] w-[6px] rounded-full bg-success" data-oid="71f39219f1" />
        <span className="whitespace-nowrap text-label uppercase text-background" data-oid="4474ad3e7d">{label ?? "View"}</span>
      </div>
    </motion.div>
  )
}
