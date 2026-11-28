import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { ease } from "./motion"

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
}

/** Scroll-triggered reveal: restrained opacity + vertical translation. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: reduce ? 0.3 : 0.8, ease, delay }} data-oid="af6e067dd4" data-oid-component-root="true" data-oid-classname-dynamic="true"
    >
      {children}
    </motion.div>
  )
}
