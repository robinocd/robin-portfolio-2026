import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type Lenis from 'lenis'

/** Shared, non-reactive scroll state read inside gsap.ticker loops. */
export const scrollState: { lenis: Lenis | null; velocity: number } = {
  lenis: null,
  velocity: 0,
}

export interface ScrollNavigateOptions {
  mode?: 'auto' | 'smooth' | 'fade'
}

let jumpGen = 0

export function getHeaderScrollOffset(): number {
  if (typeof window === 'undefined') return -84
  if (window.innerWidth >= 1024) return -84
  const header = document.querySelector('header')
  if (!header) return -116
  const rect = header.getBoundingClientRect()
  return -Math.ceil(rect.height + Math.max(0, rect.top))
}

function resolveTargetScrollY(
  target: string | HTMLElement | number,
  offset: number
): number | null {
  if (typeof target === 'number') return Math.max(0, Math.round(target))
  const el =
    typeof target === 'string'
      ? document.querySelector<HTMLElement>(target)
      : target
  if (!el) return null

  // If the target section is pinned by GSAP ScrollTrigger, land at its exact pin start (e.g. Work card 01)
  const pinTrigger = ScrollTrigger.getAll().find(
    (st) => st.pin && (st.trigger === el || st.pin === el)
  )
  if (pinTrigger && Number.isFinite(pinTrigger.start)) {
    return Math.max(0, Math.round(pinTrigger.start))
  }

  // Fallback: measure static pin-spacer wrapper if present
  const anchor =
    el.parentElement && el.parentElement.classList.contains('pin-spacer')
      ? el.parentElement
      : el
  return Math.max(
    0,
    Math.round(anchor.getBoundingClientRect().top + window.scrollY + offset)
  )
}

function snapScrollTriggers() {
  ScrollTrigger.update()
  ScrollTrigger.getAll().forEach((st) => {
    st.update()
    const scrubTween = st.getTween?.()
    if (scrubTween) scrubTween.progress(1)
  })
  scrollState.velocity = 0
}

export function scrollToTarget(
  target: string | HTMLElement | number,
  offset = -88,
  options: ScrollNavigateOptions = {}
) {
  if (typeof window === 'undefined') return

  const lenis = scrollState.lenis
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const destY = resolveTargetScrollY(target, offset)
  if (destY === null) return

  const distance = Math.abs(destY - window.scrollY)
  if (distance < 12) return

  const mode = options.mode ?? 'auto'
  const shouldFadeJump =
    mode === 'fade' || (mode === 'auto' && distance > window.innerHeight * 1.35)

  if (shouldFadeJump) {
    const gen = ++jumpGen
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('main section')
    )

    const performTeleport = () => {
      if (gen !== jumpGen) return
      if (lenis) {
        lenis.scrollTo(destY, { immediate: true })
      } else {
        window.scrollTo(0, destY)
      }
      snapScrollTriggers()

      window.requestAnimationFrame(() => {
        if (gen !== jumpGen) return
        snapScrollTriggers()
        if (!reduce && sections.length > 0) {
          gsap.to(sections, {
            opacity: 1,
            duration: 0.22,
            ease: 'power2.out',
            clearProps: 'opacity',
          })
        }
      })
    }

    if (reduce || sections.length === 0) {
      performTeleport()
      return
    }

    gsap.killTweensOf(sections, 'opacity')
    gsap.to(sections, {
      opacity: 0,
      duration: 0.12,
      ease: 'power2.in',
      onComplete: performTeleport,
    })
    return
  }

  if (lenis) {
    lenis.scrollTo(destY, {
      immediate: reduce,
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    })
    return
  }

  window.scrollTo({ top: destY, behavior: reduce ? 'auto' : 'smooth' })
}
