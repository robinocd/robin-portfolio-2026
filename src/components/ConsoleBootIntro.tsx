import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/projects'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

function getDockWidth(viewportWidth: number): number {
  if (viewportWidth >= 1280) return 336
  if (viewportWidth >= 1024) return 304
  return 0
}

/** Five watertight geometric shards radiating from impact epicenter (50%, 62%) */
const SHARDS = [
  {
    clip: 'polygon(0% 0%, 56.5% 0%, 50% 62.2%, 0% 50.5%)',
    dx: -118,
    dy: 118,
    rot: -18,
    delay: 0.03,
  },
  {
    clip: 'polygon(55.5% 0%, 100% 0%, 100% 46.5%, 49.8% 62.2%)',
    dx: 126,
    dy: 116,
    rot: 20,
    delay: 0.05,
  },
  {
    clip: 'polygon(49.8% 61.8%, 100% 45.5%, 100% 100%, 73.5% 100%)',
    dx: 148,
    dy: 124,
    rot: 25,
    delay: 0.01,
  },
  {
    clip: 'polygon(50% 61.6%, 74.5% 100%, 25.5% 100%)',
    dx: -12,
    dy: 132,
    rot: 10,
    delay: 0.0,
  },
  {
    clip: 'polygon(0% 49.5%, 50.2% 61.8%, 26.5% 100%, 0% 100%)',
    dx: -144,
    dy: 124,
    rot: -23,
    delay: 0.02,
  },
]

function IntroMonogram() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-[32px] w-[32px] shrink-0 select-none"
    >
      <rect x="17.5" y="15.5" width="4.4" height="33" rx="2.2" fill="#FAF8F2" />
      <circle cx="33.5" cy="24.5" r="8.8" stroke="#FAF8F2" strokeWidth="4.2" />
      <circle cx="33.5" cy="24.5" r="2.1" fill="#E84133" />
      <path
        d="M 33.5 33.3 L 45.2 48.2"
        stroke="#FAF8F2"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** Deterministic PRNG so charcoal fur stipple is baked crisply with zero frame shimmer */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Paints a Japanese dry-brush / risograph charcoal-fur oval or blob with soft
 * feathered fur bristles along the perimeter and velvety graphite stipple inside.
 */
function paintStippledFurBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  opts: {
    baseHex: string
    highlightHex?: string
    highlightOffset?: [number, number]
    furLength?: number
    edgeBristles?: number
    interiorStipples?: number
    seed: number
    rotation?: number
  }
) {
  const rand = mulberry32(opts.seed)
  const furLen = opts.furLength ?? 7
  const edgeCount = opts.edgeBristles ?? 460
  const grainCount = opts.interiorStipples ?? 950

  ctx.save()
  ctx.translate(cx, cy)
  if (opts.rotation) ctx.rotate(opts.rotation)

  // Soft velvet core fill
  const grad = ctx.createRadialGradient(
    opts.highlightOffset ? opts.highlightOffset[0] : 0,
    opts.highlightOffset ? opts.highlightOffset[1] : ry * 0.12,
    Math.min(rx, ry) * 0.08,
    0,
    0,
    Math.max(rx, ry) * 1.04
  )
  grad.addColorStop(0, opts.highlightHex ?? opts.baseHex)
  grad.addColorStop(0.72, opts.baseHex)
  grad.addColorStop(1, opts.baseHex)

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2)
  ctx.fill()

  // Feathered radial charcoal fur bristles around perimeter
  ctx.lineCap = 'round'
  for (let i = 0; i < edgeCount; i++) {
    const angle = (i / edgeCount) * Math.PI * 2 + (rand() - 0.5) * 0.04
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const rFactor = 0.84 + rand() * 0.18
    const sx = cos * rx * rFactor
    const sy = sin * ry * rFactor
    const len = furLen * (0.45 + rand() * 0.95)
    const jitter = (rand() - 0.5) * 0.38
    const ex = sx + Math.cos(angle + jitter) * len
    const ey = sy + Math.sin(angle + jitter) * len

    const isLightTuft = rand() > 0.72 && opts.highlightHex
    ctx.strokeStyle = isLightTuft ? opts.highlightHex! : opts.baseHex
    ctx.globalAlpha = 0.28 + rand() * 0.62
    ctx.lineWidth = 0.7 + rand() * 1.45
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(ex, ey)
    ctx.stroke()
  }

  // Interior dry-brush graphite stipple & subtle fur directionality
  for (let i = 0; i < grainCount; i++) {
    const u = Math.sqrt(rand())
    const theta = rand() * Math.PI * 2
    const x = Math.cos(theta) * rx * 0.95 * u
    const y = Math.sin(theta) * ry * 0.95 * u
    const light = rand() > 0.45
    const v = light ? Math.floor(72 + rand() * 58) : Math.floor(14 + rand() * 16)
    ctx.strokeStyle = `rgb(${v}, ${v - 1}, ${v - 2})`
    ctx.globalAlpha = light ? 0.08 + rand() * 0.16 : 0.14 + rand() * 0.24
    ctx.lineWidth = 0.6 + rand() * 0.95
    const strokeLen = 2.2 + rand() * 4.5
    const dir = Math.PI * 0.5 + (x / (rx || 1)) * 0.35 + (rand() - 0.5) * 0.25
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(dir) * strokeLen, y + Math.sin(dir) * strokeLen)
    ctx.stroke()
  }

  ctx.restore()
}

/** Paints a curved, plush charcoal plume tail using layered stippled puffs */
function paintStippledTailCurve(
  ctx: CanvasRenderingContext2D,
  pts: [number, number, number][], // [x, y, radius]
  seed: number
) {
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r] = pts[i]
    const t = i / Math.max(1, pts.length - 1)
    const isTip = t > 0.6
    paintStippledFurBlob(ctx, x, y, r, r * 0.96, {
      baseHex: isTip ? '#141312' : '#262523',
      highlightHex: isTip ? '#252422' : '#45433F',
      furLength: 6.5,
      edgeBristles: 120,
      interiorStipples: 150,
      seed: seed + i * 37,
    })
  }
}

/** Paints a fuzzy pointed cat ear with charcoal stipple */
function paintStippledEar(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  tx: number,
  ty: number,
  halfBase: number,
  seed: number
) {
  const rand = mulberry32(seed)
  const dx = tx - bx
  const dy = ty - by
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len

  const lx = bx + nx * halfBase
  const ly = by + ny * halfBase
  const rx = bx - nx * halfBase
  const ry = by - ny * halfBase

  ctx.save()
  ctx.fillStyle = '#141312'
  ctx.beginPath()
  ctx.moveTo(lx, ly)
  ctx.quadraticCurveTo(bx + dx * 0.48 + nx * halfBase * 0.42, by + dy * 0.48 + ny * halfBase * 0.42, tx, ty)
  ctx.quadraticCurveTo(bx + dx * 0.48 - nx * halfBase * 0.42, by + dy * 0.48 - ny * halfBase * 0.42, rx, ry)
  ctx.closePath()
  ctx.fill()

  ctx.lineCap = 'round'
  for (let i = 0; i < 160; i++) {
    const side = i % 2 === 0 ? 1 : -1
    const t = rand()
    const px = bx + dx * t + side * nx * halfBase * (1 - t * 0.88)
    const py = by + dy * t + side * ny * halfBase * (1 - t * 0.88)
    const outAngle = Math.atan2(side * ny + dy * 0.25, side * nx + dx * 0.25) + (rand() - 0.5) * 0.4
    const fl = 2.5 + rand() * 4.2
    ctx.strokeStyle = rand() > 0.78 ? '#383633' : '#141312'
    ctx.globalAlpha = 0.38 + rand() * 0.55
    ctx.lineWidth = 0.8 + rand() * 1.1
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(px + Math.cos(outAngle) * fl, py + Math.sin(outAngle) * fl)
    ctx.stroke()
  }
  ctx.restore()
}

function makeSprite(w: number, h: number, dpr: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = Math.round(w * dpr)
  c.height = Math.round(h * dpr)
  const ctx = c.getContext('2d')!
  ctx.scale(dpr, dpr)
  draw(ctx)
  return c
}

interface CatSprites {
  seatedBody: HTMLCanvasElement
  seatedHead: HTMLCanvasElement
  seatedTail: HTMLCanvasElement
  swipePaw: HTMLCanvasElement
  crouchCat: HTMLCanvasElement
}

function buildEditorialCatSprites(dpr: number): CatSprites {
  // 1. Seated Plump Charcoal-Smoky Body (inspired by Refs 1 & 2)
  const seatedBody = makeSprite(260, 220, dpr, (ctx) => {
    // Cozy wide rounded torso (smoky graphite chest fading to deep charcoal back/bottom)
    paintStippledFurBlob(ctx, 130, 126, 76, 66, {
      baseHex: '#252422',
      highlightHex: '#56534E',
      highlightOffset: [4, -18],
      furLength: 8.5,
      edgeBristles: 620,
      interiorStipples: 1500,
      seed: 101,
    })

    // Soft smoky upper chest ruff
    paintStippledFurBlob(ctx, 130, 92, 54, 38, {
      baseHex: '#353330',
      highlightHex: '#68645E',
      highlightOffset: [0, -6],
      furLength: 7.5,
      edgeBristles: 320,
      interiorStipples: 720,
      seed: 202,
    })

    // Tucked dark velvety front-left stubby paw
    paintStippledFurBlob(ctx, 108, 178, 19, 24, {
      baseHex: '#151413',
      highlightHex: '#292826',
      highlightOffset: [0, -8],
      furLength: 4.5,
      edgeBristles: 160,
      interiorStipples: 240,
      seed: 303,
    })

    // Subtle dark charcoal shadow crease between paws
    paintStippledFurBlob(ctx, 152, 178, 18, 22, {
      baseHex: '#151413',
      highlightHex: '#242321',
      highlightOffset: [0, -8],
      furLength: 4.5,
      edgeBristles: 140,
      interiorStipples: 190,
      seed: 404,
    })
  })

  // 2. Plush Charcoal Face & Ears (exact dark Siamese/charcoal mask from Refs 1 & 2)
  const seatedHead = makeSprite(180, 150, dpr, (ctx) => {
    paintStippledEar(ctx, 52, 52, 42, 16, 19, 505)
    paintStippledEar(ctx, 128, 52, 138, 16, 19, 606)

    // Wide plush fuzzy round head
    paintStippledFurBlob(ctx, 90, 82, 54, 44, {
      baseHex: '#141312',
      highlightHex: '#2A2927',
      highlightOffset: [0, 14],
      furLength: 7.5,
      edgeBristles: 480,
      interiorStipples: 900,
      seed: 707,
    })
  })

  // 3. Thick Curled Plume Tail (pivots at bottom-right [126, 130])
  const seatedTail = makeSprite(150, 160, dpr, (ctx) => {
    const tailPts: [number, number, number][] = [
      [124, 128, 19],
      [104, 134, 21],
      [82, 132, 22],
      [61, 120, 22],
      [48, 100, 22],
      [44, 78, 21],
      [51, 58, 20],
      [66, 48, 18],
    ]
    paintStippledTailCurve(ctx, tailPts, 808)
  })

  // 4. Articulated Front Right Batting Paw (pivots at shoulder [34, 20])
  const swipePaw = makeSprite(72, 110, dpr, (ctx) => {
    paintStippledFurBlob(ctx, 36, 46, 16, 30, {
      baseHex: '#181716',
      highlightHex: '#2F2D2A',
      furLength: 4.5,
      edgeBristles: 170,
      interiorStipples: 260,
      seed: 909,
    })
    paintStippledFurBlob(ctx, 36, 78, 19, 17, {
      baseHex: '#131211',
      highlightHex: '#242321',
      furLength: 4.2,
      edgeBristles: 160,
      interiorStipples: 210,
      seed: 919,
    })
  })

  // 5. Iconic Pounce-Crouch Pose (inspired by Ref 2 bottom-right: rump high, paws low, big plume tail!)
  const crouchCat = makeSprite(310, 240, dpr, (ctx) => {
    // High arched plush rear & back
    paintStippledFurBlob(ctx, 204, 126, 72, 68, {
      baseHex: '#22211F',
      highlightHex: '#4C4A45',
      highlightOffset: [-12, -20],
      furLength: 8.5,
      edgeBristles: 560,
      interiorStipples: 1300,
      seed: 1010,
    })

    // Back hind leg brace
    paintStippledFurBlob(ctx, 242, 182, 28, 20, {
      baseHex: '#151413',
      highlightHex: '#292826',
      furLength: 5,
      edgeBristles: 180,
      interiorStipples: 220,
      seed: 1020,
    })

    // Thick high plume tail sweeping left above the head (exact Ref 2 silhouette!)
    const pounceTailPts: [number, number, number][] = [
      [172, 92, 20],
      [148, 76, 22],
      [120, 66, 23],
      [92, 66, 23],
      [64, 72, 22],
      [42, 72, 20],
    ]
    paintStippledTailCurve(ctx, pounceTailPts, 1030)

    // Stretched front paws planted flat on the bar
    paintStippledFurBlob(ctx, 118, 194, 48, 16, {
      baseHex: '#151413',
      highlightHex: '#292826',
      furLength: 4.5,
      edgeBristles: 220,
      interiorStipples: 280,
      seed: 1040,
    })
    paintStippledFurBlob(ctx, 92, 186, 24, 15, {
      baseHex: '#141312',
      highlightHex: '#262523',
      furLength: 4,
      edgeBristles: 140,
      interiorStipples: 160,
      seed: 1050,
    })

    // Low crouched head tucked right behind paws (ears pinned playfully)
    paintStippledEar(ctx, 116, 130, 100, 108, 15, 1060)
    paintStippledEar(ctx, 160, 130, 174, 106, 15, 1070)
    paintStippledFurBlob(ctx, 140, 152, 46, 36, {
      baseHex: '#131211',
      highlightHex: '#292826',
      highlightOffset: [4, -6],
      furLength: 6.5,
      edgeBristles: 400,
      interiorStipples: 680,
      seed: 1080,
    })
  })

  return { seatedBody, seatedHead, seatedTail, swipePaw, crouchCat }
}

/** Draws crisp, expressive Japanese editorial white eyes with moving pupils & eyelids */
function drawEditorialEyes(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  spacing: number,
  eyeRx: number,
  eyeRy: number,
  lookX: number,
  lookY: number,
  squint: number, // 0 = wide open, 0.52 = grumpy Ref-2 squint, 1 = blink closed
  pupilScale: number
) {
  for (const side of [-1, 1]) {
    const ex = centerX + side * (spacing / 2)
    const ey = centerY

    ctx.save()
    ctx.beginPath()
    ctx.ellipse(ex, ey, eyeRx, eyeRy, 0, 0, Math.PI * 2)
    ctx.clip()

    // Pure off-white sclera
    ctx.fillStyle = '#FAF8F2'
    ctx.fillRect(ex - eyeRx - 2, ey - eyeRy - 2, eyeRx * 2 + 4, eyeRy * 2 + 4)

    // Crisp jet-black pupil tracking target
    const px = ex + lookX * (eyeRx * 0.42)
    const py = ey + lookY * (eyeRy * 0.38)
    const prX = eyeRx * 0.44 * pupilScale
    const prY = eyeRy * 0.56 * pupilScale
    ctx.fillStyle = '#111110'
    ctx.beginPath()
    ctx.ellipse(px, py, prX, prY, 0, 0, Math.PI * 2)
    ctx.fill()

    // Upper charcoal eyelid for natural blink / grumpy flat-top squint (Ref 2!)
    if (squint > 0.02) {
      const lidH = eyeRy * 2.15 * Math.min(1, squint)
      ctx.fillStyle = '#141312'
      // Slight inward slant when annoyed/grumpy
      ctx.save()
      ctx.translate(ex, ey - eyeRy + lidH)
      ctx.rotate(side * Math.min(0.18, squint * 0.22))
      ctx.fillRect(-eyeRx * 1.5, -eyeRy * 2.5, eyeRx * 3, eyeRy * 2.5)
      ctx.restore()
    }

    ctx.restore()
  }
}

export function ConsoleBootIntro() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    const forceIntro = new URLSearchParams(window.location.search).has('intro')
    if (!forceIntro) {
      try {
        if (window.sessionStorage.getItem('robin-portfolio-intro-seen') === '1') return false
      } catch {
        // Ignore storage errors
      }
    }
    return true
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const leftDockRef = useRef<HTMLDivElement>(null)
  const breakZoneRef = useRef<HTMLDivElement>(null)
  const intactWallRef = useRef<HTMLDivElement>(null)
  const shardRefs = useRef<(HTMLDivElement | null)[]>([])
  const crackSvgRef = useRef<SVGSVGElement>(null)
  const crackLinesRef = useRef<(SVGLineElement | null)[]>([])
  const impactRingRef = useRef<SVGCircleElement>(null)
  const clawMarksRef = useRef<(SVGPathElement | null)[]>([])

  const catCanvasRef = useRef<HTMLCanvasElement>(null)
  const catWrapRef = useRef<HTMLDivElement>(null)
  const barAssemblyRef = useRef<HTMLDivElement>(null)
  const barLeftHalfRef = useRef<HTMLDivElement>(null)
  const barRightHalfRef = useRef<HTMLDivElement>(null)
  const fillLeftRef = useRef<HTMLDivElement>(null)
  const fillRightRef = useRef<HTMLDivElement>(null)
  const counterWrapRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const skipBtnRef = useRef<HTMLButtonElement>(null)

  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const revealedRef = useRef(false)

  const dispatchReveal = () => {
    if (revealedRef.current) return
    revealedRef.current = true
    try {
      window.sessionStorage.setItem('robin-portfolio-intro-seen', '1')
    } catch {
      // Ignore storage errors
    }
    scrollState.lenis?.start()
    window.dispatchEvent(new CustomEvent('portfolio:intro-reveal'))
  }

  useEffect(() => {
    if (!visible) {
      dispatchReveal()
    }
  }, [visible])

  useLayoutEffect(() => {
    if (!visible) return

    const root = rootRef.current
    const breakZone = breakZoneRef.current
    const intactWall = intactWallRef.current
    const canvas = catCanvasRef.current
    const catWrap = catWrapRef.current
    const barAssembly = barAssemblyRef.current
    if (!root || !breakZone || !intactWall || !canvas || !catWrap || !barAssembly) return

    const dockW = getDockWidth(window.innerWidth)
    const isDesktopDock = dockW > 0

    scrollState.lenis?.stop()
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    // Setup Retina HiDPI editorial cat canvas
    const CW = 400
    const CH = 320
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = CW * dpr
    canvas.height = CH * dpr
    const ctx2d = canvas.getContext('2d')!
    const sprites = buildEditorialCatSprites(dpr)

    // Reactive editorial cat rig state
    const rig = {
      x: 0,
      y: 12,
      scaleX: 0.94,
      scaleY: 0.94,
      opacity: 0,
      headTilt: -0.07,
      headX: 0,
      headY: 0,
      eyeLookX: -0.85,
      eyeLookY: 0.52,
      squint: 0,
      pupilScale: 1.0,
      tailAngle: 0,
      tailSpeed: 2.2,
      tailAmp: 0.08,
      pawVisible: 0,
      pawAngle: 0,
      pawX: 0,
      pawY: 0,
      crouchMix: 0, // 0 = seated pose, 1 = iconic Ref-2 bottom-right pounce crouch
      wiggleAmp: 0,
      shadowOpacity: 0.28,
    }

    let rafId = 0
    const t0 = performance.now()

    const renderFrame = (now: number) => {
      const t = (now - t0) * 0.001
      ctx2d.save()
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx2d.clearRect(0, 0, CW, CH)

      if (rig.opacity > 0.005) {
        const breath = Math.sin(t * 2.4) * 0.014
        const wiggle = Math.sin(t * 28) * rig.wiggleAmp
        const lift = Math.max(0, -rig.y)

        // Subtle grounded charcoal contact shadow right on the progress hairline
        ctx2d.save()
        ctx2d.globalAlpha = Math.max(0, rig.shadowOpacity * rig.opacity * (1 - lift / 95))
        ctx2d.fillStyle = '#141312'
        ctx2d.beginPath()
        ctx2d.ellipse(
          CW / 2 + rig.x,
          292,
          (rig.crouchMix > 0.5 ? 92 : 68) * Math.max(0.45, 1 - lift / 130),
          7,
          0,
          0,
          Math.PI * 2
        )
        ctx2d.fill()
        ctx2d.restore()

        ctx2d.save()
        ctx2d.globalAlpha = rig.opacity
        ctx2d.translate(CW / 2 + rig.x + wiggle * 5, 290 + rig.y)
        ctx2d.scale(rig.scaleX * (1 + breath), rig.scaleY * (1 - breath * 0.5))

        if (rig.crouchMix < 0.5) {
          // ---- POSE A: SEATED FLUFFY CHARCOAL CAT (Refs 1 & 2) ----
          const tailSway = Math.sin(t * rig.tailSpeed) * rig.tailAmp + rig.tailAngle

          // 1. Thick curled plume tail behind left flank
          ctx2d.save()
          ctx2d.translate(-46, -34)
          ctx2d.rotate(tailSway)
          ctx2d.drawImage(sprites.seatedTail, -126, -130, 150, 160)
          ctx2d.restore()

          // 2. Seated plump stippled body
          ctx2d.drawImage(sprites.seatedBody, -130, -206, 260, 220)

          // 3. Articulated right front paw (only lifts out during swipe!)
          if (rig.pawVisible > 0.01) {
            ctx2d.save()
            ctx2d.globalAlpha = rig.opacity * rig.pawVisible
            ctx2d.translate(22 + rig.pawX, -88 + rig.pawY)
            ctx2d.rotate(rig.pawAngle)
            ctx2d.drawImage(sprites.swipePaw, -34, -20, 72, 110)
            ctx2d.restore()
          }

          // 4. Plush dark charcoal head + expressive white eyes
          ctx2d.save()
          ctx2d.translate(rig.headX, -158 + rig.headY)
          ctx2d.rotate(rig.headTilt)
          ctx2d.drawImage(sprites.seatedHead, -90, -108, 180, 150)

          drawEditorialEyes(
            ctx2d,
            0,
            -26,
            34,
            10.5,
            10.8,
            rig.eyeLookX,
            rig.eyeLookY,
            rig.squint,
            rig.pupilScale
          )
          ctx2d.restore()
        } else {
          // ---- POSE B: ARCHED-BACK POUNCE CROUCH (Ref 2 bottom-right!) ----
          ctx2d.save()
          ctx2d.rotate(wiggle * 0.045)
          ctx2d.drawImage(sprites.crouchCat, -162, -214, 310, 240)

          // Mischievous flat-eyed pounce stare on crouched face
          drawEditorialEyes(
            ctx2d,
            -22,
            -60,
            27,
            9.2,
            8.4,
            rig.eyeLookX,
            rig.eyeLookY,
            rig.squint,
            rig.pupilScale
          )
          ctx2d.restore()
        }

        ctx2d.restore()
      }

      ctx2d.restore()
      rafId = window.requestAnimationFrame(renderFrame)
    }
    rafId = window.requestAnimationFrame(renderFrame)

    // Minimal Editorial Progress Updater (00 -> 100)
    const progress = { value: 0 }
    const updateProgress = (val: number) => {
      const clamped = Math.max(0, Math.min(100, val))
      const leftRatio = Math.min(1, clamped / 50)
      const rightRatio = clamped <= 50 ? 0 : Math.min(1, (clamped - 50) / 50)
      if (fillLeftRef.current) {
        fillLeftRef.current.style.transform = `scaleX(${leftRatio.toFixed(4)})`
      }
      if (fillRightRef.current) {
        fillRightRef.current.style.transform = `scaleX(${rightRatio.toFixed(4)})`
      }
      if (counterRef.current) {
        counterRef.current.textContent = String(Math.round(clamped)).padStart(2, '0')
      }
    }

    // =========================================================================
    // GSAP CHOREOGRAPHY (~4.85s Total)
    // =========================================================================
    const ctx = gsap.context(() => {
      updateProgress(0)

      shardRefs.current.forEach((el) => {
        if (el) gsap.set(el, { opacity: 0, x: 0, y: 0, rotation: 0 })
      })
      gsap.set(crackSvgRef.current, { opacity: 0 })
      crackLinesRef.current.forEach((line) => {
        if (line) gsap.set(line, { strokeDashoffset: 1 })
      })
      clawMarksRef.current.forEach((path) => {
        if (path) gsap.set(path, { opacity: 0, strokeDashoffset: 1 })
      })
      gsap.set(impactRingRef.current, { scale: 0.2, opacity: 0, transformOrigin: '50px 62px' })
      gsap.set(barAssembly, { opacity: 0, y: 10 })
      gsap.set(counterWrapRef.current, { opacity: 0, y: 8 })

      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = prevOverflow
          dispatchReveal()
          setVisible(false)
        },
      })
      if (!isDesktopDock) {
        gsap.ticker.lagSmoothing(33, 16)
        gsap.set(rig, { opacity: 1, scaleX: 0.94, scaleY: 0.94 })
      }
      tl.timeScale(1.28)
      tlRef.current = tl

      // ACT 1 (0.00s -> 1.72s): Calm arrival & eye-tracking across razor-thin hairline (00 -> 94)
      tl.to(rig, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.5, ease: 'power3.out' }, 0.04)
      tl.to(barAssembly, { opacity: 1, y: 0, duration: 0.44, ease: 'power3.out' }, 0.08)
      tl.to(counterWrapRef.current, { opacity: 1, y: 0, duration: 0.44, ease: 'power3.out' }, 0.12)

      tl.to(
        progress,
        {
          value: 94,
          duration: 1.52,
          ease: 'power2.out',
          onUpdate: () => updateProgress(progress.value),
        },
        0.18
      )
      tl.to(
        rig,
        {
          eyeLookX: 0.85,
          eyeLookY: 0.58,
          headTilt: 0.08,
          duration: 1.48,
          ease: 'power2.out',
        },
        0.2
      )

      // Natural slow blink mid-track
      tl.to(rig, { squint: 1, duration: 0.07, ease: 'power2.in' }, 0.9)
      tl.to(rig, { squint: 0, duration: 0.1, ease: 'power2.out' }, 0.99)

      // ACT 2 (1.72s -> 2.28s): Line stalls at 94% — Exact Ref-2 Grumpy Squint!
      tl.call(() => updateProgress(93), [], 1.8)
      tl.call(() => updateProgress(94), [], 1.94)
      tl.to(
        rig,
        {
          squint: 0.48,
          headTilt: -0.09,
          headY: 3,
          eyeLookX: 0.15,
          eyeLookY: 0.72,
          tailSpeed: 6.2,
          tailAmp: 0.17,
          duration: 0.28,
          ease: 'power2.out',
        },
        1.76
      )

      // ACT 3 (2.28s -> 2.95s): Paw Swipe #1 + 3 Crisp Claw Scratch Marks (Ref 4!)
      tl.to(
        rig,
        {
          pawVisible: 1,
          pawAngle: -1.15,
          pawX: 10,
          pawY: -12,
          headTilt: -0.04,
          duration: 0.2,
          ease: 'power2.out',
        },
        2.28
      )
      // Fast diagonal swat!
      tl.to(
        rig,
        {
          pawAngle: 0.42,
          pawX: -12,
          pawY: 16,
          headTilt: 0.06,
          duration: 0.1,
          ease: 'power4.in',
        },
        2.48
      )
      tl.to(
        rig,
        {
          pawVisible: 0,
          pawAngle: 0,
          pawX: 0,
          pawY: 0,
          duration: 0.16,
          ease: 'power2.out',
        },
        2.64
      )

      // Impact #1 consequences at 2.57s: 3 crisp claw marks flash + bar bends crookedly
      tl.call(
        () => {
          playClick('detent')
          updateProgress(98)
        },
        [],
        2.57
      )
      tl.to(
        clawMarksRef.current.filter(Boolean),
        {
          opacity: 0.9,
          strokeDashoffset: 0,
          duration: 0.14,
          stagger: 0.03,
          ease: 'power3.out',
        },
        2.57
      )
      tl.to(barAssembly, { rotation: 3.2, y: 4, duration: 0.16, ease: 'back.out(2.6)' }, 2.57)
      tl.to(counterWrapRef.current, { rotation: -4, y: 3, duration: 0.16, ease: 'back.out(2.2)' }, 2.57)
      tl.to(breakZone, { x: -4, y: 3, duration: 0.05, ease: 'power2.out' }, 2.57)
      tl.to(breakZone, { x: 3, y: -2, duration: 0.05, ease: 'power2.out' }, 2.62)
      tl.to(breakZone, { x: 0, y: 0, duration: 0.08, ease: 'power2.out' }, 2.67)

      // ACT 4 (2.92s -> 3.74s): Transition into Iconic Ref-2 Bottom-Right Pounce Crouch -> Leap -> SLAM!
      // Quick squash transition into crouched silhouette
      tl.to(rig, { scaleY: 0.84, scaleX: 1.12, duration: 0.14, ease: 'power2.in' }, 2.92)
      tl.set(
        rig,
        {
          crouchMix: 1,
          squint: 0.44,
          pupilScale: 1.28,
          eyeLookX: 0.05,
          eyeLookY: 0.3,
        },
        3.06
      )
      tl.to(
        rig,
        {
          scaleY: 0.96,
          scaleX: 1.04,
          wiggleAmp: 0.72, // classic playful pre-pounce butt wiggle!
          duration: 0.24,
          ease: 'back.out(1.8)',
        },
        3.06
      )
      tl.to(rig, { wiggleAmp: 0, duration: 0.06 }, 3.36)

      // Athletic spring UP
      tl.to(
        rig,
        {
          y: -64,
          scaleY: 1.14,
          scaleX: 0.9,
          squint: 0.02, // eyes snap wide open mid-leap!
          pupilScale: 1.4,
          duration: 0.2,
          ease: 'power2.out',
        },
        3.4
      )
      // FULL POUNCE SLAM ONTO THE BENT HAIRLINE!
      tl.to(
        rig,
        {
          y: 16,
          scaleY: 0.82,
          scaleX: 1.16,
          duration: 0.11,
          ease: 'power4.in',
        },
        3.6
      )

      // ACT 5 (3.71s -> 4.86s): SHATTER & GRAVITY COLLAPSE (Desktop + Mobile 5-Shard Shatter)
      if (!isDesktopDock) {
        tl.call(
          () => {
            playClick('stamp')
            updateProgress(100)
            shardRefs.current.forEach((el) => {
              if (el) {
                el.style.filter = 'none'
                el.style.opacity = '1'
              }
            })
          },
          [],
          3.71
        )
        tl.to(intactWall, { opacity: 0, duration: 0.05, ease: 'none' }, 3.71)

        // Impact jolt + architectural fracture lines
        tl.to(breakZone, { y: 8, duration: 0.05, ease: 'power3.out' }, 3.71)
        tl.to(breakZone, { x: -5, y: -4, duration: 0.05, ease: 'power2.out' }, 3.76)
        tl.to(breakZone, { x: 0, y: 0, duration: 0.08, ease: 'power2.out' }, 3.81)

        tl.set(crackSvgRef.current, { opacity: 1 }, 3.71)
        tl.to(impactRingRef.current, { scale: 2.7, opacity: 0.9, duration: 0.14, ease: 'power2.out' }, 3.71)
        tl.to(impactRingRef.current, { opacity: 0, duration: 0.18, ease: 'power2.out' }, 3.81)
        tl.to(
          crackLinesRef.current.filter(Boolean),
          { strokeDashoffset: 0, duration: 0.13, ease: 'power3.out', stagger: 0.01 },
          3.71
        )
        tl.to(
          [crackSvgRef.current, ...clawMarksRef.current.filter(Boolean)],
          { opacity: 0, duration: 0.26, ease: 'power2.out' },
          3.92
        )
        tl.to(skipBtnRef.current, { opacity: 0, duration: 0.16, ease: 'power2.out' }, 3.71)

        // Unlock scrolling & fire Hero/Console text reveal right as the shards separate
        tl.add(() => {
          document.documentElement.style.overflow = prevOverflow
          dispatchReveal()
        }, 4.04)

        // Thin progress hairline snaps cleanly in two halves & drops
        tl.to(
          barLeftHalfRef.current,
          { x: -96, y: '66vh', rotation: -36, opacity: 0, duration: 0.82, ease: 'power3.in' },
          3.73
        )
        tl.to(
          barRightHalfRef.current,
          { x: 104, y: '70vh', rotation: 40, opacity: 0, duration: 0.84, ease: 'power3.in' },
          3.73
        )
        tl.to(
          counterWrapRef.current,
          { x: 36, y: '62vh', rotation: 22, opacity: 0, duration: 0.78, ease: 'power3.in' },
          3.75
        )

        // Charcoal cat drops playfully down through the opening without GPU tile tearing
        tl.to(
          catWrap,
          { y: '68vh', x: 18, rotation: 14, scale: 0.92, opacity: 0, duration: 0.86, ease: 'power3.in' },
          3.78
        )

        // 5 Signal-Red geometric slabs fall cleanly under gravity just like desktop
        SHARDS.forEach((shard, idx) => {
          const el = shardRefs.current[idx]
          if (!el) return
          tl.to(
            el,
            {
              x: shard.dx,
              y: `${shard.dy}vh`,
              rotation: shard.rot,
              duration: 0.94,
              ease: 'power3.in',
            },
            3.76 + shard.delay
          )
        })
      } else {
        tl.call(
          () => {
            playClick('stamp')
            updateProgress(100)
            intactWall.style.opacity = '0'
            shardRefs.current.forEach((el) => {
              if (el) el.style.opacity = '1'
            })
          },
          [],
          3.71
        )

        // Impact jolt + architectural fracture lines
        tl.to(breakZone, { y: 8, duration: 0.05, ease: 'power3.out' }, 3.71)
        tl.to(breakZone, { x: -5, y: -4, duration: 0.05, ease: 'power2.out' }, 3.76)
        tl.to(breakZone, { x: 0, y: 0, duration: 0.08, ease: 'power2.out' }, 3.81)

        tl.set(crackSvgRef.current, { opacity: 1 }, 3.71)
        tl.to(impactRingRef.current, { scale: 2.7, opacity: 0.9, duration: 0.14, ease: 'power2.out' }, 3.71)
        tl.to(impactRingRef.current, { opacity: 0, duration: 0.18, ease: 'power2.out' }, 3.81)
        tl.to(
          crackLinesRef.current.filter(Boolean),
          { strokeDashoffset: 0, duration: 0.13, ease: 'power3.out', stagger: 0.01 },
          3.71
        )
        tl.to(
          [crackSvgRef.current, ...clawMarksRef.current.filter(Boolean)],
          { opacity: 0, duration: 0.18, ease: 'power2.out' },
          3.86
        )
        tl.to(skipBtnRef.current, { opacity: 0, duration: 0.16, ease: 'power2.out' }, 3.71)

        // Unlock scrolling & fire Hero reveal right as the wall opens
        tl.add(() => {
          document.documentElement.style.overflow = prevOverflow
          dispatchReveal()
        }, 3.84)

        // Thin progress hairline snaps cleanly in two halves & drops
        tl.to(
          barLeftHalfRef.current,
          { x: -96, y: '66vh', rotation: -36, opacity: 0, duration: 0.82, ease: 'power3.in' },
          3.73
        )
        tl.to(
          barRightHalfRef.current,
          { x: 104, y: '70vh', rotation: 40, opacity: 0, duration: 0.84, ease: 'power3.in' },
          3.73
        )
        tl.to(
          counterWrapRef.current,
          { x: 36, y: '62vh', rotation: 22, opacity: 0, duration: 0.78, ease: 'power3.in' },
          3.75
        )

        // Charcoal cat drops playfully down through the opening
        tl.to(
          catWrap,
          { y: '68vh', x: 18, rotation: 14, scale: 0.92, opacity: 0, duration: 0.86, ease: 'power3.in' },
          3.78
        )

        // 5 Signal-Red geometric slabs fall cleanly under gravity
        SHARDS.forEach((shard, idx) => {
          const el = shardRefs.current[idx]
          if (!el) return
          tl.to(
            el,
            {
              x: shard.dx,
              y: `${shard.dy}vh`,
              rotation: shard.rot,
              duration: 0.94,
              ease: 'power3.in',
            },
            3.76 + shard.delay
          )
        })
      }

      // Desktop left console dock crossfades smoothly onto LeftConsole
      if (isDesktopDock && leftDockRef.current) {
        tl.to(
          leftDockRef.current,
          { opacity: 0, duration: 0.44, ease: 'sine.inOut' },
          4.38
        )
      }
    }, root)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault()
        tlRef.current?.progress(1, true)
        document.documentElement.style.overflow = prevOverflow
        dispatchReveal()
        setVisible(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.cancelAnimationFrame(rafId)
      gsap.ticker.lagSmoothing(500, 33)
      document.documentElement.style.overflow = prevOverflow
      scrollState.lenis?.start()
      ctx.revert()
    }
  }, [visible])

  const handleSkip = () => {
    playClick('tick')
    tlRef.current?.progress(1, true)
    document.documentElement.style.overflow = ''
    dispatchReveal()
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      ref={rootRef}
      role="presentation"
      onClick={handleSkip}
      className="fixed inset-0 z-[9999] cursor-pointer select-none overflow-hidden"
    >
      {/* Desktop Left Console Dock — pixel-locked to LeftConsole */}
      <div
        ref={leftDockRef}
        className="fixed inset-y-0 left-0 z-20 hidden w-[304px] flex-col justify-between bg-[#E84133] px-[32px] py-[32px] text-[#FAF8F2] lg:flex xl:w-[336px]"
        style={{
          borderRight: '1px solid rgba(20, 20, 18, 0.10)',
          willChange: 'opacity',
        }}
      >
        <div className="inline-flex items-center gap-[8px]">
          <IntroMonogram />
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-white">
              {site.name}
            </span>
            <span className="mt-[4px] text-[11px] font-normal tracking-[-0.005em] text-[#FAF8F2]/75">
              UI & Visual Systems
            </span>
          </div>
        </div>

        <span className="text-[12px] font-normal tracking-[-0.01em] text-[#FAF8F2]/68">
          © Robin
        </span>
      </div>

      {/* Breakable Signal-Red Stage */}
      <div
        ref={breakZoneRef}
        className="fixed inset-0 z-10 overflow-hidden lg:left-[304px] xl:left-[336px]"
        style={{ willChange: 'transform' }}
      >
        {/* Intact Signal-Red Wall prior to smash */}
        <div
          ref={intactWallRef}
          className="absolute inset-0 bg-[#E84133]"
          style={{ willChange: 'opacity' }}
        />

        {/* 5 Watertight Geometric Shards */}
        {SHARDS.map((shard, idx) => (
          <div
            key={idx}
            ref={(el) => {
              shardRefs.current[idx] = el
            }}
            className="pointer-events-none absolute inset-0 bg-[#E84133]"
            style={{
              clipPath: shard.clip,
              willChange: 'transform, opacity',
              filter: 'drop-shadow(0 18px 28px rgba(20, 20, 18, 0.24))',
            }}
          />
        ))}

        {/* Fracture Rays radiating from impact epicenter (50%, 62%) */}
        <svg
          ref={crackSvgRef}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <circle
            ref={impactRingRef}
            cx="50"
            cy="62"
            r="3.2"
            fill="none"
            stroke="#FAF8F2"
            strokeWidth="0.4"
            vectorEffect="non-scaling-stroke"
          />
          {[
            [0, 50],
            [56, 0],
            [100, 46],
            [74, 100],
            [26, 100],
          ].map(([x2, y2], idx) => (
            <line
              key={idx}
              ref={(el) => {
                crackLinesRef.current[idx] = el
              }}
              x1="50"
              y1="62"
              x2={x2}
              y2={y2}
              stroke="#FAF8F2"
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray="1"
            />
          ))}
        </svg>

        {/* Mobile Brand Mark */}
        <div className="pointer-events-none absolute top-[24px] left-[24px] z-20 inline-flex items-center gap-[8px] text-[#FAF8F2] lg:hidden">
          <IntroMonogram />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-white">
            {site.name}
          </span>
        </div>

        {/* Center Editorial Composition locked to Impact Epicenter (50%, 62%) */}
        <div className="pointer-events-none absolute top-[62%] left-1/2 z-30 flex w-full max-w-[320px] -translate-x-1/2 -translate-y-[84%] flex-col items-center px-[24px] sm:max-w-[360px]">
          {/* Fluffy Japanese Stippled Charcoal Cat Canvas */}
          <div
            ref={catWrapRef}
            className="relative -mb-[26px] w-[300px] sm:w-[344px]"
            style={{ willChange: 'transform, opacity' }}
          >
            <canvas
              ref={catCanvasRef}
              className="block h-auto w-full"
              style={{ aspectRatio: '400 / 320' }}
            />

            {/* Crisp Editorial Claw Scratch Marks (Appear on Swipe #1) */}
            <svg
              viewBox="0 0 80 64"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute right-[36px] bottom-[8px] h-[56px] w-[72px] overflow-visible"
            >
              {[
                'M 58 6 Q 38 24 22 50',
                'M 68 12 Q 48 30 32 56',
                'M 76 22 Q 58 38 44 58',
              ].map((d, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    clawMarksRef.current[i] = el
                  }}
                  d={d}
                  stroke="#FAF8F2"
                  strokeWidth={i === 1 ? '2.2' : '1.7'}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                />
              ))}
            </svg>
          </div>

          {/* Ultra-Minimal Swiss Hairline Progress Bar (Zero Clunky Box) */}
          <div
            ref={barAssemblyRef}
            className="relative flex w-full items-center"
            style={{ willChange: 'transform, opacity' }}
          >
            <div
              ref={barLeftHalfRef}
              className="relative h-[2px] w-1/2 overflow-hidden rounded-l-full bg-[#FAF8F2]/26"
              style={{ transformOrigin: 'right center', willChange: 'transform, opacity' }}
            >
              <div
                ref={fillLeftRef}
                className="h-full w-full origin-left bg-[#FAF8F2]"
                style={{ transform: 'scaleX(0)', willChange: 'transform' }}
              />
            </div>

            <div
              ref={barRightHalfRef}
              className="relative h-[2px] w-1/2 overflow-hidden rounded-r-full bg-[#FAF8F2]/26"
              style={{ transformOrigin: 'left center', willChange: 'transform, opacity' }}
            >
              <div
                ref={fillRightRef}
                className="h-full w-full origin-left bg-[#FAF8F2]"
                style={{ transform: 'scaleX(0)', willChange: 'transform' }}
              />
            </div>
          </div>

          {/* Clean Borderless Editorial Tabular Numeral */}
          <div
            ref={counterWrapRef}
            className="mt-[16px] flex items-baseline justify-center gap-[2px] text-[#FAF8F2]"
            style={{ willChange: 'transform, opacity' }}
          >
            <span
              ref={counterRef}
              className="text-[28px] font-light leading-none tracking-[-0.04em] tnum"
            >
              00
            </span>
            <span className="text-[12px] font-medium text-[#FAF8F2]/62">%</span>
          </div>
        </div>

        {/* Minimal Skip Button */}
        <button
          ref={skipBtnRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleSkip()
          }}
          className="absolute right-[24px] bottom-[calc(24px+env(safe-area-inset-bottom))] z-30 rounded-[8px] px-[12px] py-[8px] text-[12px] font-medium tracking-[-0.01em] text-[#FAF8F2]/65 transition-colors duration-200 hover:text-[#FAF8F2] sm:right-[32px] sm:bottom-[32px]"
        >
          Skip
        </button>
      </div>
    </div>
  )
}
