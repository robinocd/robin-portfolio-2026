import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { NAV_TABS, type NavTab } from '../data/projects'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

const MIN_ANGLE = -135
const MAX_ANGLE = 135
const SWEEP_DEG = MAX_ANGLE - MIN_ANGLE

// 17 evenly spaced micro-dots spanning -135deg to +135deg around the 32x32 rotary cap (46x46 frame)
const DOT_COUNT = 17
const DIAL_CENTER = 23
const DOT_RADIUS = 20.2

const PERIMETER_DOTS = Array.from({ length: DOT_COUNT }, (_, i) => {
  const angle = MIN_ANGLE + (i / (DOT_COUNT - 1)) * SWEEP_DEG
  const rad = ((angle - 90) * Math.PI) / 180
  return {
    index: i,
    angle,
    x: Number((DIAL_CENTER + Math.cos(rad) * DOT_RADIUS).toFixed(2)),
    y: Number((DIAL_CENTER + Math.sin(rad) * DOT_RADIUS).toFixed(2)),
  }
})

interface RotaryDialProps {
  value: NavTab | null
  onChange: (next: NavTab) => void
}

function getScrollProgress(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0

  const lenis = scrollState.lenis
  if (lenis && typeof lenis.limit === 'number' && lenis.limit > 0) {
    const raw = lenis.scroll / lenis.limit
    return raw < 0 ? 0 : raw > 1 ? 1 : raw
  }

  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop || document.body.scrollTop || 0
  const maxScroll = Math.max(
    0,
    Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight
  )
  if (maxScroll <= 0) return 0
  const raw = scrollTop / maxScroll
  return raw < 0 ? 0 : raw > 1 ? 1 : raw
}

/**
 * Minimal matte 32x32 hardware rotary dial with a 17-dot progressive #E84133 Signal Red perimeter arc.
 * Directly tracks real page scroll progress (0 -> 1) across -135deg -> +135deg on the GPU
 * via gsap.ticker + passive scroll/resize listeners (zero React setState on scroll).
 */
export function RotaryDial({ value, onChange }: RotaryDialProps) {
  const rotorRef = useRef<HTMLSpanElement>(null)
  const pointerRef = useRef<HTMLSpanElement>(null)
  const dotRefs = useRef<(SVGCircleElement | null)[]>([])
  const activeIdx = value === null ? -1 : NAV_TABS.findIndex((t) => t.id === value)

  useEffect(() => {
    const rotorEl = rotorRef.current
    if (!rotorEl) return

    let lastAppliedAngle = Number.NaN
    let lastLitCount = -1
    let lastPointerLit: boolean | null = null

    // Clear any stale inline color styles so CSS theme variables always govern dot & pointer colors
    for (let i = 0; i < DOT_COUNT; i++) {
      const dotEl = dotRefs.current[i]
      if (dotEl) dotEl.style.fill = ''
    }
    if (pointerRef.current) {
      pointerRef.current.style.backgroundColor = ''
    }

    const syncFromScroll = () => {
      const progress = getScrollProgress()
      const nextAngle = MIN_ANGLE + progress * SWEEP_DEG

      if (Math.abs(nextAngle - lastAppliedAngle) >= 0.05 || Number.isNaN(lastAppliedAngle)) {
        lastAppliedAngle = nextAngle
        rotorEl.style.transform = `rotate(${nextAngle.toFixed(2)}deg) translateZ(0)`
      }

      const litCount =
        progress <= 0.002
          ? 0
          : Math.min(DOT_COUNT, Math.floor(progress * (DOT_COUNT - 1) + 0.001) + 1)

      if (litCount !== lastLitCount) {
        lastLitCount = litCount
        for (let i = 0; i < DOT_COUNT; i++) {
          const dotEl = dotRefs.current[i]
          if (dotEl) {
            dotEl.setAttribute('data-lit', i < litCount ? 'true' : 'false')
          }
        }
      }

      const pointerLit = litCount > 0
      if (pointerRef.current && pointerLit !== lastPointerLit) {
        lastPointerLit = pointerLit
        pointerRef.current.setAttribute('data-lit', pointerLit ? 'true' : 'false')
      }
    }

    // Immediate initial calibration
    syncFromScroll()

    // Lockstep with App's Lenis ticker + passive native scroll/resize
    gsap.ticker.add(syncFromScroll)
    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })

    return () => {
      gsap.ticker.remove(syncFromScroll)
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
    }
  }, [])

  const cycleNext = () => {
    playClick('detent')
    const nextIdx = activeIdx < 0 ? 0 : (activeIdx + 1) % NAV_TABS.length
    onChange(NAV_TABS[nextIdx].id)
  }

  return (
    <div className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center select-none">
      {/* Clean 17-dot circular arc filling progressively in #E84133 Signal Red on scroll */}
      <svg
        width="46"
        height="46"
        viewBox="0 0 46 46"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-visible"
      >
        {PERIMETER_DOTS.map((dot) => (
          <circle
            key={dot.index}
            ref={(el) => {
              dotRefs.current[dot.index] = el
            }}
            cx={dot.x}
            cy={dot.y}
            r="1.1"
            data-lit="false"
            className="rotary-dot"
          />
        ))}
      </svg>

      {/* Tactile 32x32 matte hardware rotary cap */}
      <button
        type="button"
        onClick={cycleNext}
        title="Cycle navigation tab"
        aria-label={
          activeIdx >= 0
            ? `Navigation rotary selector: ${NAV_TABS[activeIdx].label}. Click to cycle.`
            : 'Navigation rotary selector: Neutral. Click to select Work.'
        }
        className="relative size-[32px] shrink-0 rounded-full transition-transform duration-150 active:scale-[0.95]"
        style={{
          background: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #EFECE4 60%, #DDD9CE 100%)',
          boxShadow:
            '0 2px 5px rgba(20, 20, 18, 0.14), inset 0 1px 0.5px rgba(255, 255, 255, 0.92), inset 0 -1px 1.5px rgba(20, 20, 18, 0.08)',
        }}
      >
        <span
          className="pointer-events-none absolute inset-[4px] block rounded-full"
          style={{ background: 'linear-gradient(145deg, #E8E4DA 0%, #FAF8F2 100%)' }}
        />
        <span
          ref={rotorRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block rounded-full"
          style={{
            willChange: 'transform',
            transformOrigin: '50% 50%',
          }}
        >
          <span
            ref={pointerRef}
            data-lit="false"
            className="rotary-pointer pointer-events-none absolute left-1/2 top-[3.5px] block h-[8.5px] w-[2px] -translate-x-1/2 rounded-full"
          />
        </span>
      </button>
    </div>
  )
}
