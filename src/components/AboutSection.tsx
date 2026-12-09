import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ArrowsClockwise,
} from '@phosphor-icons/react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToTarget } from '../lib/scroll'
import {
  playClick,
  startDragWhoosh,
  stopDragWhoosh,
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

gsap.registerPlugin(Draggable, ScrollTrigger)

const STORY_CHAPTERS = [
  {
    index: '01',
    headline: 'How I started',
    body: 'No design school or formal degree. I learned by studying real web products, rebuilding layouts in Figma, and paying close attention to grids, spacing, and type.',
  },
  {
    index: '02',
    headline: 'What I focus on',
    body: 'At TarunSoft Pvt. Limited (Oct 2025 – Sep 2026), I designed web app dashboards and landing pages, built Figma design systems, and handed designs to developers with clear specs.',
  },
  {
    index: '03',
    headline: 'Outside Figma',
    body: 'Away from client work, I spend time on monochrome photography, learning Japanese, drinking black coffee, and experimenting with tactile web interfaces.',
  },
]

const FIELD_NOTES = [
  { label: 'Principles', value: 'Clarity, 8px rhythm, honest craft' },
  { label: 'Currently', value: 'Building tactile web interfaces' },
  { label: 'Learning', value: 'Japanese (N5 → N4) & motion craft' },
  { label: 'Fuel', value: 'Black coffee & 35mm cinema' },
]

/** Minimal Swiss precision barcode SVG for bottom of front Studio Pass */
function PassBarcode() {
  const bars = [
    [0, 2], [4, 1], [7, 3], [12, 1], [15, 2], [19, 1], [22, 1], [25, 3],
    [30, 1], [33, 2], [37, 1], [40, 2], [44, 3], [49, 1], [52, 2], [56, 1],
    [59, 1], [62, 3], [67, 1], [70, 2], [74, 1], [77, 2], [81, 1], [84, 3],
    [89, 2],
  ]
  return (
    <svg
      width="92"
      height="18"
      viewBox="0 0 92 18"
      fill="currentColor"
      aria-hidden="true"
      className="block text-[#141412]/75"
    >
      {bars.map(([x, w], i) => (
        <rect key={i} x={x} y={0} width={w} height={18} rx={0.3} />
      ))}
    </svg>
  )
}

/** Minimal crisp white monoline vector signature stroke ("Robin") for pass colophon back */
function MonolineSignature() {
  return (
    <svg
      width="86"
      height="26"
      viewBox="0 0 96 30"
      fill="none"
      aria-hidden="true"
      className="block opacity-85"
    >
      <path
        d="M6 25 C8 16, 11 6, 14 4 C16 3, 24 3, 24 9 C24 14, 15 15, 11 15 C15 16, 20 20, 24 24 C27 21, 30 16, 33 17 C36 18, 34 24, 38 23 C42 22, 46 8, 48 6 C49 5, 45 21, 47 23 C49 25, 55 18, 57 18 C59 18, 58 23, 61 23 C64 23, 67 17, 69 17 C70 17, 69 23, 72 23 C75 23, 78 17, 81 17 C84 17, 83 23, 89 22"
        stroke="#FAF8F2"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="66.5" cy="11.5" r="0.9" fill="var(--color-signal)" />
    </svg>
  )
}

/**
 * Storytelling Editorial About Section (`id="about"`) + Interactive Flippable
 * Frosted Glass Studio ID Pass sitting transparently on warm cotton drafting paper.
 */
export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([])
  const railIndicatorRef = useRef<HTMLSpanElement>(null)
  const lastChapterTickRef = useRef(0)

  // 4-layer separated refs for zero-drift Drag + 3D Hover Tilt + Click-to-Flip
  const passDragRef = useRef<HTMLDivElement>(null)
  const tiltHostRef = useRef<HTMLDivElement>(null)
  const tiltInnerRef = useRef<HTMLDivElement>(null)
  const flipInnerRef = useRef<HTMLDivElement>(null)
  const sheenRef = useRef<HTMLDivElement>(null)
  const draggableRef = useRef<Draggable | null>(null)
  const isDesktopDraggableRef = useRef(false)

  const isDraggingRef = useRef(false)
  const isFlippingRef = useRef(false)
  const isFlippedRef = useRef(false)

  const quickRotateXRef = useRef<gsap.QuickToFunc | null>(null)
  const quickRotateYRef = useRef<gsap.QuickToFunc | null>(null)
  const quickSheenXRef = useRef<gsap.QuickToFunc | null>(null)
  const quickSheenYRef = useRef<gsap.QuickToFunc | null>(null)

  const [activeChapter, setActiveChapter] = useState<number>(0)
  const activeChapterRef = useRef<number>(0)
  const [passMoved, setPassMoved] = useState(false)
  const passMovedRef = useRef(false)
  const [isFlipped, setIsFlipped] = useState(false)

  const selectChapter = useCallback((idx: number, withSound: boolean) => {
    if (activeChapterRef.current !== idx) {
      activeChapterRef.current = idx
      setActiveChapter(idx)
      if (withSound) {
        const now = performance.now()
        if (now - lastChapterTickRef.current > 70) {
          lastChapterTickRef.current = now
          playClick('tick')
        }
      }
    }
  }, [])

  const triggerFlip = useCallback(() => {
    const flipEl = flipInnerRef.current
    if (!flipEl) return

    playClick('detent')
    const nextFlipped = !isFlippedRef.current
    isFlippedRef.current = nextFlipped
    setIsFlipped(nextFlipped)
    isFlippingRef.current = true

    // Neutralize hover tilt smoothly during flip so the 180deg spin feels rock-solid
    quickRotateXRef.current?.(0)
    quickRotateYRef.current?.(0)

    gsap.to(flipEl, {
      rotateY: nextFlipped ? 180 : 0,
      duration: 0.72,
      ease: 'power3.inOut',
      force3D: true,
      overwrite: 'auto',
      onComplete: () => {
        isFlippingRef.current = false
      },
    })
  }, [])

  // Mount-only GSAP effect: chapter reveals, hover tilt quickTo, and bug-free site-wide Draggable
  useEffect(() => {
    const sectionEl = sectionRef.current
    const dragEl = passDragRef.current
    const tiltEl = tiltInnerRef.current
    const sheenEl = sheenRef.current
    if (!sectionEl) return

    const canDrag = typeof window !== 'undefined'
    isDesktopDraggableRef.current = canDrag
    const cleanups: (() => void)[] = []

    const ctx = gsap.context(() => {
      // Calm chapter reveal + active chapter scroll tracking
      const chapters = chapterRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      )
      if (chapters.length > 0) {
        gsap.fromTo(
          chapters,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: chapters[0],
              start: 'top 86%',
              once: true,
            },
          }
        )

        chapters.forEach((chapterEl, idx) => {
          ScrollTrigger.create({
            trigger: chapterEl,
            start: 'top 58%',
            end: 'bottom 42%',
            onEnter: () => selectChapter(idx, false),
            onEnterBack: () => selectChapter(idx, false),
          })
        })
      }

      // Cursor-reactive 3D hover tilt quickTo (pauses cleanly during drag/flip)
      if (tiltEl) {
        quickRotateXRef.current = gsap.quickTo(tiltEl, 'rotateX', {
          duration: 0.35,
          ease: 'power3.out',
        })
        quickRotateYRef.current = gsap.quickTo(tiltEl, 'rotateY', {
          duration: 0.35,
          ease: 'power3.out',
        })
      }
      if (sheenEl) {
        quickSheenXRef.current = gsap.quickTo(sheenEl, 'xPercent', {
          duration: 0.38,
          ease: 'power3.out',
        })
        quickSheenYRef.current = gsap.quickTo(sheenEl, 'yPercent', {
          duration: 0.38,
          ease: 'power3.out',
        })
      }

      // Plain outer Draggable host (NO bounds, autoScroll: 0, soft clamp ONLY on release)
      if (dragEl && canDrag) {
        dragEl.style.zIndex = '15'
        let pressStartX = 0
        let pressStartY = 0
        let lastX = 0
        let lastY = 0
        let mobileLimits: DragLimits | null = null

        cleanups.push(attachTouchCaptureGuard(dragEl))

        const [instance] = Draggable.create(dragEl, {
          type: 'x,y',
          autoScroll: 0,
          minimumMovement: 5,
          zIndexBoost: false,
          onPressInit() {
            undockFromRedPanel(dragEl)
          },
          onPress() {
            isDraggingRef.current = true
            dragEl.style.zIndex = String(getNextDragZIndex())
            pressStartX = this.x
            pressStartY = this.y
            lastX = this.x
            lastY = this.y
            mobileLimits = computeMobileDragLimits(dragEl, sectionEl, this.x, this.y)

            quickRotateXRef.current?.(0)
            quickRotateYRef.current?.(0)
            startDragWhoosh()

            gsap.to(dragEl, {
              scale: 1.03,
              duration: 0.18,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            })
          },
          onDrag() {
            const { x: nx, y: ny, clamped } = clampToLimits(this.x, this.y, mobileLimits)
            if (clamped) {
              gsap.set(dragEl, { x: nx, y: ny, force3D: true })
            }
            const dx = nx - lastX
            const dy = ny - lastY
            lastX = nx
            lastY = ny
            updateDragWhoosh(Math.hypot(dx, dy))

            if (
              !passMovedRef.current &&
              Math.hypot(nx - pressStartX, ny - pressStartY) > 4
            ) {
              passMovedRef.current = true
              setPassMoved(true)
            }
          },
          onRelease() {
            isDraggingRef.current = false
            stopDragWhoosh(true)

            if (mobileLimits) {
              const curX = Number(gsap.getProperty(dragEl, 'x')) || 0
              const curY = Number(gsap.getProperty(dragEl, 'y')) || 0
              const { x: finalX, y: finalY } = clampToLimits(curX, curY, mobileLimits)
              mobileLimits = null
              undockFromRedPanel(dragEl)
              gsap.to(dragEl, {
                x: finalX,
                y: finalY,
                scale: 1,
                duration: 0.25,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                },
              })
              return
            }

            const overRedPanel = isElementOverRedPanel(dragEl)
            const { dx, dy } = overRedPanel
              ? getViewportClampDelta(dragEl)
              : getDocumentClampDelta(dragEl)

            if (dx !== 0 || dy !== 0) {
              const dockToken = overRedPanel ? beginPendingRedPanelDock(dragEl) : 0
              if (!overRedPanel) undockFromRedPanel(dragEl)
              const curX = Number(gsap.getProperty(dragEl, 'x')) || 0
              const curY = Number(gsap.getProperty(dragEl, 'y')) || 0
              gsap.to(dragEl, {
                x: curX + dx,
                y: curY + dy,
                scale: 1,
                duration: 0.25,
                ease: 'power2.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                  if (overRedPanel) {
                    commitPendingRedPanelDock(dragEl, dockToken)
                  }
                },
              })
            } else {
              if (overRedPanel) {
                dockToRedPanel(dragEl)
              } else {
                undockFromRedPanel(dragEl)
              }
              gsap.to(dragEl, {
                scale: 1,
                duration: 0.3,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
              })
            }
          },
          onClick() {
            triggerFlip()
          },
        })

        draggableRef.current = instance
      }
    }, sectionRef)

    return () => {
      cleanups.forEach((fn) => fn())
      undockFromRedPanel(dragEl)
      stopDragWhoosh(false)
      draggableRef.current?.kill()
      draggableRef.current = null
      isDesktopDraggableRef.current = false
      ctx.revert()
    }
  }, [selectChapter, triggerFlip])

  // Precision Swiss slide-rule indicator gliding along the vertical story rail via GSAP
  useLayoutEffect(() => {
    const indicator = railIndicatorRef.current
    const target = chapterRefs.current[activeChapter]
    if (!indicator || !target) return

    gsap.to(indicator, {
      y: target.offsetTop + 2,
      height: Math.max(24, target.offsetHeight - 4),
      duration: 0.42,
      ease: 'power3.out',
      force3D: true,
      overwrite: true,
    })
  }, [activeChapter])

  useLayoutEffect(() => {
    const syncRail = () => {
      const indicator = railIndicatorRef.current
      const target = chapterRefs.current[activeChapterRef.current]
      if (!indicator || !target) return
      gsap.set(indicator, {
        y: target.offsetTop + 2,
        height: Math.max(24, target.offsetHeight - 4),
        force3D: true,
      })
    }
    syncRail()
    window.addEventListener('resize', syncRail, { passive: true })
    return () => window.removeEventListener('resize', syncRail)
  }, [])

  const handlePassTiltMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isDraggingRef.current || isFlippingRef.current) return
    const host = tiltHostRef.current
    if (!host) return
    const rect = host.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1 // -1 .. +1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1 // -1 .. +1

    quickRotateYRef.current?.(nx * 6)
    quickRotateXRef.current?.(-ny * 6)
    quickSheenXRef.current?.(nx * 24)
    quickSheenYRef.current?.(ny * 24)
  }

  const handlePassTiltLeave = () => {
    quickRotateXRef.current?.(0)
    quickRotateYRef.current?.(0)
    quickSheenXRef.current?.(0)
    quickSheenYRef.current?.(0)
  }

  const handleResetPass = () => {
    const dragEl = passDragRef.current
    if (!dragEl) return
    undockFromRedPanel(dragEl)
    playClick('detent')
    passMovedRef.current = false
    setPassMoved(false)
    dragEl.style.zIndex = '15'

    gsap.to(dragEl, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      duration: 0.55,
      ease: 'power3.out',
      force3D: true,
      overwrite: 'auto',
      onComplete: () => {
        draggableRef.current?.update()
      },
    })
  }

  const handleContactScroll = () => {
    playClick('detent')
    const contactEl =
      document.getElementById('contact') ||
      document.getElementById('section-contact')
    if (contactEl) {
      scrollToTarget(contactEl, -84)
    } else {
      window.location.href = 'mailto:robinwebux@gmail.com'
    }
  }

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About me"
      className="relative w-full scroll-mt-[72px] overflow-visible bg-transparent pt-[64px] pb-[96px] text-[#141412] lg:pt-[112px] lg:pb-[128px]"
    >
      {/* ============================================================
          1. CLEAN SECTION HEADER (COHESIVE WITH "Selected work")
         ============================================================ */}
      <div className="mb-[48px] flex flex-wrap items-baseline justify-between gap-[24px]">
        <h2 className="leading-[1.06] text-[#141412]">
          <span className="text-[32px] font-semibold tracking-[-0.03em] sm:text-[36px]">
            About
          </span>{' '}
          <span className="font-about-serif text-[36px] font-normal tracking-[-0.01em] sm:text-[40px]">
            me
          </span>
          <sup
            className="ml-[6px] align-super text-[11px] font-normal tracking-[0.02em] tnum"
            style={{ color: 'rgba(20, 20, 18, 0.42)' }}
          >
            0{STORY_CHAPTERS.length}
          </sup>
        </h2>

        <div className="flex items-center gap-[20px]">
          <button
            type="button"
            onClick={handleResetPass}
            aria-hidden={!passMoved}
            tabIndex={passMoved ? 0 : -1}
            className={`text-[12px] font-normal tracking-[-0.005em] text-[#141412]/48 transition-opacity duration-300 hover:text-signal ${
              passMoved
                ? 'pointer-events-auto opacity-100'
                : 'pointer-events-none opacity-0'
            }`}
          >
            Reset pass
          </button>

          <button
            type="button"
            onClick={triggerFlip}
            className="inline-flex items-center gap-[6px] text-[12px] font-medium tracking-[-0.005em] text-[#141412]/56 transition-colors duration-200 hover:text-signal focus-visible:outline-signal"
          >
            <ArrowsClockwise size={13} weight="regular" aria-hidden="true" />
            <span>Flip pass</span>
          </button>
        </div>
      </div>

      {/* ============================================================
          2. TWO-COLUMN ASYMMETRIC STORYTELLING GRID (7 STORY / 5 PASS)
         ============================================================ */}
      <div className="grid grid-cols-1 items-start gap-x-[64px] gap-y-[56px] overflow-visible lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols) — PACED 3-CHAPTER EDITORIAL NARRATIVE */}
        <div className="lg:col-span-7">
          {/* Opening Narrative Hook */}
          <p
            className="mb-[44px] max-w-[600px] font-normal text-[#141412]"
            style={{
              fontSize: 'clamp(24px, 2.35vw, 32px)',
              lineHeight: 1.24,
              letterSpacing: '-0.025em',
            }}
          >
            I learned UI design by building, breaking, and refining interfaces
            until they{' '}
            <span className="font-about-serif text-[1.12em] font-normal tracking-[-0.01em] text-[#141412]">
              felt right
            </span>{' '}
            to use.
          </p>

          {/* Interactive Editorial Story Rail (Left Vertical Track Only — ZERO horizontal borders) */}
          <div className="relative pl-[28px]">
            {/* Continuous 1px vertical hairline reading track */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[2px] bottom-[2px] left-0 w-[1px] bg-[#141412]/[0.10]"
            />
            {/* Gliding 2px #E84133 Signal Red precision indicator */}
            <span
              ref={railIndicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-[-0.5px] w-[2px] rounded-full bg-signal transition-colors duration-300"
              style={{ height: '72px', willChange: 'transform, height' }}
            />

            <div className="space-y-[32px]">
              {STORY_CHAPTERS.map((chapter, idx) => {
                const isActive = activeChapter === idx
                return (
                  <div
                    key={chapter.index}
                    ref={(el) => {
                      chapterRefs.current[idx] = el
                    }}
                    onPointerEnter={() => selectChapter(idx, true)}
                    onClick={() => selectChapter(idx, true)}
                    className={`cursor-pointer transition-opacity duration-300 ${
                      isActive ? 'opacity-100' : 'opacity-[0.58] hover:opacity-100'
                    }`}
                  >
                    <div className="mb-[8px] flex items-baseline gap-[12px]">
                      <span
                        className={`text-[11px] font-medium tracking-[0.01em] transition-colors duration-300 tnum ${
                          isActive ? 'text-signal' : 'text-[#141412]/38'
                        }`}
                      >
                        {chapter.index}
                      </span>
                      <h3 className="text-[17px] font-semibold leading-[1.24] tracking-[-0.02em] text-[#141412] sm:text-[18px]">
                        {chapter.headline}
                      </h3>
                    </div>

                    <p
                      className="max-w-[520px] pl-[26px] text-[14.5px] font-normal leading-[1.68] tracking-[-0.005em]"
                      style={{ color: 'rgba(20, 20, 18, 0.74)' }}
                    >
                      {chapter.body}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols) — INTERACTIVE FLIPPABLE FROSTED GLASS STUDIO ID PASS */}
        <div className="flex flex-col items-center overflow-visible lg:col-span-5 lg:mt-[8px] lg:items-end">
          <div className="mx-auto w-full max-w-[320px] overflow-visible lg:mr-0 lg:ml-auto">
            {/* Layer 1: Plain Outer GSAP Draggable Host (NO perspective, NO preserve-3d -> zero drift) */}
            <div
              ref={passDragRef}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label="Interactive Studio ID Pass for Robin. Click or press Enter to flip between front pass and back field notes, or drag anywhere on the page."
              onClick={() => {
                // Fallback when Draggable isn't attached
                if (!isDesktopDraggableRef.current) {
                  triggerFlip()
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  triggerFlip()
                }
              }}
              className="touch-draggable group/pass relative w-full overflow-visible [@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:active:cursor-grabbing focus-visible:outline-signal"
              style={{ willChange: 'transform', touchAction: 'none' }}
            >
              {/* Layer 2: 3D Perspective Stage */}
              <div
                ref={tiltHostRef}
                onPointerMove={handlePassTiltMove}
                onPointerLeave={handlePassTiltLeave}
                className="relative aspect-[3/4.35] w-full [perspective:1200px]"
              >
                {/* Layer 3: Cursor-Reactive Hover Tilt Wrapper (±6deg via GSAP quickTo) */}
                <div
                  ref={tiltInnerRef}
                  className="relative h-full w-full [transform-style:preserve-3d]"
                  style={{ willChange: 'transform' }}
                >
                  {/* Layer 4: Click-to-Flip Wrapper (0deg <-> 180deg rotateY) */}
                  <div
                    ref={flipInnerRef}
                    className="relative h-full w-full [transform-style:preserve-3d]"
                    style={{ willChange: 'transform' }}
                  >
                    {/* Minimal Matte #E84133 Signal Red Lanyard Clasp Tab Protruding Top Center */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-[8px] left-1/2 z-30 flex h-[20px] w-[22px] -translate-x-1/2 flex-col items-center justify-end rounded-t-[6px] rounded-b-[4px] bg-signal pb-[4px] transition-colors duration-300"
                      style={{
                        boxShadow:
                          'inset 0 1px 0 rgba(255, 255, 255, 0.34), 0 6px 12px -4px rgba(20, 20, 18, 0.32)',
                      }}
                    >
                      <span className="size-[3.5px] rounded-full bg-[#FAF8F2]/80" />
                    </div>

                    {/* ==================== FRONT FACE — FROSTED CLEAR ACRYLIC ==================== */}
                    <div
                      className="absolute inset-0 overflow-hidden rounded-[22px]"
                      style={{
                        transform: 'rotateY(0deg) translateZ(1px)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        backdropFilter: 'blur(22px) saturate(145%)',
                        WebkitBackdropFilter: 'blur(22px) saturate(145%)',
                        background:
                          'linear-gradient(160deg, rgba(255, 255, 255, 0.72) 0%, rgba(248, 246, 240, 0.50) 50%, rgba(255, 255, 255, 0.80) 100%)',
                        border: '1px solid rgba(20, 20, 18, 0.09)',
                        boxShadow:
                          'inset 0 0 0 1px rgba(255, 255, 255, 0.85), 0 28px 56px -22px rgba(20, 20, 18, 0.22)',
                      }}
                    >
                      {/* Soft moving diagonal specular white sheen */}
                      <div
                        ref={sheenRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[35%] opacity-60"
                        style={{
                          willChange: 'transform',
                          background:
                            'linear-gradient(125deg, rgba(255, 255, 255, 0) 32%, rgba(255, 255, 255, 0.48) 49%, rgba(255, 255, 255, 0) 66%)',
                        }}
                      />

                      {/* Molded Recessed Horizontal Die-Cut Lanyard Slot */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[11px] left-1/2 h-[9px] w-[48px] -translate-x-1/2 rounded-full bg-[#E8E5DC]/90"
                        style={{
                          boxShadow:
                            'inset 0 1.5px 3px rgba(20, 20, 18, 0.24), 0 1px 0 rgba(255, 255, 255, 0.85)',
                        }}
                      />

                      {/* Front Pass Content */}
                      <div className="relative z-10 flex h-full flex-col justify-between p-[20px] pt-[36px]">
                        {/* Top Micro Header */}
                        <div className="flex items-center justify-between text-[11px] font-medium tracking-[-0.005em] tnum">
                          <span style={{ color: 'rgba(20, 20, 18, 0.52)' }}>
                            Studio Pass
                          </span>
                          <span className="inline-flex items-center gap-[5px] text-[#141412]/72">
                            <span
                              aria-hidden="true"
                              className="size-[5px] rounded-full bg-signal transition-colors duration-300"
                            />
                            No. 026
                          </span>
                        </div>

                        {/* Clean Inset Studio Portrait Aperture */}
                        <div
                          className="relative my-[16px] flex-1 overflow-hidden rounded-[12px] bg-[#E6E3DA]"
                          style={{
                            border: '1px solid rgba(20, 20, 18, 0.08)',
                          }}
                        >
                          <img
                            src="/robin-portrait.jpg"
                            alt="Robin — Product Designer portrait"
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            className="pointer-events-none block h-full w-full object-cover object-top select-none"
                          />
                          {/* Subtle warm vignette + unobtrusive studio coordinates */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(20, 20, 18, 0) 56%, rgba(20, 20, 18, 0.38) 100%)',
                            }}
                          />
                          <span className="pointer-events-none absolute bottom-[8px] left-[10px] text-[10px] font-normal tracking-[0.01em] text-white/75 tnum">
                            BD · UTC+6
                          </span>
                        </div>

                        {/* Identity Block */}
                        <div>
                          <div className="text-[22px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#141412]">
                            Robin
                          </div>
                          <div
                            className="mt-[2px] text-[12px] font-normal tracking-[-0.005em]"
                            style={{ color: 'rgba(20, 20, 18, 0.60)' }}
                          >
                            Product Designer · Web &amp; Systems
                          </div>
                        </div>

                        {/* Bottom Pass Footer */}
                        <div className="mt-[16px] flex items-center justify-between border-t border-[#141412]/[0.08] pt-[12px]">
                          <PassBarcode />
                          <span className="inline-flex items-center gap-[5px] text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48 transition-colors duration-200 group-hover/pass:text-signal">
                            <span>Flip</span>
                            <ArrowsClockwise size={12} weight="regular" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ==================== BACK FACE — SMOKED OBSIDIAN DARK GLASS ==================== */}
                    <div
                      className="absolute inset-0 overflow-hidden rounded-[22px] text-[#FAF8F2]"
                      style={{
                        transform: 'rotateY(180deg) translateZ(1px)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        backdropFilter: 'blur(24px) saturate(140%)',
                        WebkitBackdropFilter: 'blur(24px) saturate(140%)',
                        background:
                          'linear-gradient(160deg, rgba(28, 28, 26, 0.84) 0%, rgba(14, 14, 13, 0.93) 70%, rgba(10, 10, 10, 0.97) 100%)',
                        border: '1px solid rgba(255, 255, 255, 0.14)',
                        boxShadow:
                          'inset 0 0 0 1px rgba(255, 255, 255, 0.10), 0 28px 56px -22px rgba(10, 10, 10, 0.42)',
                      }}
                    >
                      {/* Subtle diffused Signal Red ambient corner glow behind smoked glass */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-[36px] -bottom-[36px] size-[200px] rounded-full opacity-[0.14]"
                        style={{
                          background:
                            'radial-gradient(circle, #E84133 0%, rgba(232, 65, 51, 0) 70%)',
                        }}
                      />

                      {/* Matching Recessed Horizontal Die-Cut Lanyard Slot */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[11px] left-1/2 h-[9px] w-[48px] -translate-x-1/2 rounded-full bg-[#090908]/90"
                        style={{
                          boxShadow:
                            'inset 0 1.5px 3px rgba(0, 0, 0, 0.72), 0 1px 0 rgba(255, 255, 255, 0.14)',
                        }}
                      />

                      {/* Back Colophon / Field Notes Content */}
                      <div className="relative z-10 flex h-full flex-col justify-between p-[24px] pt-[40px]">
                        {/* Top Colophon Header */}
                        <div className="flex items-center justify-between text-[11px] font-medium tracking-[-0.005em] tnum">
                          <span className="text-signal">
                            Field Notes · Robin
                          </span>
                          <span style={{ color: 'rgba(250, 248, 242, 0.48)' }}>
                            2026
                          </span>
                        </div>

                        {/* 4 Concise Hairline Studio Field Notes */}
                        <div className="space-y-[14px]">
                          {FIELD_NOTES.map((note) => (
                            <div
                              key={note.label}
                              className="border-b border-white/[0.08] pb-[10px]"
                            >
                              <div
                                className="text-[10.5px] font-medium tracking-[-0.005em]"
                                style={{ color: 'rgba(250, 248, 242, 0.48)' }}
                              >
                                {note.label}
                              </div>
                              <div className="mt-[4px] text-[13px] font-normal leading-[1.35] tracking-[-0.005em] text-[#FAF8F2]/92">
                                {note.value}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Bottom Monoline Signature + Front Flip Cue */}
                        <div className="flex items-end justify-between pt-[4px]">
                          <MonolineSignature />
                          <span className="inline-flex items-center gap-[5px] text-[11px] font-medium tracking-[-0.005em] text-[#FAF8F2]/56 transition-colors duration-200 group-hover/pass:text-signal">
                            <span>Front</span>
                            <ArrowsClockwise size={12} weight="regular" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          3. REFINED 3-COLUMN MATTE FROSTED SPEC BAR (BORDERLESS CAPSULE)
         ============================================================ */}
      <div
        className="mx-auto mt-[56px] w-full max-w-[780px] overflow-hidden rounded-[16px]"
        style={{
          backdropFilter: 'blur(18px) saturate(140%)',
          WebkitBackdropFilter: 'blur(18px) saturate(140%)',
          backgroundColor: 'rgba(250, 249, 245, 0.72)',
          boxShadow:
            'inset 0 1px 0 rgba(255, 255, 255, 0.90), 0 12px 30px -18px rgba(20, 20, 18, 0.14)',
        }}
      >
        <div className="grid grid-cols-1 md:grid-cols-3">
          {/* Cell 1 — Focus */}
          <div className="relative flex flex-col gap-[6px] px-[24px] py-[20px]">
            <div
              className="flex items-center gap-[7px] text-[11px] font-medium tracking-[-0.005em]"
              style={{ color: 'rgba(20, 20, 18, 0.48)' }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="size-[16px] shrink-0 text-[#141412]/70"
              >
                <rect x="2" y="2" width="4.5" height="4.5" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="9.5" y="2" width="4.5" height="4.5" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="2" y="9.5" width="4.5" height="4.5" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
              </svg>
              <span>Focus</span>
            </div>
            <div className="text-[14.5px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#141412]">
              Web Apps &amp; Landing Pages
            </div>
          </div>

          {/* Cell 2 — Tools */}
          <div className="relative flex flex-col gap-[6px] px-[24px] py-[20px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-0 hidden h-[28px] w-[1px] -translate-y-1/2 bg-[#141412]/[0.08] md:block"
            />
            <div
              className="flex items-center gap-[7px] text-[11px] font-medium tracking-[-0.005em]"
              style={{ color: 'rgba(20, 20, 18, 0.48)' }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="size-[16px] shrink-0 text-[#141412]/70"
              >
                <path d="M8 2.5L13.5 5.5L8 8.5L2.5 5.5L8 2.5Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
                <path d="M2.5 8.5L8 11.5L13.5 8.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2.5 11.5L8 14.5L13.5 11.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Tools</span>
            </div>
            <div className="text-[13.5px] font-semibold leading-[1.35] tracking-[-0.015em] text-[#141412]">
              Figma, Photoshop, Antigravity, VS Code
            </div>
          </div>

          {/* Cell 3 — Availability (Clickable -> Smooth Scroll to #contact, ZERO hover border) */}
          <button
            type="button"
            onClick={handleContactScroll}
            className="group/avail relative flex w-full flex-col gap-[6px] px-[24px] py-[20px] text-left transition-colors duration-200 hover:bg-[#141412]/[0.02] focus-visible:outline-signal"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-0 hidden h-[28px] w-[1px] -translate-y-1/2 bg-[#141412]/[0.08] md:block"
            />
            <div className="flex w-full items-center justify-between gap-[8px]">
              <span
                className="text-[11px] font-medium tracking-[-0.005em]"
                style={{ color: 'rgba(20, 20, 18, 0.48)' }}
              >
                Availability
              </span>
              <ArrowUpRight
                size={15}
                weight="regular"
                aria-hidden="true"
                className="shrink-0 text-[#141412]/42 transition-all duration-200 group-hover/avail:translate-x-[2px] group-hover/avail:-translate-y-[2px] group-hover/avail:text-signal"
              />
            </div>

            <div className="flex items-center gap-[8px] text-[14.5px] font-semibold leading-[1.25] tracking-[-0.015em] text-[#141412]">
              <span className="relative flex size-[7px] shrink-0 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-65"
                />
                <span
                  aria-hidden="true"
                  className="relative inline-flex size-[7px] rounded-full bg-signal transition-colors duration-300"
                />
              </span>
              <span>Open to Product &amp; UI Roles</span>
            </div>
          </button>
        </div>
      </div>

      {/* Dedicated Experience sub-container will be added here next */}
    </section>
  )
}
