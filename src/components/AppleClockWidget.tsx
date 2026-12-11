import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { playClick } from '../lib/sfx'

type WidgetTheme = 'vermilion' | 'oxblood'

const TICKS = Array.from({ length: 60 }, (_, i) => ({
  index: i,
  angle: i * 6,
  isHour: i % 5 === 0,
}))

const FONT_STACK = "'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif"

function getDhakaParts(nowMs: number) {
  // Asia/Dhaka is fixed UTC+6 (no DST)
  const dhakaMs = nowMs + 6 * 3600 * 1000
  const d = new Date(dhakaMs)
  const hours24 = d.getUTCHours()
  const minutes = d.getUTCMinutes()
  const seconds = d.getUTCSeconds() + d.getUTCMilliseconds() / 1000
  const period = hours24 >= 12 ? 'PM' : 'AM'
  const h12 = hours24 % 12 || 12
  const hh = h12 < 10 ? `0${h12}` : String(h12)
  const mm = minutes < 10 ? `0${minutes}` : String(minutes)

  let dateStr = 'Tue, Dec 8'
  try {
    dateStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Dhaka',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(new Date(nowMs))
  } catch {
    // fallback above
  }

  return { hours24, minutes, seconds, timeStr: `${hh}:${mm}`, period, dateStr }
}

/**
 * Tonal Red-Theme Apple iOS / macOS Medium Clock Widget synced live to Asia/Dhaka:
 * - Default: Tonal Deep Vermilion (#C43125 card, #A3241A dial) seamless with #E84133 panel
 * - Click toggle: Deep Oxblood Dark Red (#2B0E0C card, #3D1512 dial, #E84133 accents)
 * - 60fps continuous smooth-sweep hands driven via direct DOM refs (zero React setState per frame)
 */
export function AppleClockWidget() {
  const cardRef = useRef<HTMLButtonElement>(null)
  const hourHandRef = useRef<SVGGElement>(null)
  const minHandRef = useRef<SVGGElement>(null)
  const secHandRef = useRef<SVGGElement>(null)

  const [theme, setTheme] = useState<WidgetTheme>('vermilion')
  const [readout, setReadout] = useState(() => {
    const p = getDhakaParts(Date.now())
    return { timeStr: p.timeStr, period: p.period, dateStr: p.dateStr }
  })

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let lastMinute = -1

    const updateHands = () => {
      const p = getDhakaParts(Date.now())

      if (p.minutes !== lastMinute) {
        lastMinute = p.minutes
        setReadout((prev) =>
          prev.timeStr === p.timeStr && prev.period === p.period && prev.dateStr === p.dateStr
            ? prev
            : { timeStr: p.timeStr, period: p.period, dateStr: p.dateStr }
        )
      }

      const secDeg = p.seconds * 6
      const minDeg = (p.minutes + p.seconds / 60) * 6
      const hourDeg = ((p.hours24 % 12) + p.minutes / 60 + p.seconds / 3600) * 30

      if (hourHandRef.current) {
        hourHandRef.current.style.transform = `rotateZ(${hourDeg.toFixed(2)}deg)`
      }
      if (minHandRef.current) {
        minHandRef.current.style.transform = `rotateZ(${minDeg.toFixed(2)}deg)`
      }
      if (secHandRef.current) {
        secHandRef.current.style.transform = `rotateZ(${secDeg.toFixed(2)}deg)`
      }
    }

    const loop = () => {
      if (document.hidden) {
        rafId = 0
        return
      }
      updateHands()
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const start = () => {
      if (rafId || document.hidden) return
      rafId = window.requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      } else if (!document.hidden) {
        start()
      }
    }

    updateHands()
    if (!prefersReduced) {
      start()
    } else {
      const id = window.setInterval(updateHands, 30000)
      return () => window.clearInterval(id)
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  const handleToggleTheme = () => {
    playClick('detent')
    setTheme((prev) => (prev === 'vermilion' ? 'oxblood' : 'vermilion'))

    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.97 },
        { scale: 1, duration: 0.28, ease: 'power2.out', force3D: true, overwrite: true }
      )
    }
  }

  const isOxblood = theme === 'oxblood'
  const cardBg = isOxblood ? '#2B0E0C' : '#C43125'
  const cardBorder = isOxblood ? '1px solid rgba(255, 224, 218, 0.10)' : '1px solid rgba(255, 240, 236, 0.14)'
  const cardShadow = isOxblood
    ? '0 14px 28px -10px rgba(32, 6, 4, 0.45), inset 0 1px 0 rgba(255, 224, 218, 0.08)'
    : '0 12px 24px -10px rgba(78, 12, 6, 0.34), inset 0 1px 0 rgba(255, 240, 236, 0.16)'

  const dialFace = isOxblood ? '#3D1512' : '#A3241A'
  const ink = '#FAF8F2'
  const hourTick = '#FAF8F2'
  const minTick = isOxblood ? 'rgba(250, 248, 242, 0.28)' : 'rgba(250, 248, 242, 0.36)'
  const secondColor = isOxblood ? '#E84133' : '#FFB4A8'
  const cityColor = isOxblood ? '#E84133' : 'rgba(250, 248, 242, 0.70)'
  const periodColor = isOxblood ? 'rgba(250, 248, 242, 0.72)' : 'rgba(250, 248, 242, 0.78)'
  const dateColor = isOxblood ? 'rgba(250, 248, 242, 0.60)' : 'rgba(250, 248, 242, 0.66)'

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={handleToggleTheme}
      aria-label={`Dhaka Apple clock widget (${isOxblood ? 'Deep Oxblood' : 'Tonal Deep Vermilion'} mode). Click to toggle tonal theme.`}
      title="Click to toggle Deep Vermilion / Oxblood dial"
      className="flex h-[112px] w-full items-center gap-[16px] rounded-[24px] p-[16px] text-left select-none transition-colors duration-250 focus-visible:outline-[#FAF8F2]"
      style={{
        willChange: 'transform',
        backgroundColor: cardBg,
        border: cardBorder,
        boxShadow: cardShadow,
      }}
    >
      {/* Left Column: 80x80 Tonal Crimson Apple Analog Dial */}
      <div className="relative size-[80px] shrink-0">
        <svg viewBox="0 0 80 80" width="80" height="80" className="block">
          <circle cx="40" cy="40" r="39.5" fill={dialFace} />

          {/* 60 perimeter ticks: 12 crisp hour marks + 48 delicate minute ticks */}
          <g>
            {TICKS.map((t) =>
              t.isHour ? (
                <rect
                  key={t.index}
                  x="39.35"
                  y="3"
                  width="1.3"
                  height="4.4"
                  rx="0.65"
                  fill={hourTick}
                  transform={`rotate(${t.angle} 40 40)`}
                />
              ) : (
                <rect
                  key={t.index}
                  x="39.65"
                  y="3"
                  width="0.7"
                  height="2.2"
                  rx="0.35"
                  fill={minTick}
                  transform={`rotate(${t.angle} 40 40)`}
                />
              )
            )}
          </g>

          {/* Inset SF Pro Display cardinal numerals: 12, 3, 6, 9 */}
          <g
            fill={ink}
            fontFamily={FONT_STACK}
            fontSize="9.5"
            fontWeight="600"
            textAnchor="middle"
            dominantBaseline="central"
          >
            <text x="40" y="14.5">12</text>
            <text x="65.5" y="40">3</text>
            <text x="40" y="65.5">6</text>
            <text x="14.5" y="40">9</text>
          </g>

          {/* Apple Watch / iOS Pill Hour Hand */}
          <g
            ref={hourHandRef}
            style={{ transformOrigin: '40px 40px', willChange: 'transform' }}
          >
            <line x1="40" y1="40" x2="40" y2="31" stroke={ink} strokeWidth="1.35" strokeLinecap="round" />
            <rect x="38.2" y="19.5" width="3.6" height="14.5" rx="1.8" fill={ink} />
          </g>

          {/* Apple Watch / iOS Pill Minute Hand */}
          <g
            ref={minHandRef}
            style={{ transformOrigin: '40px 40px', willChange: 'transform' }}
          >
            <line x1="40" y1="40" x2="40" y2="30" stroke={ink} strokeWidth="1.25" strokeLinecap="round" />
            <rect x="38.45" y="10.5" width="3.1" height="22" rx="1.55" fill={ink} />
          </g>

          {/* Continuous Smooth-Sweep Second Hand */}
          <g
            ref={secHandRef}
            style={{ transformOrigin: '40px 40px', willChange: 'transform' }}
          >
            <line
              x1="40"
              y1="47.5"
              x2="40"
              y2="7.5"
              stroke={secondColor}
              strokeWidth="1.05"
              strokeLinecap="round"
            />
          </g>

          {/* Center pin cap */}
          <circle cx="40" cy="40" r="2.6" fill={ink} />
          <circle cx="40" cy="40" r="1.45" fill={secondColor} />
          <circle cx="40" cy="40" r="0.65" fill={dialFace} />
        </svg>
      </div>

      {/* Right Column: Crisp Tonal SF Pro Live Readout */}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <span
          className="text-[10px] font-semibold leading-none tracking-[0.06em] uppercase"
          style={{ color: cityColor }}
        >
          DHAKA
        </span>

        <div className="mt-[4px] flex items-baseline gap-[4px]">
          <span
            className="text-[26px] font-semibold leading-none tracking-[-0.03em] tnum"
            style={{ color: ink }}
          >
            {readout.timeStr}
          </span>
          <span
            className="text-[12px] font-medium leading-none tracking-[-0.01em]"
            style={{ color: periodColor }}
          >
            {readout.period}
          </span>
        </div>

        <span
          className="mt-[4px] truncate text-[11px] font-medium leading-none tracking-[-0.01em] tnum"
          style={{ color: dateColor }}
        >
          {readout.dateStr} · BDT
        </span>
      </div>
    </button>
  )
}
