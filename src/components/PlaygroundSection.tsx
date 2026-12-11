import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { getPaperGrainDataUrl } from '../lib/paper'
import {
  playClick,
  playPaperSlide,
  startBowDraw,
  startDragWhoosh,
  stopBowDraw,
  stopDragWhoosh,
  updateBowDraw,
  updateDragWhoosh,
} from '../lib/sfx'
import {
  clampToLimits,
  computeMobileDragLimits,
  getDocumentClampDelta,
  getNextDragZIndex,
  type DragLimits,
} from '../utils/dragZIndex'
import {
  beginPendingRedPanelDock,
  commitPendingRedPanelDock,
  dockToRedPanel,
  getViewportClampDelta,
  isElementOverRedPanel,
  undockFromRedPanel,
} from '../utils/redPanelDock'
import { attachTouchCaptureGuard } from '../utils/touchDrag'
import { useLanguage } from '../context/LanguageContext'

gsap.registerPlugin(Draggable)

interface InkImpression {
  id: number
  x: number
  y: number
  rotation: number
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const DIAL_TICKS = Array.from({ length: 8 }, (_, i) => i * 45)
const KNURL_NOTCHES = Array.from({ length: 36 }, (_, i) => i * 10)

const TAG_BARCODE: [number, number][] = [
  [0, 1.5], [3, 1], [5.5, 2], [9, 1], [11.5, 1.5], [14.5, 1],
  [17, 2.5], [21, 1], [23.5, 1.5], [26.5, 1], [29, 2],
]

// Tether stage (184 x 272): anchor rivet at (92, 14); tag (136 x 196) at left:24, top:62
const ANCHOR_X = 92
const ANCHOR_Y = 14
const TAG_CENTER_Y = 160
const EYELET_OFFSET_Y = 82

// Art-directed subtle resting angles for the 7 curated studio pieces
const REST_ROTS = {
  clicker: -2,
  tag: 2.2,
  stamp: 2.6,
  flipCard: -2.6,
  dial: 0,
  switchUnit: 1.6,
  disc01: -4,
} as const

// Smooth curved-top leather pocket silhouette (388 x 218 — kept 100% intact)
const FRONT_POCKET_PATH =
  'M 0 18 C 76 18, 128 42, 194 42 C 260 42, 312 18, 388 18 L 388 184 C 388 203, 373 218, 354 218 L 34 218 C 15 218, 0 203, 0 184 Z'

const FRONT_STITCH_TOP_PATH =
  'M 10 26 C 80 26, 130 50, 194 50 C 258 50, 308 26, 378 26'

const FRONT_STITCH_PERIMETER_PATH =
  'M 9 28 V 184 C 9 198, 20 209, 34 209 H 354 C 368 209, 379 198, 379 184 V 28'

/**
 * Single vertical rolling odometer drum digit (0–9) using pure GPU translate3d.
 */
function DrumDigit({ value }: { value: number }) {
  return (
    <div className="relative h-[32px] w-[24px] overflow-hidden">
      <div
        className="flex flex-col"
        style={{
          transform: `translate3d(0, ${-value * 32}px, 0)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1.24, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[32px] w-[24px] items-center justify-center text-[20px] font-semibold leading-none text-[#F7F7F5] tnum select-none"
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  )
}

/**
 * Open Dots-Background Designer Desk Sandbox + Curved Tan "Robin" Leather Pouch (`id="playground"`).
 * Houses 7 curated, interactive tactile studio objects arranged in two balanced centered rows above
 * the debossed tan leather pouch: TC-01 tally counter, spring-tethered Studio pass, APPROVED seal
 * stamp, flippable type specimen card, rotary dial cap, SW-01 detent switch, and knurled 01 weight.
 */
export function PlaygroundSection() {
  const { lang, t } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const sandboxRef = useRef<HTMLDivElement>(null)
  const pouchRef = useRef<HTMLButtonElement>(null)
  const peekingRef = useRef<HTMLDivElement>(null)

  // Row 1 — 3 Signature Hero Pieces
  const clickerRef = useRef<HTMLDivElement>(null)
  const plungerRef = useRef<HTMLButtonElement>(null)
  const tagRef = useRef<HTMLDivElement>(null)
  const cordGroupRef = useRef<HTMLDivElement>(null)
  const cordPathRef = useRef<SVGPathElement>(null)
  const stampRef = useRef<HTMLDivElement>(null)

  // Row 2 — 4 Compact Tactile Controls (Total = 7)
  const flipCardRef = useRef<HTMLDivElement>(null)
  const flipInnerRef = useRef<HTMLDivElement>(null)
  const dialRef = useRef<HTMLDivElement>(null)
  const dialRotorRef = useRef<HTMLDivElement>(null)
  const switchUnitRef = useRef<HTMLDivElement>(null)
  const disc01Ref = useRef<HTMLDivElement>(null)

  const draggablesRef = useRef<Draggable[]>([])
  const isDesktopDraggableRef = useRef(false)
  const inkIdRef = useRef(1)
  const isOpenRef = useRef(true)
  const isAnimatingRef = useRef(false)
  const dialAngleRef = useRef(-45)
  const cardFlippedRef = useRef(false)
  const discSpinRef = useRef(REST_ROTS.disc01)

  const [isOpen, setIsOpen] = useState(true)
  const [count, setCount] = useState(0)
  const [switchOn, setSwitchOn] = useState(true)
  const [inkMarks, setInkMarks] = useState<InkImpression[]>([])
  const [paperGrainUrl, setPaperGrainUrl] = useState('')

  useEffect(() => {
    setPaperGrainUrl(getPaperGrainDataUrl())
  }, [])

  /**
   * Computes exact GSAP (x, y) delta from an element's home resting center
   * down into its matching tucked slot behind the curved front leather lip.
   */
  const getDeltaToPouchSlot = useCallback(
    (el: HTMLElement, mouthOffsetX = 0, pocketOffsetY = 154): { dx: number; dy: number } => {
      const pouchEl = pouchRef.current
      if (!pouchEl) return { dx: 0, dy: 280 }
      const pRect = pouchEl.getBoundingClientRect()
      const eRect = el.getBoundingClientRect()
      const curX = Number(gsap.getProperty(el, 'x')) || 0
      const curY = Number(gsap.getProperty(el, 'y')) || 0
      const homeCx = eRect.left + eRect.width / 2 - curX
      const homeCy = eRect.top + eRect.height / 2 - curY
      const mouthScale = Math.min(1, pRect.width / 388)
      const pocketX = pRect.left + pRect.width / 2 + mouthOffsetX * mouthScale
      const pocketY = pRect.top + pocketOffsetY
      return { dx: pocketX - homeCx, dy: pocketY - homeCy }
    },
    []
  )

  /**
   * Recomputes the woven elastic cord SVG path directly from the tag's live GSAP transform.
   */
  const updateElasticCord = useCallback(() => {
    const tagEl = tagRef.current
    const cordEl = cordPathRef.current
    if (!tagEl || !cordEl) return

    const dx = Number(gsap.getProperty(tagEl, 'x')) || 0
    const dy = Number(gsap.getProperty(tagEl, 'y')) || 0
    const rotDeg = Number(gsap.getProperty(tagEl, 'rotation')) || 0
    const rad = (rotDeg * Math.PI) / 180

    const gx = ANCHOR_X + dx + EYELET_OFFSET_Y * Math.sin(rad)
    const gy = TAG_CENTER_Y + dy - EYELET_OFFSET_Y * Math.cos(rad)

    const dist = Math.hypot(gx - ANCHOR_X, gy - ANCHOR_Y)
    const mx = (ANCHOR_X + gx) * 0.5
    const my = (ANCHOR_Y + gy) * 0.5
    const slackSag = Math.max(0, (108 - dist) * 0.14)

    cordEl.setAttribute(
      'd',
      `M ${ANCHOR_X} ${ANCHOR_Y} Q ${mx.toFixed(1)} ${(my + slackSag).toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)}`
    )
  }, [])

  const triggerStampImpression = useCallback(() => {
    if (!isOpenRef.current) return
    const stampEl = stampRef.current
    const stageEl = sandboxRef.current
    if (!stampEl || !stageEl) return

    playClick('detent')

    const stageRect = stageEl.getBoundingClientRect()
    const stampRect = stampEl.getBoundingClientRect()
    const x = stampRect.left + stampRect.width / 2 - stageRect.left
    const y = stampRect.top + stampRect.height / 2 - stageRect.top

    const impression: InkImpression = {
      id: inkIdRef.current++,
      x,
      y,
      rotation: Number((Math.random() * 14 - 7).toFixed(1)),
    }

    setInkMarks((prev) => [...prev.slice(-13), impression])

    const baseY = Number(gsap.getProperty(stampEl, 'y')) || 0
    gsap
      .timeline({ overwrite: 'auto' })
      .to(stampEl, {
        scale: 0.93,
        y: baseY + 5,
        duration: 0.08,
        ease: 'power2.in',
        force3D: true,
      })
      .to(stampEl, {
        scale: 1,
        y: baseY,
        duration: 0.3,
        ease: 'back.out(2.0)',
        force3D: true,
      })
  }, [])

  const triggerDialStep = useCallback(() => {
    if (!isOpenRef.current) return
    playClick('tick')
    dialAngleRef.current += 45
    const rotor = dialRotorRef.current
    if (rotor) {
      gsap.to(rotor, {
        rotation: dialAngleRef.current,
        duration: 0.34,
        ease: 'back.out(1.7)',
        force3D: true,
        overwrite: true,
      })
    }
  }, [])

  const triggerFlipCard = useCallback(() => {
    if (!isOpenRef.current) return
    const inner = flipInnerRef.current
    if (!inner) return
    playClick('detent')
    cardFlippedRef.current = !cardFlippedRef.current
    gsap.to(inner, {
      rotateY: cardFlippedRef.current ? 180 : 0,
      duration: 0.64,
      ease: 'power3.inOut',
      force3D: true,
      overwrite: true,
    })
  }, [])

  const triggerDiscSpin = useCallback(() => {
    if (!isOpenRef.current) return
    const disc = disc01Ref.current
    if (!disc) return
    playClick('tick')
    discSpinRef.current += 360
    gsap.to(disc, {
      rotation: discSpinRef.current,
      duration: 0.62,
      ease: 'power3.out',
      force3D: true,
      overwrite: 'auto',
    })
  }, [])

  const handleClickerIncrement = () => {
    if (!isOpenRef.current) return
    playClick('detent')
    setCount((prev) => (prev + 1) % 1000)

    const keycap = plungerRef.current
    if (keycap) {
      gsap.fromTo(
        keycap,
        { y: 2.5, scale: 0.985 },
        {
          y: 0,
          scale: 1,
          duration: 0.24,
          ease: 'back.out(2.2)',
          force3D: true,
          overwrite: true,
        }
      )
    }
  }

  const handleClickerZero = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!isOpenRef.current || count === 0) return
    playClick('tick')
    setCount(0)
  }

  const handleToggleSwitch = () => {
    if (!isOpenRef.current) return
    playClick('detent')
    setSwitchOn((prev) => !prev)
  }

  const getAllItemSpecs = useCallback(
    () => [
      { el: clickerRef.current, restRot: REST_ROTS.clicker, zIndex: '14', mouthOffsetX: -76, pocketOffsetY: 156, packScale: 0.68, isTag: false },
      { el: tagRef.current, restRot: REST_ROTS.tag, zIndex: '15', mouthOffsetX: 0, pocketOffsetY: 158, packScale: 0.68, isTag: true },
      { el: stampRef.current, restRot: REST_ROTS.stamp, zIndex: '16', mouthOffsetX: 78, pocketOffsetY: 152, packScale: 0.72, isTag: false },
      { el: flipCardRef.current, restRot: REST_ROTS.flipCard, zIndex: '14', mouthOffsetX: -82, pocketOffsetY: 150, packScale: 0.74, isTag: false },
      { el: dialRef.current, restRot: REST_ROTS.dial, zIndex: '14', mouthOffsetX: -28, pocketOffsetY: 150, packScale: 0.76, isTag: false },
      { el: switchUnitRef.current, restRot: REST_ROTS.switchUnit, zIndex: '14', mouthOffsetX: 30, pocketOffsetY: 150, packScale: 0.76, isTag: false },
      { el: disc01Ref.current, restRot: REST_ROTS.disc01, zIndex: '14', mouthOffsetX: 88, pocketOffsetY: 150, packScale: 0.76, isTag: false },
    ],
    []
  )

  /**
   * Unpacks all 7 studio pieces smoothly upward from behind the curved front leather lip
   * onto their resting positions on the Dots canvas.
   */
  const unpackFromPouch = useCallback(() => {
    if (isAnimatingRef.current) return
    isAnimatingRef.current = true
    isOpenRef.current = true
    setIsOpen(true)

    playClick('detent')
    window.setTimeout(() => playPaperSlide(), 75)

    const specs = getAllItemSpecs()
    const tl = gsap.timeline({
      onComplete: () => {
        specs.forEach(({ el, zIndex }) => {
          if (!el) return
          el.style.zIndex = zIndex
          el.style.pointerEvents = 'auto'
        })
        isAnimatingRef.current = false
        updateElasticCord()
        draggablesRef.current.forEach((d) => d.update())
      },
    })

    // Gently tuck static peeking edges away before the real objects emerge
    if (peekingRef.current) {
      tl.to(
        peekingRef.current,
        {
          y: 16,
          opacity: 0,
          duration: 0.16,
          ease: 'power2.in',
          force3D: true,
          overwrite: 'auto',
        },
        0
      )
    }

    specs.forEach(({ el, restRot, zIndex, mouthOffsetX, pocketOffsetY, packScale, isTag }, idx) => {
      if (!el) return
      undockFromRedPanel(el)
      gsap.killTweensOf(el)
      // Layer strictly between back leather wall (z-2) and front leather pocket (z-12) while emerging
      el.style.zIndex = '8'
      el.style.pointerEvents = 'none'

      const { dx, dy } = getDeltaToPouchSlot(el, mouthOffsetX, pocketOffsetY)
      const tuckRot = Number((mouthOffsetX * 0.05).toFixed(1))

      gsap.set(el, {
        x: dx,
        y: dy,
        scale: packScale,
        opacity: 0,
        rotation: tuckRot,
        force3D: true,
      })

      const startAt = 0.05 + idx * 0.042

      // Fade in quickly while still emerging from behind the leather lip
      tl.to(
        el,
        {
          opacity: 1,
          duration: 0.14,
          ease: 'power1.out',
        },
        startAt
      )

      // Smooth, grounded upward glide out of the pouch to resting position
      tl.to(
        el,
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: restRot,
          duration: 0.62,
          ease: 'power3.out',
          force3D: true,
          onUpdate: isTag ? updateElasticCord : undefined,
          onComplete: () => {
            el.style.zIndex = zIndex
            el.style.pointerEvents = 'auto'
          },
        },
        startAt
      )
    })

    if (cordGroupRef.current) {
      tl.fromTo(
        cordGroupRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' },
        0.38
      )
    }
  }, [getAllItemSpecs, getDeltaToPouchSlot, updateElasticCord])

  /**
   * Packs all 7 items smoothly down behind the curved front lip of the leather pouch
   * and resets every interactive state cleanly.
   */
  const packIntoPouch = useCallback(() => {
    if (isAnimatingRef.current) return
    isAnimatingRef.current = true
    isOpenRef.current = false
    setIsOpen(false)
    setCount(0)
    setSwitchOn(true)
    setInkMarks([])

    dialAngleRef.current = -45
    cardFlippedRef.current = false
    discSpinRef.current = REST_ROTS.disc01

    if (dialRotorRef.current) {
      gsap.set(dialRotorRef.current, { rotation: -45, force3D: true })
    }
    if (flipInnerRef.current) {
      gsap.set(flipInnerRef.current, { rotateY: 0, force3D: true })
    }

    playClick('detent')

    // Pack lower row first, then upper row, so every piece glides cleanly into the pouch mouth
    const specs = [...getAllItemSpecs()].reverse()
    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false
        specs.forEach(({ el }) => {
          if (!el) return
          el.style.pointerEvents = 'none'
        })
        draggablesRef.current.forEach((d) => d.update())
      },
    })

    if (cordGroupRef.current) {
      tl.to(cordGroupRef.current, { opacity: 0, duration: 0.16, ease: 'power2.out' }, 0)
    }

    specs.forEach(({ el, mouthOffsetX, pocketOffsetY, packScale, isTag }, idx) => {
      if (!el) return
      undockFromRedPanel(el)
      gsap.killTweensOf(el)
      // Sandwich between back leather wall (z-2) and front leather pocket (z-12) so items tuck BEHIND the lip
      el.style.zIndex = '8'
      el.style.pointerEvents = 'none'

      const { dx, dy } = getDeltaToPouchSlot(el, mouthOffsetX, pocketOffsetY)
      const tuckRot = Number((mouthOffsetX * 0.05).toFixed(1))
      const startAt = idx * 0.032

      // Stay fully opaque while gliding behind the curved leather front pocket
      tl.to(
        el,
        {
          x: dx,
          y: dy,
          scale: packScale,
          rotation: tuckRot,
          duration: 0.48,
          ease: 'power3.inOut',
          force3D: true,
          onUpdate: isTag ? updateElasticCord : undefined,
        },
        startAt
      )

      // Fade out only during the final tuck once already concealed behind the leather front
      tl.to(
        el,
        {
          opacity: 0,
          duration: 0.14,
          ease: 'power1.in',
        },
        startAt + 0.34
      )
    })

    // Rise peeking tool edges smoothly into place once the real objects have tucked behind the lip
    if (peekingRef.current) {
      tl.fromTo(
        peekingRef.current,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.32,
          ease: 'power3.out',
          force3D: true,
          overwrite: 'auto',
        },
        0.36
      )
    }
  }, [getAllItemSpecs, getDeltaToPouchSlot, updateElasticCord])

  const handleTogglePouch = () => {
    if (isOpenRef.current) {
      packIntoPouch()
    } else {
      unpackFromPouch()
    }
  }

  // Mount-only GSAP Draggable + elastic spring physics setup for all 7 objects
  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return

    const canDrag = typeof window !== 'undefined'
    isDesktopDraggableRef.current = canDrag
    const cleanups: (() => void)[] = []

    const specs = getAllItemSpecs()

    const ctx = gsap.context(() => {
      specs.forEach(({ el, restRot, zIndex }) => {
        if (!el) return
        el.style.zIndex = zIndex
        el.style.pointerEvents = 'auto'
        gsap.set(el, { x: 0, y: 0, scale: 1, opacity: 1, rotation: restRot, force3D: true })
      })
      if (cordGroupRef.current) {
        gsap.set(cordGroupRef.current, { opacity: 1 })
      }
      if (peekingRef.current) {
        gsap.set(peekingRef.current, { y: 16, opacity: 0, force3D: true })
      }
      if (dialRotorRef.current) {
        gsap.set(dialRotorRef.current, { rotation: -45, force3D: true })
      }
      updateElasticCord()

      if (!canDrag) return

      const created: Draggable[] = []

      const attachDeskObject = (
        el: HTMLDivElement | null,
        restRot: number,
        options?: {
          momentum?: boolean
          onClick?: () => void
          dragClickables?: boolean
        }
      ) => {
        if (!el) return
        let lastX = 0
        let lastY = 0
        let vx = 0
        let vy = 0
        let mobileLimits: DragLimits | null = null

        cleanups.push(
          attachTouchCaptureGuard(el, {
            ignoreButtons: options?.dragClickables === false,
          })
        )

        const [instance] = Draggable.create(el, {
          type: 'x,y',
          autoScroll: 0,
          minimumMovement: 5,
          zIndexBoost: false,
          dragClickables: options?.dragClickables ?? true,
          onPressInit() {
            undockFromRedPanel(el)
          },
          onPress() {
            el.style.zIndex = String(getNextDragZIndex())
            lastX = this.x
            lastY = this.y
            vx = 0
            vy = 0
            mobileLimits = computeMobileDragLimits(el, sectionEl, this.x, this.y)
            startDragWhoosh()
            gsap.to(el, {
              scale: 1.04,
              duration: 0.18,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            })
          },
          onDrag() {
            const { x: nx, y: ny, clamped } = clampToLimits(this.x, this.y, mobileLimits)
            if (clamped) {
              gsap.set(el, { x: nx, y: ny, force3D: true })
            }
            vx = nx - lastX
            vy = ny - lastY
            lastX = nx
            lastY = ny
            updateDragWhoosh(Math.hypot(vx, vy))
          },
          onRelease() {
            stopDragWhoosh(true)

            if (mobileLimits) {
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              const glideX = options?.momentum ? Math.max(-56, Math.min(56, vx * 3.4)) : 0
              const glideY = options?.momentum ? Math.max(-56, Math.min(56, vy * 3.4)) : 0
              const { x: finalX, y: finalY } = clampToLimits(
                curX + glideX,
                curY + glideY,
                mobileLimits
              )
              mobileLimits = null
              undockFromRedPanel(el)
              gsap.to(el, {
                x: finalX,
                y: finalY,
                scale: 1,
                rotation: restRot + (options?.momentum ? Math.max(-14, Math.min(14, vx * 0.8)) : 0),
                duration: options?.momentum ? 0.42 : 0.25,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                },
              })
              return
            }

            const overRedPanel = isElementOverRedPanel(el)

            const glideX = options?.momentum && !overRedPanel ? Math.max(-72, Math.min(72, vx * 4.2)) : 0
            const glideY = options?.momentum && !overRedPanel ? Math.max(-72, Math.min(72, vy * 4.2)) : 0

            const { dx, dy } = overRedPanel
              ? getViewportClampDelta(el)
              : getDocumentClampDelta(el)

            const deltaX = dx !== 0 ? dx : glideX
            const deltaY = dy !== 0 ? dy : glideY

            if (Math.abs(deltaX) > 0.5 || Math.abs(deltaY) > 0.5) {
              const dockToken = overRedPanel ? beginPendingRedPanelDock(el) : 0
              if (!overRedPanel) undockFromRedPanel(el)
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              gsap.to(el, {
                x: curX + deltaX,
                y: curY + deltaY,
                scale: 1,
                rotation: restRot + (options?.momentum ? Math.max(-14, Math.min(14, vx * 0.8)) : 0),
                duration: options?.momentum && dx === 0 && dy === 0 ? 0.48 : 0.25,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                  if (overRedPanel) {
                    commitPendingRedPanelDock(el, dockToken)
                  }
                },
              })
            } else {
              if (overRedPanel) {
                dockToRedPanel(el)
              } else {
                undockFromRedPanel(el)
              }
              gsap.to(el, {
                scale: 1,
                duration: 0.3,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
              })
            }
          },
          onClick: options?.onClick,
        })

        created.push(instance)
      }

      // Row 1 — 3 Signature Hero Pieces
      attachDeskObject(clickerRef.current, REST_ROTS.clicker, { dragClickables: false })

      const tagEl = tagRef.current
      if (tagEl) {
        cleanups.push(attachTouchCaptureGuard(tagEl))
        let lastX = 0
        let lastY = 0
        let tagMobileLimits: DragLimits | null = null
        const [tagInstance] = Draggable.create(tagEl, {
          type: 'x,y',
          autoScroll: 0,
          minimumMovement: 5,
          zIndexBoost: false,
          onPress() {
            tagEl.style.zIndex = String(getNextDragZIndex())
            gsap.killTweensOf(tagEl)
            lastX = this.x
            lastY = this.y
            tagMobileLimits = computeMobileDragLimits(tagEl, sectionEl, this.x, this.y)
            startBowDraw()
            gsap.to(tagEl, {
              scale: 1.03,
              duration: 0.16,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            })
          },
          onDrag() {
            const { x: nx, y: ny, clamped } = clampToLimits(this.x, this.y, tagMobileLimits)
            if (clamped) {
              gsap.set(tagEl, { x: nx, y: ny, force3D: true })
            }
            const vx = nx - lastX
            const vy = ny - lastY
            lastX = nx
            lastY = ny
            updateBowDraw(Math.hypot(nx, ny), Math.hypot(vx, vy))

            const swingRot = Math.max(-28, Math.min(28, -nx * 0.16))
            gsap.set(tagEl, { rotation: swingRot, force3D: true })
            updateElasticCord()
          },
          onRelease() {
            tagMobileLimits = null
            stopBowDraw(true, Math.hypot(lastX, lastY))
            gsap.to(tagEl, {
              x: 0,
              y: 0,
              rotation: REST_ROTS.tag,
              scale: 1,
              duration: 1.35,
              ease: 'elastic.out(1.05, 0.36)',
              force3D: true,
              overwrite: true,
              onUpdate: updateElasticCord,
              onComplete: () => {
                updateElasticCord()
                tagInstance.update()
              },
            })
          },
        })
        created.push(tagInstance)
      }

      attachDeskObject(stampRef.current, REST_ROTS.stamp, { onClick: triggerStampImpression })

      // Row 2 — 4 Compact Tactile Controls
      attachDeskObject(flipCardRef.current, REST_ROTS.flipCard, { momentum: true, onClick: triggerFlipCard })
      attachDeskObject(dialRef.current, REST_ROTS.dial, { onClick: triggerDialStep })
      attachDeskObject(switchUnitRef.current, REST_ROTS.switchUnit, { dragClickables: false })
      attachDeskObject(disc01Ref.current, REST_ROTS.disc01, { momentum: true, onClick: triggerDiscSpin })

      draggablesRef.current = created
    }, sectionRef)

    let pouchTween: gsap.core.Tween | null = null
    if (
      sectionEl &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      pouchRef.current
    ) {
      pouchTween = gsap.fromTo(
        pouchRef.current,
        { x: 34, y: 16, opacity: 0.35 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: pouchRef.current,
            start: 'top 95%',
            once: true,
          },
        }
      )
    }

    return () => {
      pouchTween?.kill()
      cleanups.forEach((fn) => fn())
      specs.forEach(({ el }) => undockFromRedPanel(el))
      stopDragWhoosh(false)
      stopBowDraw(false)
      draggablesRef.current.forEach((d) => d.kill())
      draggablesRef.current = []
      isDesktopDraggableRef.current = false
      ctx.revert()
    }
  }, [
    getAllItemSpecs,
    triggerDialStep,
    triggerDiscSpin,
    triggerFlipCard,
    triggerStampImpression,
    updateElasticCord,
  ])

  const hundreds = Math.floor(count / 100) % 10
  const tens = Math.floor(count / 10) % 10
  const ones = count % 10

  return (
    <section
      ref={sectionRef}
      id="playground"
      aria-label="Playground"
      className="relative w-full overflow-visible pt-[64px] pb-[112px] lg:pt-[96px] lg:pb-[160px]"
    >
      {/* Minimal Header matching WorksSection + Reset control */}
      <div className="mb-[36px] flex flex-wrap items-baseline justify-between gap-[24px]">
        <h2 className="leading-[1.06] text-[#141412]">
          <span className="text-[32px] font-semibold tracking-[-0.03em] sm:text-[36px]">{t.playground.headingMain}</span>
          <sup
            className="ml-[6px] align-super text-[11px] font-normal tracking-[0.02em] tnum"
            style={{ color: 'rgba(20, 20, 18, 0.42)' }}
          >
            07
          </sup>
        </h2>

        <button
          type="button"
          onClick={packIntoPouch}
          aria-hidden={!isOpen}
          tabIndex={isOpen ? 0 : -1}
          className={`text-[12px] font-normal tracking-[-0.005em] text-[#141412]/52 transition-opacity duration-300 hover:text-signal ${
            isOpen
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
        >
          {t.playground.resetLabel}
        </button>
      </div>

      {/* Open Sandbox directly over the site's Dots background + Taller Tan Leather Pouch Below */}
      <div ref={sandboxRef} className="relative w-full overflow-visible">
        {/* Circular Signal Red Ink Impressions stamped directly onto the Dots background */}
        {inkMarks.map((mark) => (
          <div
            key={mark.id}
            aria-hidden="true"
            className="pointer-events-none absolute z-0 mix-blend-multiply select-none"
            style={{
              left: `${mark.x}px`,
              top: `${mark.y}px`,
              transform: `translate(-50%, -50%) rotate(${mark.rotation}deg)`,
            }}
          >
            <div
              className="flex size-[84px] flex-col items-center justify-center rounded-full text-signal"
              style={{
                opacity: 0.82,
                boxShadow: 'inset 0 0 0 1.25px rgba(232, 65, 51, 0.88)',
              }}
            >
              <span className="mb-[6px] size-[2.5px] rounded-full bg-signal/80" />
              <span className="border-y border-signal/45 px-[5px] py-[3px] text-[10px] font-semibold leading-none tracking-[0.02em]">{lang === 'ja' ? '承認済' : 'Approved'}</span>
              <span className="mt-[6px] size-[2.5px] rounded-full bg-signal/80" />
            </div>
          </div>
        ))}

        {/* ============================================================
            BALANCED 2-TIER DESK ARRANGEMENT FOR THE 7 CURATED STUDIO ITEMS
           ============================================================ */}
        <div className="relative flex w-full flex-col gap-[32px] overflow-visible py-[16px]">
          {/* ROW 1 — 3 Signature Hero Pieces Centered Above the Pouch */}
          <div className="relative flex flex-wrap items-center justify-center gap-x-[40px] gap-y-[28px] overflow-visible sm:gap-x-[56px] lg:gap-x-[72px]">
            {/* 1. BRAUN / TE MECHANICAL TALLY COUNTER (TC-01) */}
            <div
              ref={clickerRef}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
                background: 'linear-gradient(164deg, #EFEDE6 0%, #E3DFD6 56%, #D7D3C9 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.90), inset 0 -1.5px 0 rgba(20, 20, 18, 0.14), inset 0 0 0 1px rgba(20, 20, 18, 0.08), 0 22px 36px -20px rgba(13, 13, 13, 0.34), 0 4px 10px -4px rgba(13, 13, 13, 0.14)',
              }}
              className="touch-draggable relative flex w-[166px] shrink-0 flex-col rounded-[14px] p-[14px] text-[#141412] cursor-grab active:cursor-grabbing"
              title="Click red keycap to count, or drag instrument"
            >
              <span aria-hidden="true" className="pointer-events-none absolute top-[7px] left-[7px] size-[3.5px] rounded-full bg-[#141412]/20 shadow-[inset_0_0.5px_0.5px_rgba(0,0,0,0.35)]" />
              <span aria-hidden="true" className="pointer-events-none absolute top-[7px] right-[7px] size-[3.5px] rounded-full bg-[#141412]/20 shadow-[inset_0_0.5px_0.5px_rgba(0,0,0,0.35)]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-[7px] left-[7px] size-[3.5px] rounded-full bg-[#141412]/20 shadow-[inset_0_0.5px_0.5px_rgba(0,0,0,0.35)]" />
              <span aria-hidden="true" className="pointer-events-none absolute right-[7px] bottom-[7px] size-[3.5px] rounded-full bg-[#141412]/20 shadow-[inset_0_0.5px_0.5px_rgba(0,0,0,0.35)]" />

              <div className="flex items-center justify-between px-[2px] pt-[2px]">
                <div className="flex items-center gap-[5px]">
                  <span aria-hidden="true" className="size-[4.5px] rounded-full bg-signal" />
                  <span className="text-[9.5px] font-medium tracking-[-0.005em] text-[#141412]/66">
                    Tally · 01
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleClickerZero}
                  aria-label="Reset tally counter to 000"
                  title="Zero counter"
                  className="rounded-[4px] bg-[#141412]/[0.07] px-[6px] py-[1.5px] text-[9px] font-medium tracking-[-0.005em] text-[#141412]/60 transition-colors duration-150 hover:bg-[#141412]/[0.14] hover:text-[#141412]"
                >
                  {lang === "ja" ? "戻す" : "Rst"}
                </button>
              </div>

              <div className="mt-[8px] h-px w-full bg-[#141412]/[0.08]" />

              <div
                className="relative mt-[10px] flex w-full items-center justify-center gap-[3px] overflow-hidden rounded-[6px] bg-[#161614] px-[10px] py-[8px]"
                style={{
                  boxShadow:
                    'inset 0 2px 6px rgba(0, 0, 0, 0.78), inset 0 0 0 1px rgba(0, 0, 0, 0.38), 0 1px 0 rgba(255, 255, 255, 0.65)',
                }}
              >
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-[4px] h-[1px] w-[4px] -translate-y-1/2 bg-signal/80" />
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-[4px] h-[1px] w-[4px] -translate-y-1/2 bg-signal/80" />

                <DrumDigit value={hundreds} />
                <span aria-hidden="true" className="h-[22px] w-px bg-white/[0.08]" />
                <DrumDigit value={tens} />
                <span aria-hidden="true" className="h-[22px] w-px bg-white/[0.08]" />
                <DrumDigit value={ones} />

                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[9px]" style={{ background: 'linear-gradient(180deg, rgba(14,14,12,0.82) 0%, rgba(14,14,12,0) 100%)' }} />
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[9px]" style={{ background: 'linear-gradient(0deg, rgba(14,14,12,0.82) 0%, rgba(14,14,12,0) 100%)' }} />
              </div>

              <div
                className="mt-[12px] rounded-[8px] bg-[#22211E] p-[3px] pb-[5px]"
                style={{ boxShadow: 'inset 0 1.5px 3px rgba(0, 0, 0, 0.65), 0 1px 0 rgba(255, 255, 255, 0.72)' }}
              >
                <button
                  ref={plungerRef}
                  type="button"
                  onClick={handleClickerIncrement}
                  aria-label={`Increment tally counter (current count ${count})`}
                  className="relative flex h-[38px] w-full items-center justify-between rounded-[6px] px-[12px] text-[#FAF8F2] focus-visible:outline-[#141412]"
                  style={{
                    willChange: 'transform',
                    background: 'linear-gradient(180deg, #EE4C3D 0%, #E84133 52%, #DA3628 100%)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -1px 2px rgba(120, 22, 14, 0.35), 0 2.5px 0 #9E2318',
                  }}
                >
                  <span className="text-[10.5px] font-medium tracking-[-0.005em] text-[#FAF8F2]/92">{lang === 'ja' ? '押す' : 'Step'}</span>
                  <span
                    aria-hidden="true"
                    className="size-[7px] rounded-full"
                    style={{
                      background: 'radial-gradient(circle at 60% 60%, rgba(255,255,255,0.18), rgba(110,18,12,0.34))',
                      boxShadow: 'inset 0 1px 1.5px rgba(95, 16, 10, 0.4)',
                    }}
                  />
                  <span className="text-[11px] font-semibold tracking-[0.01em] text-[#FAF8F2] tnum">
                    {lang === "ja" ? "+1" : "+1"}
                  </span>
                </button>
              </div>

              <div className="mt-[10px] flex items-center justify-between px-[2px]">
                <div className="flex items-center gap-[3px]" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((slot) => (
                    <span key={slot} className="block h-[5px] w-[1.5px] rounded-full bg-[#141412]/22" />
                  ))}
                </div>
                <span className="text-[8.5px] font-normal tracking-[0.01em] text-[#141412]/46 tnum">
                  Ser. 026
                </span>
              </div>
            </div>

            {/* 2. SPRING-TETHERED COTTON-STOCK STUDIO HANG TAG */}
            <div className="relative h-[272px] w-[184px] shrink-0 overflow-visible select-none">
              <div ref={cordGroupRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                <svg width="184" height="272" viewBox="0 0 184 272" fill="none" className="pointer-events-none absolute inset-0 z-10 overflow-visible">
                  <path
                    ref={cordPathRef}
                    d={`M ${ANCHOR_X} ${ANCHOR_Y} Q ${ANCHOR_X} 46 ${ANCHOR_X} 78`}
                    stroke="#141412"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeOpacity="0.78"
                  />
                </svg>

                <span
                  className="pointer-events-none absolute top-[8px] left-[86px] z-20 flex size-[12px] items-center justify-center rounded-full bg-[#171715]"
                  style={{ boxShadow: '0 3px 6px rgba(13, 13, 13, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28)' }}
                >
                  <span className="size-[3.5px] rounded-full bg-[#E8E4DA]/75" />
                </span>
              </div>

              <div
                ref={tagRef}
                style={{
                  left: '24px',
                  top: '62px',
                  willChange: 'transform, opacity',
                  touchAction: 'none',
                  background: 'linear-gradient(175deg, #FAF8F2 0%, #F2EFE6 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.96), inset 0 0 0 1px rgba(20, 20, 18, 0.08), 0 22px 34px -20px rgba(13, 13, 13, 0.28), 0 3px 8px -3px rgba(13, 13, 13, 0.09)',
                }}
                title="Pull & release"
                aria-label="Spring-tethered studio hang tag"
                className="touch-draggable absolute flex h-[196px] w-[136px] flex-col justify-between rounded-[8px] px-[14px] py-[12px] cursor-grab active:cursor-grabbing"
              >
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="flex h-[8px] w-[26px] items-center justify-center rounded-full bg-[#171715]/88"
                      style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.85)' }}
                    >
                      <span className="h-[4px] w-[20px] rounded-full bg-[#E8E4DA]" />
                    </span>
                  </div>

                  <div className="mt-[12px] flex w-full items-center justify-between border-b border-[#141412]/[0.09] pb-[6px] text-[9px] font-medium tracking-[-0.005em] text-[#141412]/54 tnum">
                    <span>Robin</span>
                    <span>No. 01</span>
                  </div>
                </div>

                <div className="my-auto py-[6px]">
                  <div className="text-[9.5px] font-medium tracking-[-0.005em] text-signal">
                    Edition 26
                  </div>
                  <div className="mt-[4px] text-[17px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#141412]">
                    Playground
                    <span className="block text-[17px] font-normal tracking-[-0.02em] text-[#141412]/82">
                      Pass
                    </span>
                  </div>
                </div>

                <div className="flex items-end justify-between border-t border-[#141412]/[0.09] pt-[8px]">
                  <div className="flex flex-col text-[8.5px] leading-[1.35] text-[#141412]/50 tnum">
                    <span>{t.playground.tagOrigin}</span>
                    <span>2026</span>
                  </div>
                  <svg width="31" height="13" viewBox="0 0 31 13" fill="currentColor" aria-hidden="true" className="block text-[#141412]/68">
                    {TAG_BARCODE.map(([x, w], i) => (
                      <rect key={i} x={x} y={0} width={w} height={13} />
                    ))}
                  </svg>
                </div>
              </div>
            </div>

            {/* 3. MACHINED CYLINDRICAL DESK SEAL STAMP ("APPROVED") */}
            <div
              ref={stampRef}
              onClick={() => {
                if (!isDesktopDraggableRef.current) triggerStampImpression()
              }}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
                background: 'radial-gradient(circle at 34% 26%, #2C2B28 0%, #1B1A18 58%, #121110 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1.5px 2px rgba(0, 0, 0, 0.55), 0 2.5px 0 rgba(196, 49, 36, 0.88), 0 20px 32px -14px rgba(13, 13, 13, 0.44), 0 4px 10px -4px rgba(13, 13, 13, 0.24)',
              }}
              title="Drag & click to stamp"
              aria-label="Draggable Approved desk seal stamp — click to stamp ink mark"
              className="touch-draggable relative flex size-[104px] shrink-0 items-center justify-center rounded-full cursor-grab active:cursor-grabbing"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[7px] rounded-full"
                style={{ boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(0, 0, 0, 0.35)' }}
              />
              <div
                className="relative flex size-[72px] flex-col items-center justify-center rounded-full"
                style={{
                  background: 'radial-gradient(circle at 36% 30%, #363531 0%, #22211E 62%, #181715 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 -1px 2px rgba(0, 0, 0, 0.5), 0 6px 14px -4px rgba(0, 0, 0, 0.6)',
                }}
              >
                <span aria-hidden="true" className="absolute top-[11px] size-[4px] rounded-full bg-signal" />
                <span className="text-[10px] font-medium tracking-[0.01em] text-[#FAF8F2]/86">{lang === 'ja' ? '承認済' : 'Approved'}</span>
                <span aria-hidden="true" className="absolute bottom-[13px] h-[1px] w-[14px] rounded-full bg-[#FAF8F2]/20" />
              </div>
            </div>

          </div>

          {/* ROW 2 — 4 Compact Matching-Height Controls Centered Directly Over the Pouch */}
          <div className="relative flex flex-wrap items-center justify-center gap-x-[28px] gap-y-[24px] overflow-visible sm:gap-x-[40px] lg:gap-x-[52px]">
            {/* 4. FLIPPABLE UNCOATED TYPE SPECIMEN CARD (Click to 180° Flip) */}
            <div
              ref={flipCardRef}
              onClick={() => {
                if (!isDesktopDraggableRef.current) triggerFlipCard()
              }}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
              }}
              title="Click to flip card, or drag"
              aria-label="Flippable type specimen card"
              className="touch-draggable relative h-[86px] w-[124px] shrink-0 cursor-grab active:cursor-grabbing"
            >
              <div className="h-full w-full [perspective:780px]">
                <div
                  ref={flipInnerRef}
                  className="relative h-full w-full [transform-style:preserve-3d]"
                  style={{ willChange: 'transform' }}
                >
                  {/* Front Face — Flat Matte Uncoated Cotton Paper */}
                  <div
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[7px] bg-[#F7F5EE] p-[12px] [backface-visibility:hidden]"
                    style={{
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 0 1px rgba(20, 20, 18, 0.08), 0 14px 24px -16px rgba(20, 20, 18, 0.22), 0 2px 5px -2px rgba(20, 20, 18, 0.08)',
                    }}
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute right-[12px] bottom-[22px] left-[12px] h-px bg-[#141412]/[0.09]" />

                    <div className="relative z-10 flex items-center justify-between text-[9px] font-normal tracking-[0.01em] text-[#141412]/40 tnum">
                      <span>01</span>
                      <span className="text-[10px] text-[#141412]/38">↻</span>
                    </div>

                    <div className="relative z-10 flex items-baseline justify-between">
                      <span className="text-[28px] font-semibold leading-[0.88] tracking-[-0.03em] text-[#141412]">
                        Aa
                      </span>
                      <span aria-hidden="true" className="size-[4.5px] rounded-full bg-signal" />
                    </div>
                  </div>

                  {/* Back Face — Flat Matte Charcoal Grid Card */}
                  <div
                    className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[7px] p-[12px] text-[#FAF8F2] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                    style={{
                      backgroundColor: '#1C1B19',
                      backgroundImage:
                        'linear-gradient(to right, rgba(250,248,242,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(250,248,242,0.05) 1px, transparent 1px)',
                      backgroundSize: '12px 12px',
                      boxShadow:
                        'inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 16px 26px -16px rgba(20, 20, 18, 0.36), 0 2px 6px -2px rgba(20, 20, 18, 0.16)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-normal text-[#FAF8F2]/44 tnum">02</span>
                      <span aria-hidden="true" className="size-[4.5px] rounded-full bg-signal" />
                    </div>
                    <span className="text-[12px] font-medium tracking-[-0.01em] text-[#FAF8F2]/84 tnum">
                      8px
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. ROTARY DIAL CAP */}
            <div
              ref={dialRef}
              onClick={() => {
                if (!isDesktopDraggableRef.current) triggerDialStep()
              }}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
                background: 'radial-gradient(circle at 34% 28%, #FAF8F2 0%, #E7E3D9 62%, #D7D2C6 100%)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255, 255, 255, 0.94), inset 0 -1.5px 3px rgba(20, 20, 18, 0.14), inset 0 0 0 1px rgba(20, 20, 18, 0.08), 0 18px 28px -14px rgba(13, 13, 13, 0.30), 0 3px 8px -3px rgba(13, 13, 13, 0.12)',
              }}
              title="Click to rotate detent, or drag"
              aria-label="Rotatable tactile dial cap"
              className="touch-draggable relative flex size-[82px] shrink-0 items-center justify-center rounded-full cursor-grab active:cursor-grabbing"
            >
              <svg width="82" height="82" viewBox="0 0 82 82" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0">
                {DIAL_TICKS.map((deg) => {
                  const rad = ((deg - 90) * Math.PI) / 180
                  const x1 = 41 + Math.cos(rad) * 32.5
                  const y1 = 41 + Math.sin(rad) * 32.5
                  const x2 = 41 + Math.cos(rad) * 36.5
                  const y2 = 41 + Math.sin(rad) * 36.5
                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={deg === 0 ? 'var(--color-signal)' : 'rgba(20, 20, 18, 0.28)'}
                      strokeWidth={deg === 0 ? '1.3' : '1'}
                      strokeLinecap="round"
                    />
                  )
                })}
              </svg>

              <div
                ref={dialRotorRef}
                className="relative flex size-[54px] items-center justify-center rounded-full"
                style={{
                  willChange: 'transform',
                  background: 'radial-gradient(circle at 36% 28%, #34332F 0%, #1E1D1B 64%, #141312 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 5px 12px -4px rgba(0,0,0,0.55)',
                }}
              >
                <span aria-hidden="true" className="absolute top-[6px] h-[11px] w-[2.5px] rounded-full bg-signal" />
              </div>
            </div>

            {/* 6. POCKET DETENT SWITCH (SW-01) */}
            <div
              ref={switchUnitRef}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
                background: 'linear-gradient(166deg, #EEECE5 0%, #E1DDD3 62%, #D6D1C6 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1.5px 0 rgba(20, 20, 18, 0.12), inset 0 0 0 1px rgba(20, 20, 18, 0.08), 0 18px 28px -16px rgba(13, 13, 13, 0.30), 0 3px 8px -3px rgba(13, 13, 13, 0.12)',
              }}
              title="Flip toggle switch, or drag casing"
              className="touch-draggable relative flex w-[108px] shrink-0 flex-col gap-[10px] rounded-[12px] p-[11px] cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center justify-between px-[1px]">
                <span className="text-[9.5px] font-medium tracking-[-0.005em] text-[#141412]/62">
                  {lang === "ja" ? "スイッチ 01" : "Switch 01"}
                </span>
                <span
                  aria-hidden="true"
                  className="size-[5px] rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: switchOn ? '#E84133' : 'rgba(20, 20, 18, 0.22)',
                    boxShadow: switchOn ? '0 0 6px rgba(232, 65, 51, 0.55)' : 'none',
                  }}
                />
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={switchOn}
                aria-label="Toggle pocket detent switch"
                onClick={handleToggleSwitch}
                className="relative flex h-[32px] w-full items-center rounded-[7px] bg-[#181715] p-[3px] focus-visible:outline-signal"
                style={{ boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.72), 0 1px 0 rgba(255, 255, 255, 0.72)' }}
              >
                <span
                  className="flex h-[26px] w-[42px] items-center justify-center rounded-[5px]"
                  style={{
                    background: 'linear-gradient(180deg, #FAF8F2 0%, #E7E3D8 100%)',
                    transform: switchOn ? 'translate3d(38px, 0, 0)' : 'translate3d(0px, 0, 0)',
                    transition: 'transform 260ms cubic-bezier(0.22, 1.24, 0.36, 1)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95), 0 2px 5px rgba(0,0,0,0.45)',
                  }}
                >
                  <span className="flex gap-[2px]" aria-hidden="true">
                    <span className="h-[10px] w-[1px] bg-[#141412]/25" />
                    <span className="h-[10px] w-[1px] bg-[#141412]/25" />
                    <span className="h-[10px] w-[1px] bg-[#141412]/25" />
                  </span>
                </span>
              </button>
            </div>

            {/* 7. PRECISION KNURLED COIN-EDGE CALIBRATION WEIGHT ("01" — Click to spin 360°) */}
            <div
              ref={disc01Ref}
              onClick={() => {
                if (!isDesktopDraggableRef.current) triggerDiscSpin()
              }}
              style={{
                willChange: 'transform, opacity',
                touchAction: 'none',
                background:
                  'radial-gradient(circle at 34% 26%, #FAF8F2 0%, #E7E3D8 58%, #CFCAC0 100%)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255, 255, 255, 0.96), inset 0 -2px 4px rgba(20, 20, 18, 0.16), inset 0 0 0 1px rgba(20, 20, 18, 0.10), 0 18px 28px -14px rgba(13, 13, 13, 0.30), 0 3px 6px rgba(13, 13, 13, 0.10)',
              }}
              title="Click to spin 360°, or drag weight"
              aria-label="Draggable and spinnable knurled 01 calibration weight"
              className="touch-draggable relative flex size-[74px] shrink-0 items-center justify-center rounded-full cursor-grab active:cursor-grabbing"
            >
              {/* 36-Notch Machined Coin-Edge Knurling + North Red Index Triangle */}
              <svg width="74" height="74" viewBox="0 0 74 74" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0">
                {KNURL_NOTCHES.map((deg) => {
                  const rad = ((deg - 90) * Math.PI) / 180
                  const x1 = 37 + Math.cos(rad) * 32.5
                  const y1 = 37 + Math.sin(rad) * 32.5
                  const x2 = 37 + Math.cos(rad) * 35.5
                  const y2 = 37 + Math.sin(rad) * 35.5
                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="rgba(20, 20, 18, 0.22)"
                      strokeWidth="0.9"
                    />
                  )
                })}
                <circle cx="37" cy="37" r="28.5" stroke="rgba(20,20,18,0.12)" strokeWidth="0.8" />
                <polygon points="37,9.5 34.4,14.5 39.6,14.5" fill="var(--color-signal)" />
              </svg>

              {/* Recessed Satin-Brushed Center Medallion */}
              <span
                className="flex size-[44px] items-center justify-center rounded-full"
                style={{
                  background: 'linear-gradient(145deg, #E2DED4 0%, #FAF8F2 100%)',
                  boxShadow:
                    'inset 0 1px 2px rgba(20, 20, 18, 0.12), 0 1px 0 rgba(255, 255, 255, 0.85)',
                }}
              >
                <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#141412] tnum">
                  01
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* ============================================================
            TALLER CURVED-TOP TAN LEATHER POUCH BELOW (100% UNCHANGED)
           ============================================================ */}
        <div className="mt-[40px] flex flex-col items-center justify-center">
          <button
            ref={pouchRef}
            type="button"
            onClick={handleTogglePouch}
            aria-expanded={isOpen}
            aria-label={
              isOpen
                ? 'Pack tools back into the tan leather pouch'
                : 'Open the tan leather pouch to unpack tools onto the canvas'
            }
            className="group/pouch relative h-[272px] w-full max-w-[388px] shrink-0 overflow-visible text-left focus-visible:outline-signal select-none"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[24px] -bottom-[10px] h-[30px] rounded-full"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(46, 28, 14, 0.30) 0%, transparent 72%)',
              }}
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[20px] right-[4px] left-[4px] z-[2] h-[152px] overflow-hidden rounded-t-[26px] rounded-b-[20px]"
              style={{
                background: 'linear-gradient(180deg, #9C6940 0%, #6F4426 16%, #3B2212 42%, #24140A 100%)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255, 228, 198, 0.34), inset 0 14px 24px rgba(18, 9, 4, 0.62), 0 8px 18px -8px rgba(42, 24, 12, 0.32)',
              }}
            />

            {/* Real Peeking Tool Edges Resting Inside the Open Curved Mouth */}
            <div
              ref={peekingRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-[6px] right-[12px] left-[12px] z-[6] flex h-[120px] items-end justify-between overflow-hidden px-[8px] pb-[14px] sm:right-[26px] sm:left-[26px] sm:px-[14px]"
              style={{ willChange: 'transform, opacity' }}
            >
              <div
                className="flex h-[74px] w-[82px] -rotate-[6deg] flex-col rounded-t-[10px] p-[8px] transition-transform duration-300 ease-out group-hover/pouch:-translate-y-[6px]"
                style={{
                  background: 'linear-gradient(164deg, #EFEDE6 0%, #DCD7CC 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.92), 0 -2px 10px rgba(24,14,6,0.26)',
                }}
              >
                <div className="flex items-center gap-[4px]">
                  <span className="size-[4px] rounded-full bg-signal" />
                  <span className="text-[8px] font-medium tracking-[-0.005em] text-[#141412]/64">{t.playground.clickerCount}</span>
                </div>
                <div className="mt-[6px] h-[18px] w-full rounded-[4px] bg-[#161614]" />
              </div>

              <div
                className="flex h-[84px] w-[76px] -rotate-[1.5deg] flex-col items-center rounded-t-[7px] px-[8px] pt-[8px] transition-transform duration-300 ease-out group-hover/pouch:-translate-y-[8px]"
                style={{
                  background: 'linear-gradient(175deg, #FAF8F2 0%, #EEE9DC 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.95), 0 -2px 10px rgba(24,14,6,0.28)',
                }}
              >
                <span className="h-[5px] w-[18px] rounded-full bg-[#171715]/85" />
                <div className="mt-[8px] flex w-full justify-between border-b border-[#141412]/10 pb-[3px] text-[7.5px] text-[#141412]/52">
                  <span>Robin</span>
                  <span>01</span>
                </div>
                <span className="mt-[5px] self-start text-[7.5px] font-medium tracking-[-0.005em] text-signal">
                  Pass
                </span>
              </div>

              <div
                className="relative flex size-[66px] translate-y-[4px] rotate-[5deg] items-center justify-center rounded-full transition-transform duration-300 ease-out group-hover/pouch:-translate-y-[4px]"
                style={{
                  background: 'radial-gradient(circle at 36% 28%, #353430 0%, #1C1B19 64%, #121110 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 -2px 10px rgba(24,14,6,0.34)',
                }}
              >
                <span className="absolute top-[9px] size-[3.5px] rounded-full bg-signal" />
                <span className="text-[8px] font-medium tracking-[0.01em] text-[#FAF8F2]/80">{lang === 'ja' ? '承認済' : 'Approved'}</span>
              </div>

              <div
                className="relative flex size-[52px] translate-y-[8px] rotate-[10deg] items-center justify-center rounded-full transition-transform duration-300 ease-out group-hover/pouch:translate-y-[1px]"
                style={{
                  background: 'radial-gradient(circle at 34% 28%, #FAF8F2 0%, #E5E0D4 72%, #D4CEC0 100%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.92), 0 -2px 8px rgba(24,14,6,0.26)',
                }}
              >
                <span className="text-[10px] font-semibold text-[#141412]/80 tnum">
                  01
                </span>
              </div>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[124px] -right-[7px] z-[11] flex h-[30px] w-[13px] items-center justify-center rounded-r-[3px] bg-signal transition-colors duration-300"
              style={{
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 4px 10px -4px rgba(232, 65, 51, 0.45)',
              }}
            />

            <div
              className="relative z-[12] mt-[54px] h-[218px] w-full"
              style={{
                filter: 'drop-shadow(0 18px 24px rgba(38, 22, 10, 0.28)) drop-shadow(0 -3px 8px rgba(28, 16, 8, 0.22))',
              }}
            >
              <svg viewBox="0 0 388 218" preserveAspectRatio="none" fill="none" aria-hidden="true" className="block h-full w-full">
                <defs>
                  <linearGradient id="tan-leather-body" x1="0.18" y1="0" x2="0.82" y2="1">
                    <stop offset="0%" stopColor="#BC8557" />
                    <stop offset="34%" stopColor="#A56E44" />
                    <stop offset="72%" stopColor="#865431" />
                    <stop offset="100%" stopColor="#6D4224" />
                  </linearGradient>

                  <radialGradient id="tan-leather-sheen" cx="0.34" cy="0.22" r="0.68">
                    <stop offset="0%" stopColor="#FFEAD2" stopOpacity="0.24" />
                    <stop offset="55%" stopColor="#F4C99E" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#3A1E0C" stopOpacity="0.18" />
                  </radialGradient>

                  <linearGradient id="tan-leather-bottom" x1="0" y1="0.68" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B200E" stopOpacity="0" />
                    <stop offset="100%" stopColor="#2B1609" stopOpacity="0.40" />
                  </linearGradient>

                  <clipPath id="tan-pocket-clip">
                    <path d={FRONT_POCKET_PATH} />
                  </clipPath>

                  {paperGrainUrl && (
                    <pattern id="tan-leather-grain" width="128" height="128" patternUnits="userSpaceOnUse">
                      <image href={paperGrainUrl} width="128" height="128" opacity="0.65" />
                    </pattern>
                  )}
                </defs>

                <path d={FRONT_POCKET_PATH} fill="url(#tan-leather-body)" />
                <path d={FRONT_POCKET_PATH} fill="url(#tan-leather-sheen)" />
                <path d={FRONT_POCKET_PATH} fill="url(#tan-leather-bottom)" />
                {paperGrainUrl && <path d={FRONT_POCKET_PATH} fill="url(#tan-leather-grain)" />}

                <path
                  d="M 2 18.8 C 76 18.8, 128 42.8, 194 42.8 C 260 42.8, 312 18.8, 386 18.8"
                  stroke="rgba(255, 236, 212, 0.42)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  clipPath="url(#tan-pocket-clip)"
                />

                <path
                  d={FRONT_STITCH_TOP_PATH}
                  stroke="rgba(252, 240, 224, 0.44)"
                  strokeWidth="1.15"
                  strokeDasharray="4 3.2"
                  strokeLinecap="round"
                />
                <path
                  d={FRONT_STITCH_PERIMETER_PATH}
                  stroke="rgba(252, 240, 224, 0.36)"
                  strokeWidth="1.1"
                  strokeDasharray="4 3.2"
                  strokeLinecap="round"
                />
              </svg>

              {/* Deeply Carved / Hot-Stamped Blind-Debossed "Robin" Mark */}
              <div className="pointer-events-none absolute inset-x-0 bottom-[52px] flex items-center justify-center">
                <span
                  className="text-[24px] font-semibold leading-none tracking-[-0.025em]"
                  style={{
                    color: 'rgba(56, 28, 12, 0.72)',
                    textShadow:
                      '0 -1px 1px rgba(24, 10, 3, 0.64), 0 1px 0 rgba(255, 226, 194, 0.36), 0 2px 3px rgba(255, 214, 172, 0.14)',
                  }}
                >
                  Robin
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  )
}
