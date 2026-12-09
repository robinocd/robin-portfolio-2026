import type Lenis from 'lenis'

/** Shared, non-reactive scroll state read inside gsap.ticker loops. */
export const scrollState: { lenis: Lenis | null; velocity: number } = {
  lenis: null,
  velocity: 0,
}

export function scrollToTarget(target: string | HTMLElement | number, offset = -88) {
  const lenis = scrollState.lenis
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (lenis) {
    lenis.scrollTo(target, { offset, immediate: reduce, duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4) })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  }
}
