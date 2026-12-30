import type Lenis from "lenis"

let lenis: Lenis | null = null
let locks = 0

export const setLenis = (instance: Lenis | null) => {
  lenis = instance
  if (instance && locks > 0) instance.stop()
}

export const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY

export function scrollToY(y: number, options: { immediate?: boolean; onComplete?: () => void } = {}) {
  const top = Math.max(0, Math.round(y))
  if (!lenis) {
    window.scrollTo({ top, behavior: "instant" })
    options.onComplete?.()
    return
  }
  const distance = Math.abs(top - window.scrollY) / window.innerHeight
  lenis.scrollTo(top, {
    immediate: options.immediate,
    force: true,
    duration: Math.min(2.4, 0.9 + distance * 0.12),
    easing: (p) => (p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2),
    onComplete: options.onComplete
  })
}

/** Holds the page still (loader, open menu). Returns the release; safe to call twice. */
export function lockScroll() {
  locks += 1
  lenis?.stop()
  document.documentElement.dataset.locked = ""
  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks > 0) return
    delete document.documentElement.dataset.locked
    lenis?.start()
  }
}
