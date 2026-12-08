import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { NAV_TABS, type NavTab } from '../data/projects'
import { playClick } from '../lib/sfx'

const NEUTRAL_ANGLE = 0
const DETENT_ANGLES = [-120, -40, 40, 120]

interface RotaryDialProps {
  value: NavTab | null
  onChange: (next: NavTab) => void
}

/**
 * Minimal matte 32x32 hardware rotary selector.
 * Rests in a clean neutral upright position (0deg) while on the Hero (value === null),
 * and cycles Work -> About me -> Playground -> Contact with GSAP back.out(1.6) spring rotation.
 */
export function RotaryDial({ value, onChange }: RotaryDialProps) {
  const knobRef = useRef<HTMLButtonElement>(null)
  const initializedRef = useRef(false)
  const activeIdx = value === null ? -1 : NAV_TABS.findIndex((t) => t.id === value)
  const targetAngle = activeIdx >= 0 ? DETENT_ANGLES[activeIdx] : NEUTRAL_ANGLE

  useEffect(() => {
    const el = knobRef.current
    if (!el) return
    if (!initializedRef.current) {
      gsap.set(el, { rotation: targetAngle, force3D: true })
      initializedRef.current = true
      return
    }
    const tween = gsap.to(el, {
      rotation: targetAngle,
      duration: 0.48,
      ease: 'back.out(1.6)',
      force3D: true,
      overwrite: true,
    })
    return () => {
      tween.kill()
    }
  }, [targetAngle])

  const cycleNext = () => {
    playClick('detent')
    const nextIdx = activeIdx < 0 ? 0 : (activeIdx + 1) % NAV_TABS.length
    onChange(NAV_TABS[nextIdx].id)
  }

  return (
    <button
      ref={knobRef}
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
        willChange: 'transform',
        background: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #EFECE4 60%, #DDD9CE 100%)',
        boxShadow:
          '0 2px 5px rgba(20, 20, 18, 0.14), inset 0 1px 0.5px rgba(255, 255, 255, 0.92), inset 0 -1px 1.5px rgba(20, 20, 18, 0.08)',
      }}
    >
      <span
        className="pointer-events-none absolute inset-[4px] rounded-full"
        style={{ background: 'linear-gradient(145deg, #E8E4DA 0%, #FAF8F2 100%)' }}
      />
      <span
        className="pointer-events-none absolute left-1/2 top-[3.5px] h-[8.5px] w-[2px] -translate-x-1/2 rounded-full transition-colors duration-200"
        style={{ background: activeIdx >= 0 ? '#E84133' : 'rgba(20, 20, 18, 0.45)' }}
      />
    </button>
  )
}
