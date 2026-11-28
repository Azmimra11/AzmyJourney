import { scrollToTarget } from "../lib/scrollMotion"

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return false
  scrollToTarget(el, { offset: -64 })
  return true
}
