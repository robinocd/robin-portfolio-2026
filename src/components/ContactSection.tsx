import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { site } from '../data/projects'
import { playClick } from '../lib/sfx'
import { useLanguage } from '../context/LanguageContext'

function RobinMonogramIcon() {
  // Symbolic dial/switch mark echoing "R" on Robin's signature #E84133 red tile
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-[54px] w-[54px] shrink-0 select-none sm:h-[62px] sm:w-[62px]"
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

function createPodSurfaceTexture(baseHex: string, grainAlpha = 0.045): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = baseHex
    ctx.fillRect(0, 0, 256, 256)
    const img = ctx.getImageData(0, 0, 256, 256)
    const d = img.data
    for (let i = 0; i < d.length; i += 4) {
      const delta = (Math.random() - 0.5) * 255 * grainAlpha
      d[i] = Math.max(0, Math.min(255, d[i] + delta))
      d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + delta))
      d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + delta))
    }
    ctx.putImageData(img, 0, 0)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createMailScreenTexture(copied: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(92, 62, 10, 128, 128, 136)
    grad.addColorStop(0.0, '#2C2C29')
    grad.addColorStop(0.62, '#151513')
    grad.addColorStop(1.0, '#0B0B0A')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)

    // Subtle glass reflection arc
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.beginPath()
    ctx.ellipse(128, 36, 78, 22, 0, 0, Math.PI * 2)
    ctx.fill()

    if (copied) {
      ctx.fillStyle = '#4ADE80'
      const checkDots = [
        [56, 136], [76, 156], [96, 176],
        [116, 156], [136, 136], [156, 116], [176, 96],
      ]
      for (const [cx, cy] of checkDots) {
        ctx.fillRect(cx - 8, cy - 8, 16, 16)
      }
    } else {
      ctx.fillStyle = '#F7F6F2'
      const envelopeDots = [
        // Top row
        [58, 76], [86, 76], [114, 76], [142, 76], [170, 76], [198, 76],
        // Bottom row
        [58, 180], [86, 180], [114, 180], [142, 180], [170, 180], [198, 180],
        // Left & right edges
        [58, 102], [58, 128], [58, 154],
        [198, 102], [198, 128], [198, 154],
        // Flap V
        [86, 102], [114, 128], [142, 128], [170, 102],
      ]
      for (const [ex, ey] of envelopeDots) {
        ctx.fillRect(ex - 7, ey - 7, 14, 14)
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createArrowCapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256)
    grad.addColorStop(0.0, '#FFFFFF')
    grad.addColorStop(0.55, '#FCF3EE')
    grad.addColorStop(1.0, '#FAD6C6')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 256)

    // Dot-matrix up arrow in center
    ctx.fillStyle = '#1D1D1A'
    const arrowDots = [
      [128, 62],
      [104, 86], [152, 86],
      [80, 110], [176, 110],
      [128, 86], [128, 110], [128, 134], [128, 158], [128, 182],
    ]
    for (const [ax, ay] of arrowDots) {
      ctx.fillRect(ax - 7.5, ay - 7.5, 15, 15)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function TactileMailPod3D({
  copied,
  onClick,
  ariaLabel,
  title,
}: {
  copied: boolean
  onClick: () => void
  ariaLabel: string
  title: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      className="group relative cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84133]"
      style={{
        animation: 'contactPodFloatA 6.4s ease-in-out infinite',
      }}
    >
      {/* Soft grounded cast shadow beneath the white hardware pod */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 h-4 w-[68px] -translate-x-1/2 rounded-full bg-[#141412]/[0.20] blur-[7px] transition-all duration-200 group-hover:w-[74px] group-hover:bg-[#141412]/[0.14] group-active:w-[62px]"
      />

      {/* Outer white rounded hardware shell */}
      <span
        className="relative flex h-[76px] w-[76px] -rotate-[7deg] items-center justify-center rounded-[26px] border border-[#141412]/12 transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:-rotate-[4deg] group-active:translate-y-[2px] group-active:scale-[0.95]"
        style={{
          background:
            'linear-gradient(155deg, #FFFFFF 0%, #F5F3EC 58%, #E5E0D4 100%)',
          boxShadow:
            'inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -4px 6px rgba(20,20,18,0.12), 0 6px 0 #D8D2C5, 0 12px 22px rgba(20,20,18,0.18)',
        }}
      >
        {/* Subtle micro-dots around circular bezel */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[6px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-[#141412]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-[6px] h-[3px] w-[3px] -translate-y-1/2 rounded-full bg-[#141412]/25"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-[6px] h-[3px] w-[3px] -translate-y-1/2 rounded-full bg-[#141412]/25"
        />

        {/* Recessed glossy obsidian circular screen */}
        <span
          className="relative flex h-[48px] w-[48px] items-center justify-center overflow-hidden rounded-full border border-black/55"
          style={{
            background:
              'radial-gradient(circle at 35% 22%, #2B2B28 0%, #151513 62%, #0C0C0B 100%)',
            boxShadow:
              'inset 0 2.5px 6px rgba(0,0,0,0.85), 0 1px 0 rgba(255,255,255,0.92)',
          }}
        >
          {/* Crisp glass reflection arc */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-1/2 h-5 w-9 -translate-x-1/2 rounded-full bg-gradient-to-b from-white/[0.2] to-transparent"
          />

          {/* Pixel-Matrix Mail Icon / Glowing Copied Checkmark */}
          {copied ? (
            <svg viewBox="0 0 20 20" fill="none" className="relative z-10 h-5 w-5">
              {[
                [3.5, 10.5],
                [6, 13],
                [8.5, 15.5],
                [11, 13],
                [13.5, 10.5],
                [16, 8],
                [18.5, 5.5],
              ].map(([x, y], i) => (
                <rect
                  key={i}
                  x={x - 1.4}
                  y={y - 1.4}
                  width="2.4"
                  height="2.4"
                  rx="0.5"
                  fill="#4ADE80"
                />
              ))}
            </svg>
          ) : (
            <svg
              viewBox="0 0 22 18"
              fill="none"
              className="relative z-10 h-[18px] w-[22px] transition-transform duration-150 group-hover:scale-110"
            >
              {/* Pixel-grid envelope glyph */}
              {[
                // Top border
                [2, 2], [5, 2], [8, 2], [11, 2], [14, 2], [17, 2],
                // Bottom border
                [2, 14], [5, 14], [8, 14], [11, 14], [14, 14], [17, 14],
                // Left & right sides
                [2, 5], [2, 8], [2, 11],
                [17, 5], [17, 8], [17, 11],
                // Envelope flap V
                [5, 5], [8, 8], [11, 8], [14, 5],
              ].map(([x, y], i) => (
                <rect
                  key={i}
                  x={x}
                  y={y}
                  width="2.2"
                  height="2.2"
                  rx="0.45"
                  fill="#F7F6F2"
                />
              ))}
            </svg>
          )}
        </span>

        {/* Tiny hardware micro-dot at bottom rim */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[6px] h-[4px] w-[4px] rounded-full transition-colors duration-200 ${
            copied
              ? 'bg-[#22C55E] shadow-[0_0_5px_rgba(34,197,94,0.8)]'
              : 'bg-[#141412]/25 group-hover:bg-[#E84133]'
          }`}
        />
      </span>
    </button>
  )
}

function TactileTopDock3D({
  onClick,
  ariaLabel,
  title,
}: {
  onClick: () => void
  ariaLabel: string
  title: string
}) {
  // Inspired directly by the Hero's tilted matte-black 3D dock with warm-lit frosted glass cap
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={title}
      className="group relative cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84133]"
      style={{
        animation: 'contactPodFloatB 7.2s ease-in-out infinite',
      }}
    >
      {/* Grounded soft cast shadow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-1/2 h-4 w-[66px] -translate-x-1/2 rounded-full bg-[#141412]/[0.22] blur-[7px] transition-all duration-200 group-hover:w-[70px] group-hover:bg-[#141412]/[0.16] group-active:w-[60px]"
      />

      {/* Tilted Matte-Black 3D Extruded Hardware Dock */}
      <span
        className="relative flex h-[74px] w-[74px] rotate-[8deg] items-center justify-center rounded-[21px] border border-black/65 transition-all duration-200 ease-out group-hover:-translate-y-1 group-hover:rotate-[5deg] group-active:translate-y-[2px] group-active:scale-[0.95]"
        style={{
          background:
            'linear-gradient(155deg, #3B3B38 0%, #1F1F1D 52%, #111110 100%)',
          boxShadow:
            'inset 0 1.5px 1px rgba(255,255,255,0.22), inset 0 -4px 6px rgba(0,0,0,0.65), 0 6px 0 #161614, 0 12px 22px rgba(20,20,18,0.24)',
        }}
      >
        {/* Warm orange-coral internal glow radiating under frosted glass cap */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8px] rounded-[14px] opacity-85 blur-[5px] transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle at 50% 62%, #FF825C 0%, #E84133 55%, rgba(232,65,51,0) 100%)',
          }}
        />

        {/* Raised Translucent Frosted Glass Key Cap */}
        <span
          className="relative flex h-[50px] w-[50px] -translate-y-[2px] items-center justify-center rounded-[13px] border border-white/80 transition-transform duration-150 ease-out group-hover:-translate-y-[3.5px] group-active:translate-y-[1px]"
          style={{
            background:
              'linear-gradient(165deg, rgba(255,255,255,0.94) 0%, rgba(252,243,238,0.86) 55%, rgba(250,214,198,0.82) 100%)',
            boxShadow:
              'inset 0 1.5px 2px rgba(255,255,255,1), inset 0 -2px 4px rgba(232,65,51,0.18), 0 4px 10px rgba(0,0,0,0.34)',
          }}
        >
          {/* Crisp dot-matrix Up Arrow */}
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-[20px] w-[20px] transition-transform duration-200 group-hover:-translate-y-[2px]"
          >
            {[
              // Arrowhead
              [10, 4],
              [7.2, 6.8], [12.8, 6.8],
              [4.4, 9.6], [15.6, 9.6],
              // Stem
              [10, 6.8], [10, 9.6], [10, 12.4], [10, 15.2],
            ].map(([x, y], i) => (
              <rect
                key={i}
                x={x - 1.15}
                y={y - 1.15}
                width="2.3"
                height="2.3"
                rx="0.5"
                fill="#1D1D1A"
              />
            ))}
          </svg>
        </span>
      </span>
    </button>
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
      className="relative mx-auto h-[128px] w-full max-w-[1180px] select-none px-4"
    >
      {/* Left recessed metallic eyelet pin */}
      <span className="pointer-events-none absolute top-[60px] left-4 z-10 flex h-[13px] w-[13px] items-center justify-center rounded-full border border-[#141412]/30 bg-gradient-to-b from-[#EAE7DF] to-[#CFCBC0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_4px_rgba(20,20,18,0.18)]">
        <span className="h-[5px] w-[5px] rounded-full bg-[#22221F] shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
      </span>

      {/* Right recessed metallic eyelet pin */}
      <span className="pointer-events-none absolute top-[60px] right-4 z-10 flex h-[13px] w-[13px] items-center justify-center rounded-full border border-[#141412]/30 bg-gradient-to-b from-[#EAE7DF] to-[#CFCBC0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_2px_4px_rgba(20,20,18,0.18)]">
        <span className="h-[5px] w-[5px] rounded-full bg-[#22221F] shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
      </span>

      {/* Shared coordinate stage for cable & live songbirds */}
      <div
        ref={cableStageRef}
        className="pointer-events-none relative mx-[6px] h-[128px] w-[calc(100%-12px)]"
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
                <circle cx="28.3" cy="14.6" r="0.65" fill="#F5F3EC" />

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
                <circle cx="26.7" cy="15.0" r="0.7" fill="#F5F3EC" />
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
      className="scroll-mt-24 relative w-full overflow-x-clip pb-[64px] lg:pb-[84px]"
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
      <div className="mx-auto mt-0 w-full max-w-[1260px]">
        <div className="relative flex min-h-[450px] w-full items-center justify-center overflow-hidden rounded-[44px] px-6 py-[76px] sm:rounded-[70px] lg:min-h-[490px] lg:py-[92px]">
          {/* 4px Fading Gradient Stroke (#FFFFFF 80% -> #F5F0E9 0%) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[44px] sm:rounded-[70px]"
            style={{
              padding: '4px',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.45) 48%, rgba(245, 240, 233, 0) 100%)',
              WebkitMask:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
            }}
          />

          {/* Left 3D Hero-Style Tactile Pod: Copy Email */}
          <div className="contact-pod-wrap absolute top-[54%] left-[5.5%] z-10 hidden -translate-y-1/2 md:block lg:left-[8%]">
            <TactileMailPod3D
              copied={copied}
              onClick={() => void handleCopyEmail()}
              ariaLabel={`Copy email address ${site.email}`}
              title={isJa ? 'メールアドレスをコピー' : `Copy ${site.email}`}
            />
          </div>

          {/* Right 3D Hero-Style Tactile Dock: Return to Top */}
          <div className="contact-pod-wrap absolute top-[44%] right-[5.5%] z-10 hidden -translate-y-1/2 md:block lg:right-[8%]">
            <TactileTopDock3D
              onClick={handleScrollTop}
              ariaLabel={isJa ? 'トップへ戻る' : 'Return to top'}
              title={isJa ? 'トップへ戻る' : 'Return to top'}
            />
          </div>

          {/* Center Lockup */}
          <div className="relative z-10 mx-auto flex w-full max-w-[740px] flex-col items-center text-center">
            {/* Line 1 */}
            <h2 className="text-[36px] font-normal leading-[1.06] tracking-[-0.045em] text-[#171715] sm:text-[50px] lg:text-[56px]">
              {isJa ? 'クラフトを大切にする' : 'Open for teams that'}
            </h2>

            {/* Line 2: Option 1 Sculpted 3D Dome Squircle + Frosted Capsule */}
            <div
              className="mt-2.5 inline-flex items-center gap-3.5 rounded-[23px] border border-[#141412]/[0.08] bg-white/88 p-[5px] pr-[24px] backdrop-blur-[4px] sm:gap-4 sm:pr-[28px]"
              style={{
                boxShadow:
                  '0 0 0 4.5px rgba(20, 20, 18, 0.03), inset 0 0 0 1.5px rgba(255, 255, 255, 0.98), 0 8px 24px rgba(20, 20, 18, 0.06), 0 2px 5px rgba(20, 20, 18, 0.04)',
              }}
            >
              <RobinMonogramIcon />

              <span className="-mt-[2px] text-[36px] font-normal leading-none tracking-[-0.045em] text-[#171715] sm:text-[50px] lg:text-[56px]">
                {isJa ? 'チームと創る' : 'care about craft'}
              </span>
            </div>

            {/* Copy B Subtext */}
            <p className="mt-5 max-w-[460px] text-[13.5px] leading-[1.54] tracking-[-0.015em] text-[#454540] sm:text-[14px]">
              {isJa ? (
                t.contact.availability
              ) : (
                <>
                  Web apps, design systems, and tactile interfaces—currently
                  <br className="hidden sm:block" /> available for full-time roles and select projects.
                </>
              )}
            </p>

            {/* Upgraded Hero-Style Recessed Tactile CTA */}
            <div className="mt-7 flex flex-col items-center">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                aria-label={`Copy email address ${site.email}`}
                className="group inline-flex cursor-pointer select-none rounded-[18px] p-[5px] transition-all duration-150 [background:linear-gradient(180deg,#E2E0D8_0%,#ECEAE3_100%)] [box-shadow:inset_0_1.5px_3px_rgba(20,20,18,0.12),0_1px_0_rgba(255,255,255,0.92)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
              >
                <span
                  className="inline-flex items-center gap-3 rounded-[13px] border border-[#141412]/[0.16] px-6 py-[11px] text-[14.5px] font-semibold tracking-[-0.02em] text-[#1D1D1B] transition-all duration-150 ease-out [background:linear-gradient(180deg,#F1F0EB_0%,#FAF9F6_46%,#FFFFFF_100%)] [box-shadow:inset_0_0_0_1.5px_rgba(255,255,255,0.96),inset_0_1px_2px_rgba(255,255,255,1),0_2px_3px_rgba(20,20,18,0.14),0_5px_10px_rgba(20,20,18,0.07)] group-hover:border-[#141412]/[0.24] group-hover:[background:linear-gradient(180deg,#F4F3EE_0%,#FCFCFA_46%,#FFFFFF_100%)] group-active:translate-y-[1px] group-active:scale-[0.992] group-active:border-[#141412]/[0.18] group-active:[background:linear-gradient(180deg,#DDDBD4_0%,#ECEAE4_48%,#F9F8F5_100%)] group-active:[box-shadow:inset_0_2.5px_5px_rgba(20,20,18,0.17),inset_0_0_0_1.5px_rgba(255,255,255,0.72),0_1px_1px_rgba(20,20,18,0.08)]"
                >
                  {/* Live Status Dot */}
                  <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className={`absolute inline-flex h-full w-full rounded-full opacity-55 ${
                        copied ? 'bg-[#16A34A]' : 'animate-ping bg-[#E84133]'
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-[7px] w-[7px] rounded-full transition-colors duration-150 ${
                        copied ? 'bg-[#16A34A]' : 'bg-[#E84133]'
                      }`}
                    />
                  </span>

                  <span role="status" aria-live="polite">
                    {copied
                      ? isJa
                        ? `コピー済 · ${site.email}`
                        : `Copied · ${site.email}`
                      : isJa
                        ? 'お問い合わせ'
                        : 'Get in touch'}
                  </span>

                  <span
                    aria-hidden="true"
                    className="font-mono text-[13px] text-[#141412]/58 transition-transform duration-150 group-hover:translate-x-[2px] group-hover:text-[#141412]"
                  >
                    {copied ? '✓' : '→'}
                  </span>
                </span>
              </button>

              <div className="mt-2.5 h-5">
                {copied && (
                  <a
                    href={`mailto:${site.email}`}
                    onClick={() => {
                      try {
                        playClick('tick')
                      } catch {
                        // Respect audio state safely if unavailable
                      }
                    }}
                    className="font-mono text-[11px] text-[#141412]/58 transition-colors hover:text-[#E84133]"
                  >
                    {isJa ? 'メールアプリで開く ↗' : 'Open mail app ↗'}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
