import type Lenis from 'lenis'

/** Shared, non-reactive scroll state read inside gsap.ticker loops. */
export const scrollState: { lenis: Lenis | null; velocity: number } = {
  lenis: null,
  velocity: 0,
}

export function getHeaderScrollOffset(): number {
  if (typeof window === 'undefined') return -84
  if (window.innerWidth >= 1024) return -84
  const header = document.querySelector('header')
  if (!header) return -116
  const rect = header.getBoundingClientRect()
  return -Math.ceil(rect.height + Math.max(0, rect.top))
}

export function scrollToTarget(target: string | HTMLElement | number, offset = -88) {
  const lenis = scrollState.lenis
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis) {
    lenis.scrollTo(target, {
      offset,
      immediate: reduce,
      duration: 1.05,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' })
  }
}
