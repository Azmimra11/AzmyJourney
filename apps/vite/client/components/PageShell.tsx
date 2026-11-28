import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"
import { pageVariants } from "./motion"
import { requestScrollRefresh } from "../lib/scrollMotion"

/** Wraps each route: fade + vertical movement on enter / exit. */
export function PageShell({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      variants={reduce ? undefined : pageVariants}
      initial={reduce ? { opacity: 0 } : "initial"}
      animate={reduce ? { opacity: 1 } : "enter"}
      exit={reduce ? { opacity: 0 } : "exit"}
      onAnimationComplete={(definition) => {
        // Re-measure scroll scenes once the page has settled into place.
        if (definition === "enter" || reduce) requestScrollRefresh(0)
      }} data-oid="1310f6386d" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true" data-oid-callsite-editable="true"
    >
      <main className="min-h-screen bg-background pt-[56px] md:pt-[66px]" data-oid="92d3d3dc44" data-oid-callsite-deletable="true" data-oid-callsite-editable="true">{children}</main>
    </motion.div>
  )
}
