export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return false
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const top = el.getBoundingClientRect().top + window.scrollY - 64
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" })
  return true
}
