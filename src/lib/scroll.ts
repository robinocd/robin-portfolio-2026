import type Lenis from 'lenis'

/** Shared, non-reactive scroll state read inside gsap.ticker loops. */
export const scrollState: { lenis: Lenis | null; velocity: number } = {
  lenis: null,
  velocity: 0,
}

export function scrollToTarget(target: string | HTMLElement | number, offset = -88) {
  const lenis = scrollState.lenis
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 4) })
    return
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: 'smooth' })
  }
}
