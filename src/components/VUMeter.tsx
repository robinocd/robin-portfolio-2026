import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

const TICKS = [-42, -28, -14, 0, 14, 28, 42]

/**
 * Braun / Teenage Engineering inspired minimalist flat recessed VU-Meter:
 * 64x32px warm matte #EAE7DE face, ultra-fine hairlines, crisp #E84133 needle
 * driven via direct DOM ref (rotateZ), plus live 00–99 numeric scroll velocity readout.
 */
export function VUMeter() {
  const needleRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const impulseRef = useRef(0)

  useEffect(() => {
    const needle = needleRef.current
    const readout = readoutRef.current
    if (!needle) return

    let currentAngle = -42
    let angularVel = 0
    let lastRenderedAngle = -999
    let lastReadout = -1

    needle.style.transform = 'rotateZ(-42deg)'
    if (readout) readout.textContent = '00'

    const tick = () => {
      const rawVel = Math.abs(scrollState.velocity)
      const targetNorm = Math.min(1, Math.log1p(rawVel * 0.14) / Math.log1p(8.5))

      if (impulseRef.current > 0.002) {
        impulseRef.current *= 0.86
      } else {
        impulseRef.current = 0
      }

      const combined = Math.min(1, Math.max(targetNorm, impulseRef.current))
      const targetAngle = -42 + combined * 84

      const stiffness = combined > (currentAngle + 42) / 84 ? 0.24 : 0.11
      const damping = 0.72
      angularVel = (angularVel + (targetAngle - currentAngle) * stiffness) * damping
      currentAngle += angularVel

      if (currentAngle < -42) {
        currentAngle = -42
        angularVel = 0
      } else if (currentAngle > 42) {
        currentAngle = 42
        angularVel *= -0.25
      }

      if (Math.abs(currentAngle - lastRenderedAngle) > 0.05) {
        needle.style.transform = `rotateZ(${currentAngle.toFixed(2)}deg)`
        lastRenderedAngle = currentAngle
      }

      if (readout) {
        const numeric = Math.max(0, Math.min(99, Math.round(((currentAngle + 42) / 84) * 99)))
        if (numeric !== lastReadout) {
          lastReadout = numeric
          readout.textContent = numeric < 10 ? `0${numeric}` : String(numeric)
        }
      }
    }

    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
    }
  }, [])

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => {
          impulseRef.current = 0.85
          playClick('tick')
        }}
        title="Scroll velocity meter — click to flick needle"
        aria-label="Scroll velocity VU meter"
        className="relative h-[32px] w-[64px] shrink-0 overflow-hidden rounded-[6px] bg-[#EAE7DE] transition-transform duration-150 active:scale-[0.97]"
        style={{ boxShadow: 'inset 0 1px 2px rgba(20, 20, 18, 0.07)' }}
      >
        <svg viewBox="0 0 64 32" className="h-full w-full select-none">
          {/* Ultra-fine curved scale arc */}
          <path
            d="M 10 23 A 25 25 0 0 1 54 23"
            fill="none"
            stroke="rgba(20, 20, 18, 0.22)"
            strokeWidth="0.75"
          />
          {/* Peak segment hairline in Signal Red */}
          <path
            d="M 42 11 A 25 25 0 0 1 54 23"
            fill="none"
            stroke="var(--color-signal)"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          {TICKS.map((deg, idx) => {
            const rad = ((deg - 90) * Math.PI) / 180
            const cx = 32
            const cy = 34
            const major = idx % 2 === 0
            const r1 = 22.5
            const r2 = major ? 26 : 24.5
            return (
              <line
                key={deg}
                x1={cx + Math.cos(rad) * r1}
                y1={cy + Math.sin(rad) * r1}
                x2={cx + Math.cos(rad) * r2}
                y2={cy + Math.sin(rad) * r2}
                stroke={deg >= 28 ? 'var(--color-signal)' : 'rgba(20, 20, 18, 0.34)'}
                strokeWidth={major ? 0.9 : 0.65}
              />
            )
          })}
        </svg>

        {/* Crisp #E84133 GPU needle */}
        <div
          ref={needleRef}
          className="pointer-events-none absolute bottom-[-3px] left-1/2 -ml-[0.75px] h-[25px] w-[1.5px] rounded-full bg-signal transition-colors duration-300"
          style={{ transformOrigin: '50% 100%', willChange: 'transform' }}
        />

        {/* Recessed pivot dot */}
        <div className="pointer-events-none absolute bottom-[-4px] left-1/2 h-[8px] w-[10px] -translate-x-1/2 rounded-t-full bg-[#141412]/75" />
      </button>

      {/* Subtle live numeric velocity readout (00–99) */}
      <span
        ref={readoutRef}
        aria-hidden="true"
        className="w-[18px] text-[11px] font-medium tracking-[-0.01em] text-[#141412]/42 tnum select-none"
      >
        00
      </span>
    </div>
  )
}
