export const ease = [0.22, 1, 0.36, 1] as const

export const pageVariants = {
  initial: { opacity: 0, y: 24 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.5, ease } },
}

export const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
}

export const riseChild = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
}

export const maskChild = {
  hidden: { y: "105%" },
  visible: { y: "0%", transition: { duration: 0.9, ease } },
}
