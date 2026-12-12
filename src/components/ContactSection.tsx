import { useEffect, useRef, useState } from 'react'
import { site } from '../data/projects'
import { playClick, playKeycapSpringSound } from '../lib/sfx'
import { useLanguage } from '../context/LanguageContext'

function RobinMonogramIcon() {
  // Symbolic dial/switch mark echoing "R" on Robin's signature #E84133 red tile
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-[56px] w-[56px] shrink-0 select-none sm:h-[64px] sm:w-[64px]"
    >
      <defs>
        <linearGradient id="contactRedTileGrad" x1="10" y1="4" x2="54" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F45A4A" />
          <stop offset="52%" stopColor="#E84133" />
          <stop offset="100%" stopColor="#C42B1E" />
        </linearGradient>

        <linearGradient id="contactRedTileRimGrad" x1="32" y1="2" x2="32" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(80,10,5,0.45)" />
        </linearGradient>

        <linearGradient id="contactMarkFillGrad" x1="18" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FAF8F2" />
          <stop offset="100%" stopColor="#ECE7DC" />
        </linearGradient>

        <filter id="contactMarkShadow" x="-20%" y="-20%" width="145%" height="150%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.0" floodColor="#6E140D" floodOpacity="0.45" />
        </filter>

        <clipPath id="contactRedTileClip">
          <rect x="2" y="2" width="60" height="60" rx="15.5" />
        </clipPath>
      </defs>

      <g clipPath="url(#contactRedTileClip)">
        <rect x="2" y="2" width="60" height="60" rx="15.5" fill="url(#contactRedTileGrad)" />
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="15.5"
          fill="none"
          stroke="url(#contactRedTileRimGrad)"
          strokeWidth="1.6"
        />

        <g filter="url(#contactMarkShadow)">
          <rect
            x="17.5"
            y="15.5"
            width="4.4"
            height="33"
            rx="2.2"
            fill="url(#contactMarkFillGrad)"
          />

          <circle
            cx="33.5"
            cy="24.5"
            r="8.8"
            stroke="url(#contactMarkFillGrad)"
            strokeWidth="4.2"
          />

          <circle cx="33.5" cy="24.5" r="2.1" fill="#232320" />

          <path
            d="M 33.5 33.3 L 45.2 48.2"
            stroke="url(#contactMarkFillGrad)"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  )
}

const DOCK_MICRO_GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 128 128' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='128' height='128' filter='url(%23n)' opacity='0.42'/%3E%3C/svg%3E")`

function DotMatrixCat({ copied }: { copied: boolean }) {
  const fill = copied ? '#E84133' : '#171715'

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[28px] w-[32px] shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 28 24"
        className="h-[26px] w-[32px] overflow-visible transition-colors duration-150"
      >
        {/* Tail wagging smoothly in place */}
        <g
          className="dot-cat-tail-wag"
          style={{
            transformOrigin: '18px 16px',
            animationDuration: '1.4s',
          }}
        >
          <path
            d="M17.8 16.4 C21.8 16.2, 23.8 13.3, 22.8 10.1 C22.2 8.2, 20.6 8.5, 20.5 10.1 C20.4 11.5, 21.8 12.1, 23.4 11.2"
            fill="none"
            stroke={fill}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* Plump, clean black cat body & head */}
        <path
          d="M7.6 9.6 L6.5 5.4 L10.1 7.6 C11.3 7.1, 12.7 7.1, 13.9 7.6 L17.5 5.4 L16.4 9.6 C18.3 11.0, 19.2 13.5, 18.8 16.2 C18.5 18.4, 16.5 19.6, 12.8 19.6 C8.8 19.6, 7.0 18.3, 6.8 16.0 C6.6 13.3, 7.0 11.0, 7.6 9.6 Z"
          fill={fill}
        />

        {/* Expressive round eyes */}
        <circle cx="10.4" cy="11.9" r="1.45" fill="#F9F9F7" />
        <circle cx="14.2" cy="11.9" r="1.45" fill="#F9F9F7" />
        <circle cx="10.5" cy="12.0" r="0.68" fill={fill} />
        <circle cx="14.3" cy="12.0" r="0.68" fill={fill} />

        {/* Subtle nose & whiskers */}
        <circle cx="12.3" cy="13.3" r="0.6" fill="#F9F9F7" />
        <path
          d="M7.2 13.2 L4.5 12.7 M7.2 14.2 L4.6 14.6 M17.4 13.2 L20.1 12.7 M17.4 14.2 L20.0 14.6"
          stroke={fill}
          strokeWidth="0.95"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

function ContactHardwareDock({
  copied,
  email,
  isJa,
  onCopyEmail,
  onScrollTop,
}: {
  copied: boolean
  email: string
  isJa: boolean
  onCopyEmail: () => void
  onScrollTop: () => void
}) {
  const [copyPressed, setCopyPressed] = useState(false)
  const [copyHovered, setCopyHovered] = useState(false)
  const [topHovered, setTopHovered] = useState(false)
  const [topPressed, setTopPressed] = useState(false)

  const playTactileKey = () => {
    try {
      playKeycapSpringSound('press')
    } catch {
      try {
        playClick('tick')
      } catch {
        // Respect audio state safely
      }
    }
  }

  const handleCopyPress = () => {
    playTactileKey()
    onCopyEmail()
  }

  const handleTopPress = () => {
    playTactileKey()
    onScrollTop()
  }

  return (
    <div className="mt-[32px] w-full max-w-[384px] select-none">
      {/* Slim Precision-Milled Aluminum-Porcelain Hardware Tray */}
      <div
        className="relative rounded-[24px] p-[8px]"
        style={{
          background: 'linear-gradient(180deg, #F3F3F0 0%, #E8E8E4 100%)',
          border: '1px solid rgba(20, 20, 18, 0.085)',
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.94), inset 0 -1px 1.5px rgba(20, 20, 18, 0.08), 0 12px 28px -12px rgba(20, 20, 18, 0.15), 0 2px 6px rgba(20, 20, 18, 0.05)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[24px] opacity-[0.04] mix-blend-multiply"
          style={{ backgroundImage: DOCK_MICRO_GRAIN, backgroundSize: '96px 96px' }}
        />

        {/* Single Recessed Milled Key Channel */}
        <div
          className="relative flex items-center gap-[4px] rounded-[16px] p-[4px]"
          style={{
            background: '#D4CFC4',
            boxShadow:
              'inset 0 1.5px 3.5px rgba(20, 20, 18, 0.16), 0 1px 0 rgba(255, 255, 255, 0.86)',
          }}
        >
          {/* KEY 1: Sculpted 3D Tactile Porcelain "Get in touch" Copy Keycap */}
          <button
            type="button"
            onClick={handleCopyPress}
            onPointerEnter={() => setCopyHovered(true)}
            onPointerDown={() => setCopyPressed(true)}
            onPointerUp={() => setCopyPressed(false)}
            onPointerLeave={() => {
              setCopyHovered(false)
              setCopyPressed(false)
            }}
            aria-label={`Copy email address ${email}`}
            title={isJa ? 'メールアドレスをコピー' : `Copy ${email}`}
            className="group relative flex h-[56px] min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-[12px] px-[16px] text-left transition-all duration-150 ease-out outline-none hover:scale-[0.985] active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-[#E84133]"
            style={{
              transform: copyPressed
                ? 'scale(0.975)'
                : copyHovered
                  ? 'scale(0.985)'
                  : undefined,
              background: copyHovered || copyPressed
                ? 'linear-gradient(175deg, #FBFBF9 0%, #F3F3F0 46%, #E9E9E5 88%, #E0E0DB 100%)'
                : 'linear-gradient(175deg, #FFFFFF 0%, #F9F9F7 44%, #F0F0EC 88%, #E6E6E1 100%)',
              boxShadow:
                copyPressed
                  ? '0 2px 0 #C4C4BE, 0 3px 6px rgba(20, 20, 18, 0.14), inset 0 3px 6px rgba(20, 20, 18, 0.16), inset 0 0 0 1px rgba(255, 255, 255, 0.78)'
                  : copyHovered
                    ? '0 3px 0 #CECEC8, 0 5px 11px rgba(20, 20, 18, 0.14), inset 0 2px 5px rgba(20, 20, 18, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.85)'
                    : '0 4px 0 #CECEC8, 0 7px 14px rgba(20, 20, 18, 0.14), inset 0 1.5px 1px #FFFFFF, inset 0 -2px 4px rgba(20, 20, 18, 0.06)',
              border: '1px solid rgba(20, 20, 18, 0.10)',
            }}
          >
            {/* Subtle Sculpted Concave Keycap Dish */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4px] rounded-[8px]"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 45%, rgba(20, 20, 18, 0.025) 0%, rgba(255, 255, 255, 0.36) 72%, rgba(255, 255, 255, 0.72) 100%)',
                boxShadow:
                  'inset 0 1.5px 3px rgba(20, 20, 18, 0.06), inset 0 -1px 2px rgba(255, 255, 255, 0.9)',
              }}
            />

            <span className="relative z-10 inline-flex items-center gap-[8px]">
                <DotMatrixCat copied={copied} />
                <span
                  role="status"
                  aria-live="polite"
                  className="truncate text-[14px] font-semibold tracking-[-0.02em] transition-colors duration-150"
                  style={{ color: copied ? '#E84133' : '#1D1D1B' }}
                >
                  {copied
                    ? isJa
                      ? 'コピー済 ✓'
                      : 'Copied'
                    : isJa
                      ? 'お問い合わせ'
                      : 'Get in touch'}
                </span>
              </span>
          </button>

          {/* Subtle Milled Hardware Divider */}
          <span
            aria-hidden="true"
            className="h-[24px] w-[1px] shrink-0 bg-[#141412]/[0.10]"
          />

          {/* KEY 3: Anodized Matte Obsidian Return-to-Top Keycap */}
          <button
            type="button"
            onClick={handleTopPress}
            onPointerEnter={() => setTopHovered(true)}
            onPointerLeave={() => {
              setTopHovered(false)
              setTopPressed(false)
            }}
            onPointerDown={() => setTopPressed(true)}
            onPointerUp={() => setTopPressed(false)}
            aria-label={isJa ? 'トップへ戻る' : 'Return to top'}
            title={isJa ? 'トップへ戻る' : 'Return to top'}
            className="group relative flex h-[56px] w-[80px] shrink-0 cursor-pointer items-center justify-center gap-[4px] overflow-hidden rounded-[12px] pr-[4px] transition-all duration-100 ease-out outline-none focus-visible:ring-2 focus-visible:ring-[#E84133] sm:w-[88px]"
            style={{
              transform: topPressed ? 'translateY(2px)' : 'translateY(0px)',
              background:
                'linear-gradient(180deg, #2D2D31 0%, #1E1E22 58%, #151518 100%)',
              boxShadow: topPressed
                ? '0 0.5px 0 #09090B, inset 0 2px 4px rgba(0, 0, 0, 0.78)'
                : '0 2.5px 0 #0A0A0C, 0 5px 10px rgba(10, 10, 12, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
              style={{ backgroundImage: DOCK_MICRO_GRAIN, backgroundSize: '84px 84px' }}
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-[2.5px] h-[16px] w-[2.5px] -translate-y-1/2 rounded-full"
              style={{
                background:
                  'linear-gradient(180deg, #65D44B 0%, #65D44B 20%, #FACC15 20%, #FACC15 40%, #F97316 40%, #F97316 60%, #EC4899 60%, #EC4899 80%, #3B82F6 80%, #3B82F6 100%)',
              }}
            />

            <svg
              viewBox="0 0 18 18"
              fill="none"
              className="relative z-10 h-[14px] w-[14px] transition-all duration-150"
              style={{
                color: topHovered ? '#FAF9F5' : 'rgba(255, 255, 255, 0.58)',
                transform: topHovered ? 'translateY(-1.5px)' : 'translateY(0)',
              }}
            >
              <path
                d="M9 14.2V4.2M9 4.2L4.8 8.4M9 4.2L13.2 8.4"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              className="relative z-10 text-[12px] font-medium tracking-[-0.02em] transition-colors duration-150"
              style={{
                color: topHovered ? '#FAF9F5' : 'rgba(255, 255, 255, 0.54)',
              }}
            >
              {isJa ? 'トップ' : 'top'}
            </span>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[3.5px] left-1/2 h-[2.5px] w-[2.5px] -translate-x-1/2 rounded-full transition-all duration-200"
              style={{
                background: topHovered || topPressed ? '#E84133' : 'rgba(255, 255, 255, 0.14)',
                boxShadow: topHovered || topPressed ? '0 0 6px rgba(232, 65, 51, 0.95)' : 'none',
              }}
            />
          </button>
        </div>
      </div>
    </div>
  )
}

type BirdPhase = 'waiting' | 'flying-in' | 'perched' | 'flying-out'

interface BirdState {
  phase: BirdPhase
  timer: number
  duration: number
  perchT: number
  facing: 1 | -1
  x: number
  y: number
  startX: number
  startY: number
  ctrlX: number
  ctrlY: number
  endX: number
  endY: number
  flapPhase: number
  hopOffset: number
  nextActionTime: number
  headLookingBack: boolean
}

const BIRD_SLOTS = [
  { baseT: 0.24, initialDelay: 0.45, isRobin: false },
  { baseT: 0.53, initialDelay: 2.1, isRobin: true },
  { baseT: 0.77, initialDelay: 4.3, isRobin: false },
] as const

// Dynamically builds organic curved wing SVG paths from flap value (-1 = high upstroke, +1 = deep downstroke)
function buildWingPath(flap: number, isBack: boolean): string {
  const sx = isBack ? 20.5 : 19.2
  const sy = isBack ? 15.6 : 16.5

  // Tip sweeps cleanly from high above the back to deep below the belly
  const tipX = (isBack ? 12.2 : 10.0) + flap * (isBack ? 1.8 : 2.6)
  const tipY = 15.2 + flap * (isBack ? 11.4 : 13.4)

  // Leading-edge arc bends naturally into the airflow
  const leadCx = (sx + tipX) * 0.5 + (isBack ? 2.4 : 3.2)
  const leadCy = (sy + tipY) * 0.5 - (1 - Math.abs(flap)) * 2.2 - (flap < 0 ? 1.8 : -1.2)

  // Trailing-edge feather sweep
  const rootBackX = isBack ? 14.4 : 13.4
  const rootBackY = isBack ? 17.8 : 18.6
  const trailCx = (tipX + rootBackX) * 0.5 - 1.6
  const trailCy = (tipY + rootBackY) * 0.5 + (flap < 0 ? 2.6 : -2.0)

  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${leadCx.toFixed(1)} ${leadCy.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${trailCx.toFixed(1)} ${trailCy.toFixed(1)} ${rootBackX.toFixed(1)} ${rootBackY.toFixed(1)} Z`
}

function HangingCableWithBirds() {
  const containerRef = useRef<HTMLDivElement>(null)
  const cableStageRef = useRef<HTMLDivElement>(null)
  const mainPathRef = useRef<SVGPathElement>(null)
  const sheenPathRef = useRef<SVGPathElement>(null)
  const shadowPathRef = useRef<SVGPathElement>(null)

  const birdWrapRefs = useRef<Array<HTMLDivElement | null>>([null, null, null])
  const birdFlyingGroupRefs = useRef<Array<SVGGElement | null>>([null, null, null])
  const birdPerchedGroupRefs = useRef<Array<SVGGElement | null>>([null, null, null])
  const birdBackWingRefs = useRef<Array<SVGPathElement | null>>([null, null, null])
  const birdFrontWingRefs = useRef<Array<SVGPathElement | null>>([null, null, null])
  const birdLandingFeetRefs = useRef<Array<SVGPathElement | null>>([null, null, null])

  const REST_Y = 66
  const REST_CY = 98

  const cableRef = useRef({
    cx: 500,
    cy: REST_CY,
    targetCx: 500,
    targetCy: REST_CY,
    vx: 0,
    vy: 0,
  })

  const mouseRef = useRef({
    active: false,
    xSvg: 500,
    ySvg: 0,
  })

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const getCablePoint = (t: number, cx: number, cy: number) => {
      const omt = 1 - t
      const x = 2 * omt * t * cx + t * t * 1000
      const y = omt * omt * REST_Y + 2 * omt * t * cy + t * t * REST_Y
      return { x, y }
    }

    const birds: BirdState[] = BIRD_SLOTS.map((slot, idx) => ({
      phase: prefersReduced ? 'perched' : 'waiting',
      timer: 0,
      duration: slot.initialDelay,
      perchT: slot.baseT,
      facing: idx === 2 ? -1 : 1,
      x: slot.baseT * 1000,
      y: REST_Y,
      startX: -50,
      startY: 8,
      ctrlX: 200,
      ctrlY: 20,
      endX: 1050,
      endY: -20,
      flapPhase: idx * 2.1,
      hopOffset: 0,
      nextActionTime: 1.4 + idx * 0.9,
      headLookingBack: false,
    }))

    const launchBirdIn = (bird: BirdState, slotBaseT: number) => {
      const fromLeft = Math.random() > 0.45
      const t = Math.max(0.15, Math.min(0.85, slotBaseT + (Math.random() - 0.5) * 0.1))
      const cab = cableRef.current
      const perch = getCablePoint(t, cab.cx, cab.cy)

      bird.phase = 'flying-in'
      bird.timer = 0
      bird.duration = 1.65 + Math.random() * 0.45
      bird.perchT = t
      bird.facing = fromLeft ? 1 : -1
      bird.startX = fromLeft ? -48 : 1048
      bird.startY = 6 + Math.random() * 20
      bird.endX = perch.x
      bird.endY = perch.y
      bird.ctrlX = (bird.startX + perch.x) * 0.5
      bird.ctrlY = Math.min(bird.startY, perch.y) - (26 + Math.random() * 18)
      bird.hopOffset = 0
      bird.headLookingBack = false
    }

    const launchBirdOut = (bird: BirdState, fast = false) => {
      const goRight = Math.random() > 0.5
      bird.phase = 'flying-out'
      bird.timer = 0
      bird.duration = fast ? 1.15 + Math.random() * 0.3 : 1.55 + Math.random() * 0.45
      bird.facing = goRight ? 1 : -1
      bird.startX = bird.x
      bird.startY = bird.y
      bird.endX = goRight ? 1065 : -65
      bird.endY = -24 - Math.random() * 16
      bird.ctrlX = (bird.startX + bird.endX) * 0.5
      bird.ctrlY = bird.startY - (38 + Math.random() * 22)
      bird.hopOffset = 0

      // Gentle physical push on cable during takeoff
      cableRef.current.vy += fast ? 2.2 : 1.4
    }

    let rafId = 0
    let lastTs = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000))
      lastTs = now

      // 1. Cable spring physics
      const cab = cableRef.current
      const stiffness = 0.14
      const damping = 0.82
      cab.vx = (cab.vx + (cab.targetCx - cab.cx) * stiffness) * damping
      cab.vy = (cab.vy + (cab.targetCy - cab.cy) * stiffness) * damping
      cab.cx += cab.vx
      cab.cy += cab.vy

      const d = `M 0 ${REST_Y} Q ${cab.cx.toFixed(2)} ${cab.cy.toFixed(2)} 1000 ${REST_Y}`
      const dSheen = `M 0 ${REST_Y - 0.9} Q ${cab.cx.toFixed(2)} ${(cab.cy - 0.9).toFixed(2)} 1000 ${REST_Y - 0.9}`
      const shadowCy = REST_CY + (cab.cy - REST_CY) * 0.55 + 11
      const dShadow = `M 0 ${REST_Y + 6} Q ${cab.cx.toFixed(2)} ${shadowCy.toFixed(2)} 1000 ${REST_Y + 6}`

      mainPathRef.current?.setAttribute('d', d)
      sheenPathRef.current?.setAttribute('d', dSheen)
      shadowPathRef.current?.setAttribute('d', dShadow)

      // 2. Bird flight & perching loop
      const mouse = mouseRef.current
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i]
        const wrapEl = birdWrapRefs.current[i]
        const flyEl = birdFlyingGroupRefs.current[i]
        const perchEl = birdPerchedGroupRefs.current[i]
        const backWingEl = birdBackWingRefs.current[i]
        const frontWingEl = birdFrontWingRefs.current[i]
        const feetEl = birdLandingFeetRefs.current[i]
        if (!wrapEl || !flyEl || !perchEl) continue

        if (prefersReduced) {
          const p = getCablePoint(b.perchT, cab.cx, cab.cy)
          flyEl.style.display = 'none'
          perchEl.style.display = 'inline'
          wrapEl.style.opacity = '1'
          wrapEl.style.left = `${(p.x / 1000) * 100}%`
          wrapEl.style.top = `${p.y + 1}px`
          wrapEl.style.transform = `translate(-50%, -100%) scaleX(${b.facing})`
          continue
        }

        b.timer += dt

        if (b.phase === 'waiting') {
          wrapEl.style.opacity = '0'
          if (b.timer >= b.duration) {
            launchBirdIn(b, BIRD_SLOTS[i].baseT)
          }
          continue
        }

        if (b.phase === 'flying-in') {
          flyEl.style.display = 'inline'
          perchEl.style.display = 'none'

          const raw = Math.min(1, b.timer / b.duration)
          const u = 1 - Math.pow(1 - raw, 2.15)
          const liveTarget = getCablePoint(b.perchT, cab.cx, cab.cy)
          const omt = 1 - u
          b.x = omt * omt * b.startX + 2 * omt * u * b.ctrlX + u * u * liveTarget.x
          b.y = omt * omt * b.startY + 2 * omt * u * b.ctrlY + u * u * liveTarget.y

          // Real wingbeat speed: crisp steady beats, then rapid braking flutter right before landing
          const flapSpeed = raw > 0.78 ? 38 : 24
          b.flapPhase += dt * flapSpeed

          const frontFlap = Math.sin(b.flapPhase)
          const backFlap = Math.sin(b.flapPhase - 0.35)
          // Subtle upward body lift during downstroke
          const liftBob = -frontFlap * 1.9

          // Natural pitch: glides slightly nose-forward, then flares upright to brake onto wire
          const pitchDeg = raw > 0.76 ? -((raw - 0.76) / 0.24) * 20 : 5 * (1 - raw)
          const opacity = Math.min(1, raw * 4.5)

          if (frontWingEl) frontWingEl.setAttribute('d', buildWingPath(frontFlap, false))
          if (backWingEl) backWingEl.setAttribute('d', buildWingPath(backFlap, true))
          if (feetEl) feetEl.style.opacity = raw > 0.82 ? '1' : '0'

          wrapEl.style.opacity = opacity.toFixed(2)
          wrapEl.style.left = `${(b.x / 1000) * 100}%`
          wrapEl.style.top = `${b.y + 1 + liftBob}px`
          wrapEl.style.transform = `translate(-50%, -100%) scaleX(${b.facing}) rotate(${pitchDeg.toFixed(1)}deg)`

          if (raw >= 1) {
            b.phase = 'perched'
            b.timer = 0
            b.duration = 4.8 + Math.random() * 4.4
            b.nextActionTime = 1.2 + Math.random() * 1.6
            cab.vy += 2.7
          }
          continue
        }

        if (b.phase === 'perched') {
          flyEl.style.display = 'none'
          perchEl.style.display = 'inline'

          const livePoint = getCablePoint(b.perchT, cab.cx, cab.cy)
          b.x = livePoint.x
          b.y = livePoint.y

          // Subtle natural perched life (turn around or tiny hop on the wire)
          if (b.timer >= b.nextActionTime) {
            b.nextActionTime = b.timer + 1.5 + Math.random() * 2.0
            const roll = Math.random()
            if (roll < 0.48) {
              b.facing = b.facing === 1 ? -1 : 1
              b.hopOffset = -3.2
              cab.vy += 0.6
            } else if (roll < 0.78) {
              b.hopOffset = -2.2
            }
          }

          b.hopOffset += (0 - b.hopOffset) * Math.min(1, dt * 15)

          // Startle smoothly when cursor approaches this bird
          if (mouse.active) {
            const dx = mouse.xSvg - b.x
            const dy = mouse.ySvg - (b.y - 12)
            if (Math.hypot(dx * 0.8, dy * 1.5) < 64) {
              launchBirdOut(b, true)
              continue
            }
          }

          wrapEl.style.opacity = '1'
          wrapEl.style.left = `${(b.x / 1000) * 100}%`
          wrapEl.style.top = `${b.y + 1 + b.hopOffset}px`
          wrapEl.style.transform = `translate(-50%, -100%) scaleX(${b.facing})`

          if (b.timer >= b.duration) {
            launchBirdOut(b, false)
          }
          continue
        }

        if (b.phase === 'flying-out') {
          flyEl.style.display = 'inline'
          perchEl.style.display = 'none'

          const raw = Math.min(1, b.timer / b.duration)
          const u = Math.pow(raw, 1.4)
          const omt = 1 - u
          b.x = omt * omt * b.startX + 2 * omt * u * b.ctrlX + u * u * b.endX
          b.y = omt * omt * b.startY + 2 * omt * u * b.ctrlY + u * u * b.endY

          // Strong quick wingbeats on climbing takeoff
          b.flapPhase += dt * 32
          const frontFlap = Math.sin(b.flapPhase)
          const backFlap = Math.sin(b.flapPhase - 0.35)
          const liftBob = -frontFlap * 2.0
          const pitchDeg = -18 + raw * 6
          const opacity = raw > 0.78 ? Math.max(0, 1 - (raw - 0.78) / 0.22) : 1

          if (frontWingEl) frontWingEl.setAttribute('d', buildWingPath(frontFlap, false))
          if (backWingEl) backWingEl.setAttribute('d', buildWingPath(backFlap, true))
          if (feetEl) feetEl.style.opacity = raw < 0.14 ? '1' : '0'

          wrapEl.style.opacity = opacity.toFixed(2)
          wrapEl.style.left = `${(b.x / 1000) * 100}%`
          wrapEl.style.top = `${b.y + 1 + liftBob}px`
          wrapEl.style.transform = `translate(-50%, -100%) scaleX(${b.facing}) rotate(${pitchDeg.toFixed(1)}deg)`

          if (raw >= 1) {
            b.phase = 'waiting'
            b.timer = 0
            b.duration = 2.4 + Math.random() * 3.8
          }
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cableStageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return

    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))

    mouseRef.current.active = true
    mouseRef.current.xSvg = relX * 1000
    mouseRef.current.ySvg = relY * 128

    if (relY > 0.36) {
      cableRef.current.targetCx = 160 + relX * 680
      cableRef.current.targetCy = Math.max(74, Math.min(118, relY * 128))
    } else {
      cableRef.current.targetCx = 500
      cableRef.current.targetCy = REST_CY
    }
  }

  const handleMouseLeave = () => {
    mouseRef.current.active = false
    cableRef.current.targetCx = 500
    cableRef.current.targetCy = REST_CY
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="relative mx-auto h-[128px] w-full max-w-[1216px] select-none px-[16px]"
    >
      {/* Left recessed metallic eyelet pin */}
      <span className="pointer-events-none absolute top-[60px] left-4 z-10 flex h-[13px] w-[13px] items-center justify-center rounded-full border border-[#141412]/30 bg-gradient-to-b from-[#F0F0EC] to-[#DADAD5] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_4px_rgba(20,20,18,0.18)]">
        <span className="h-[5px] w-[5px] rounded-full bg-[#22221F] shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
      </span>

      {/* Right recessed metallic eyelet pin */}
      <span className="pointer-events-none absolute top-[60px] right-4 z-10 flex h-[13px] w-[13px] items-center justify-center rounded-full border border-[#141412]/30 bg-gradient-to-b from-[#F0F0EC] to-[#DADAD5] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_4px_rgba(20,20,18,0.18)]">
        <span className="h-[5px] w-[5px] rounded-full bg-[#22221F] shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
      </span>

      {/* Shared coordinate stage for cable & live songbirds */}
      <div
        ref={cableStageRef}
        className="pointer-events-none relative mx-[8px] h-[128px] w-[calc(100%-16px)]"
      >
        <svg
          viewBox="0 0 1000 128"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <filter id="contactCableShadow" x="-5%" y="-30%" width="110%" height="180%">
              <feGaussianBlur stdDeviation="2.3" />
            </filter>
          </defs>

          <path
            ref={shadowPathRef}
            d="M 0 72 Q 500 109 1000 72"
            fill="none"
            stroke="rgba(20, 20, 18, 0.14)"
            strokeWidth="3.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            filter="url(#contactCableShadow)"
          />

          <path
            ref={mainPathRef}
            d="M 0 66 Q 500 98 1000 66"
            fill="none"
            stroke="#232320"
            strokeWidth="2.6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          <path
            ref={sheenPathRef}
            d="M 0 65.1 Q 500 97.1 1000 65.1"
            fill="none"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="0.9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Natural Songbirds (Two-State: True Flapping Flight vs. Organic Perched Silhouette) */}
        {BIRD_SLOTS.map((slot, idx) => (
          <div
            key={idx}
            ref={(el) => {
              birdWrapRefs.current[idx] = el
            }}
            className="absolute top-0 left-0 will-change-transform"
            style={{ opacity: 0 }}
          >
            <svg
              viewBox="0 0 40 34"
              fill="none"
              className="h-[32px] w-[38px] overflow-visible drop-shadow-[0_1.5px_2px_rgba(20,20,18,0.14)]"
            >
              {/* STATE A: STREAMLINED FLYING SONGBIRD WITH TRUE DUAL-WING FLAP */}
              <g
                ref={(el) => {
                  birdFlyingGroupRefs.current[idx] = el
                }}
                style={{ display: 'none' }}
              >
                {/* Far wing (slightly darker for 3D depth) */}
                <path
                  ref={(el) => {
                    birdBackWingRefs.current[idx] = el
                  }}
                  d={buildWingPath(-0.4, true)}
                  fill="#181816"
                />

                {/* Landing feet (only extend in final moments before touching wire) */}
                <path
                  ref={(el) => {
                    birdLandingFeetRefs.current[idx] = el
                  }}
                  d="M19.5 21.8L21.5 27.6M22.2 21.5L24.2 27.3"
                  stroke="#20201D"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />

                {/* Aerodynamic flying songbird torso, tail, head, and beak */}
                <path
                  d="M6.4 18.8L12.6 17.0C15.5 15.2 19.6 14.2 23.2 14.3C24.5 13.0 26.2 12.2 28.0 12.6C29.4 12.9 30.4 13.9 30.8 15.1L34.4 16.0L30.8 17.1C30.1 19.2 27.6 21.3 23.5 21.7C19.6 22.1 15.5 20.9 12.2 19.7L7.6 21.4Z"
                  fill="#232320"
                />

                {/* Subtle robin-red chest patch on middle bird */}
                {slot.isRobin && (
                  <path
                    d="M24.2 17.2C26.9 17.1 29.0 17.9 29.3 19.1C27.9 20.6 25.5 21.4 23.0 21.3C23.0 19.8 23.4 18.3 24.2 17.2Z"
                    fill="#E84133"
                  />
                )}

                {/* Tiny eye highlight */}
                <circle cx="28.3" cy="14.6" r="0.65" fill="#F7F7F5" />

                {/* Near wing (warmer tone + live dynamic flap path) */}
                <path
                  ref={(el) => {
                    birdFrontWingRefs.current[idx] = el
                  }}
                  d={buildWingPath(0.2, false)}
                  fill="#343430"
                />
              </g>

              {/* STATE B: NATURAL PERCHED SONGBIRD SILHOUETTE */}
              <g
                ref={(el) => {
                  birdPerchedGroupRefs.current[idx] = el
                }}
                style={{ display: 'none' }}
              >
                {/* Delicate legs perched directly onto cable */}
                <path
                  d="M19.0 26.6L18.4 32.6M21.8 26.6L22.5 32.6M17.2 32.6H20.0M21.1 32.6H23.8"
                  stroke="#20201D"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                {/* Smooth, continuous organic sparrow/robin silhouette */}
                <path
                  d="M8.8 29.8L14.8 24.2C14.8 20.6 17.1 17.4 20.4 16.0C21.2 13.7 23.2 12.2 25.5 12.4C27.5 12.6 28.9 14.0 29.2 15.8L32.4 16.7L29.1 17.8C29.0 22.8 25.7 27.1 20.5 27.3C18.8 27.4 17.1 26.9 15.7 26.0L10.4 31.0Z"
                  fill="#232320"
                />

                {/* Subtle robin-red breast on middle bird */}
                {slot.isRobin && (
                  <path
                    d="M25.6 17.9C27.7 18.2 28.9 19.8 28.3 22.4C27.5 24.7 25.5 26.3 23.3 26.4C23.4 23.4 24.2 20.2 25.6 17.9Z"
                    fill="#E84133"
                  />
                )}

                {/* Folded wing neatly tucked along flank */}
                <path
                  d="M23.2 19.6C20.2 19.3 17.2 21.0 15.8 23.8C18.5 24.6 21.8 23.6 24.0 21.4C24.3 20.7 24.0 19.7 23.2 19.6Z"
                  fill="#3A3A35"
                />

                {/* Crisp eye glint */}
                <circle cx="26.7" cy="15.0" r="0.7" fill="#F7F7F5" />
              </g>
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ContactSection() {
  const { lang, t } = useLanguage()
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const triggerCopied = () => {
    setCopied(true)
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopied(false)
    }, 3500)
  }

  const handleCopyEmail = async () => {
    const email = site.email
    let didCopy = false

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email)
        didCopy = true
      } catch {
        didCopy = false
      }
    }

    if (!didCopy && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = email
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        didCopy = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        didCopy = false
      }
    }

    if (didCopy) {
      triggerCopied()
      try {
        playClick('stamp')
      } catch {
        // Respect audio state safely if unavailable
      }
    }
  }

  const handleScrollTop = () => {
    try {
      playClick('tick')
    } catch {
      // Respect audio state safely if unavailable
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isJa = lang === 'ja'

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="scroll-mt-[80px] relative w-full overflow-x-clip pb-[64px] lg:pb-[96px]"
    >
      <style>{`
        @keyframes contactPodFloatA {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -6px, 0); }
        }
        @keyframes contactPodFloatB {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, 6px, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .contact-pod-wrap {
            animation: none !important;
          }
        }
      `}</style>

      {/* Hanging Interactive Cable + True Flapping Songbirds */}
      <HangingCableWithBirds />

      {/* Architectural 70px Fading-Stroke Frame (Transparent interior preserves dot grid) */}
      <div className="mx-auto mt-0 w-full max-w-[1216px]">
        <div className="relative flex min-h-[448px] w-full items-center justify-center overflow-hidden rounded-[32px] px-[24px] py-[64px] sm:rounded-[48px] lg:min-h-[480px] lg:py-[96px]">
          {/* 4px Fading Gradient Stroke (#FFFFFF 80% -> #F5F0E9 0%) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[32px] sm:rounded-[48px]"
            style={{
              padding: '4px',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.45) 48%, rgba(251, 251, 249, 0) 100%)',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
            }}
          />

          {/* Center Lockup */}
          <div className="relative z-10 mx-auto flex w-full max-w-[768px] flex-col items-center text-center">
            {/* Line 1 */}
            <h2 className="text-[36px] font-normal leading-[1.06] tracking-[-0.045em] text-[#171715] sm:text-[50px] lg:text-[56px]">
              {isJa ? 'クラフトを大切にする' : 'Open for teams that'}
            </h2>

            {/* Line 2: Option 1 Sculpted 3D Dome Squircle + Frosted Capsule */}
            <div
              className="mt-[12px] inline-flex max-w-full items-center gap-[12px] rounded-[24px] border border-[#141412]/[0.08] bg-white/88 p-[4px] pr-[16px] backdrop-blur-[4px] sm:gap-[16px] sm:pr-[24px]"
              style={{
                boxShadow:
                  '0 0 0 4.5px rgba(20, 20, 18, 0.03), inset 0 0 0 1.5px rgba(255, 255, 255, 0.98), 0 8px 24px rgba(20, 20, 18, 0.06), 0 2px 5px rgba(20, 20, 18, 0.04)',
              }}
            >
              <RobinMonogramIcon />

              <span className="mt-0 whitespace-nowrap text-[24px] font-normal leading-none tracking-[-0.04em] text-[#171715] sm:text-[50px] sm:tracking-[-0.045em] lg:text-[56px]">
                {isJa ? 'チームと創る' : 'care about craft'}
              </span>
            </div>

            {/* Copy B Subtext */}
            <p className="mt-[24px] max-w-[464px] text-[13.5px] leading-[1.54] tracking-[-0.015em] text-[#454540] sm:text-[14px]">
              {isJa ? (
                t.contact.availability
              ) : (
                <>
                  Web apps, design systems, and tactile interfaces—currently
                  <br className="hidden sm:block" /> available for full-time roles and select projects.
                </>
              )}
            </p>

            {/* Unified Tactile Hardware Contact Dock */}
            <div className="flex w-full flex-col items-center">
              <ContactHardwareDock
                copied={copied}
                email={site.email}
                isJa={isJa}
                onCopyEmail={() => void handleCopyEmail()}
                onScrollTop={handleScrollTop}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
