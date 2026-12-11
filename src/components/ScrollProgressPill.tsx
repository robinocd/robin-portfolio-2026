import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { scrollToTarget } from '../lib/scroll'
import { playClick } from '../lib/sfx'

const RING_R = 5.5
const RING_C = 2 * Math.PI * RING_R

export function ScrollProgressPill() {
  const circleRef = useRef<SVGCircleElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const circle = circleRef.current
    const label = labelRef.current
    if (!circle || !label) return

    let lastPct = -1

    const update = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      )
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const pct = Math.round(ratio * 100)

      circle.style.strokeDashoffset = String(RING_C * (1 - ratio))

      if (pct !== lastPct) {
        lastPct = pct
        label.textContent = `${String(pct).padStart(2, '0')}%`
      }
    }

    update()
    gsap.ticker.add(update)
    window.addEventListener('resize', update, { passive: true })

    return () => {
      gsap.ticker.remove(update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <button
      type="button"
      onClick={() => {
        playClick('tick')
        scrollToTarget(0, 0)
      }}
      title="Page scroll progress — click to return to top"
      aria-label="Scroll progress indicator, click to scroll to top"
      className="inline-flex h-[32px] items-center gap-[8px] rounded-[8px] bg-[#EAE7DE] px-[12px] text-[11.5px] font-medium tracking-[-0.01em] text-[#141412]/80 transition-colors duration-200 hover:text-signal active:scale-[0.97]"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
        className="-rotate-90 shrink-0"
      >
        <circle
          cx="7"
          cy="7"
          r={RING_R}
          stroke="rgba(20, 20, 18, 0.16)"
          strokeWidth="1.5"
        />
        <circle
          ref={circleRef}
          cx="7"
          cy="7"
          r={RING_R}
          stroke="var(--color-signal)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C}
        />
      </svg>
      <span ref={labelRef} className="w-[30px] text-right font-semibold tnum">
        00%
      </span>
    </button>
  )
}
