import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { startDragWhoosh, stopDragWhoosh, updateDragWhoosh } from '../lib/sfx'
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

gsap.registerPlugin(Draggable)

const PIZZA_ROT = 8
const ORANGE_ROT = -7
const COOKIE_ROT = 11
const REST_DROP = 'drop-shadow(0 12px 18px rgba(20, 18, 14, 0.18))'
const DRAG_DROP = 'drop-shadow(0 24px 28px rgba(20, 18, 14, 0.28))'

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null)
  const pizzaRef = useRef<HTMLDivElement>(null)
  const orangeRef = useRef<HTMLDivElement>(null)
  const cookieRef = useRef<HTMLDivElement>(null)
  const pizzaImgRef = useRef<HTMLImageElement>(null)
  const orangeImgRef = useRef<HTMLImageElement>(null)
  const cookieImgRef = useRef<HTMLImageElement>(null)
  const draggingPizzaRef = useRef(false)
  const draggingOrangeRef = useRef(false)
  const draggingCookieRef = useRef(false)

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const cleanups: (() => void)[] = []

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      // Crisp GPU-only Hero line entrance
      const lines = heroEl.querySelectorAll<HTMLElement>('[data-hero-line]')
      if (prefersReducedMotion) {
        gsap.set(lines, { yPercent: 0, opacity: 1, clearProps: 'transform' })
      } else {
        gsap.fromTo(
          lines,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.06,
            ease: 'power4.out',
            force3D: true,
            clearProps: 'transform',
          }
        )
      }

      const attachSticker = (
        el: HTMLDivElement | null,
        imgRef: React.RefObject<HTMLImageElement | null>,
        dragFlagRef: React.MutableRefObject<boolean>,
        baseRot: number,
        dragRot: number,
        delay: number
      ) => {
        if (!el) return
        gsap.set(el, { rotation: baseRot, force3D: true })
        if (prefersReducedMotion) {
          gsap.set(el, { scale: 1, opacity: 1, force3D: true })
        } else {
          gsap.fromTo(
            el,
            { scale: 0.86, opacity: 0 },
            { scale: 1, opacity: 1, duration: 0.62, delay, ease: 'back.out(1.6)', force3D: true }
          )
        }

        let lastX = 0
        let lastY = 0
        let mobileLimits: DragLimits | null = null

        cleanups.push(attachTouchCaptureGuard(el))

        const [instance] = Draggable.create(el, {
          type: 'x,y',
          autoScroll: 0,
          minimumMovement: 5,
          zIndexBoost: false,
          onPressInit() {
            undockFromRedPanel(el)
          },
          onPress() {
            el.style.zIndex = String(getNextDragZIndex())
            dragFlagRef.current = true
            lastX = this.x
            lastY = this.y
            mobileLimits = computeMobileDragLimits(el, heroEl, this.x, this.y)
            startDragWhoosh()
            gsap.to(el, {
              scale: 1.1,
              rotation: dragRot,
              duration: 0.2,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            })
            if (imgRef.current) {
              imgRef.current.style.filter = DRAG_DROP
            }
          },
          onDrag() {
            const { x: nx, y: ny, clamped } = clampToLimits(this.x, this.y, mobileLimits)
            if (clamped) {
              gsap.set(el, { x: nx, y: ny, force3D: true })
            }
            const dx = nx - lastX
            const dy = ny - lastY
            lastX = nx
            lastY = ny
            updateDragWhoosh(Math.hypot(dx, dy))
          },
          onRelease() {
            dragFlagRef.current = false
            stopDragWhoosh(true)

            if (mobileLimits) {
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              const { x: finalX, y: finalY } = clampToLimits(curX, curY, mobileLimits)
              mobileLimits = null
              undockFromRedPanel(el)
              gsap.to(el, {
                x: finalX,
                y: finalY,
                scale: 1,
                rotation: baseRot,
                duration: 0.32,
                ease: 'back.out(1.6)',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                },
              })
              if (imgRef.current) {
                imgRef.current.style.filter = REST_DROP
              }
              return
            }

            const overRedPanel = isElementOverRedPanel(el)
            const { dx, dy } = overRedPanel
              ? getViewportClampDelta(el)
              : getDocumentClampDelta(el)

            if (dx !== 0 || dy !== 0) {
              const dockToken = overRedPanel ? beginPendingRedPanelDock(el) : 0
              if (!overRedPanel) undockFromRedPanel(el)
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              gsap.to(el, {
                x: curX + dx,
                y: curY + dy,
                scale: 1,
                rotation: baseRot,
                duration: 0.25,
                ease: 'power2.out',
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
                rotation: baseRot,
                duration: 0.4,
                ease: 'back.out(1.7)',
                force3D: true,
                overwrite: 'auto',
              })
            }
            if (imgRef.current) {
              imgRef.current.style.filter = REST_DROP
            }
          },
        })
      }

      attachSticker(pizzaRef.current, pizzaImgRef, draggingPizzaRef, PIZZA_ROT, 3, 0.18)
      attachSticker(orangeRef.current, orangeImgRef, draggingOrangeRef, ORANGE_ROT, -2, 0.27)
      attachSticker(cookieRef.current, cookieImgRef, draggingCookieRef, COOKIE_ROT, 4, 0.36)
    }, heroRef)

    return () => {
      cleanups.forEach((fn) => fn())
      undockFromRedPanel(pizzaRef.current)
      undockFromRedPanel(orangeRef.current)
      undockFromRedPanel(cookieRef.current)
      stopDragWhoosh(false)
      ctx.revert()
    }
  }, [])

  const handleStickerHover = (
    el: HTMLDivElement | null,
    isDraggingRef: React.MutableRefObject<boolean>,
    baseRot: number,
    entering: boolean
  ) => {
    if (!el || isDraggingRef.current) return
    gsap.to(el, {
      scale: entering ? 1.06 : 1,
      rotation: entering ? baseRot + (baseRot > 0 ? 3 : -3) : baseRot,
      duration: 0.24,
      ease: 'power2.out',
      force3D: true,
      overwrite: 'auto',
    })
  }

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="Introduction"
      className="relative w-full overflow-visible pt-[40px] pb-[48px] md:pt-[48px] md:pb-[48px] lg:pt-[64px] lg:pb-[80px]"
    >
      <div className="relative flex w-full max-w-[1216px] flex-col lg:flex-row lg:items-start lg:gap-[104px] xl:gap-[120px]">
        {/* Left Column: Editorial Headline Lockup + 2-Line Summary */}
        <div className="min-w-0 shrink-0">
          {/* Upper 3-Line Editorial Statement */}
          <div
            className="relative z-10 font-medium text-[#1F2224]"
            style={{
              fontSize: 'clamp(1.75rem, 3.6vw, 3.25rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            <div className="overflow-x-visible overflow-y-clip pb-0.5">
              <div data-hero-line className="pr-[8px]">Turning complex flows</div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-0.5">
              <div data-hero-line className="pr-[8px]">
                <span className="font-editorial font-normal tracking-[-0.01em] text-[#141412]">
                  into clear
                </span>
                , thoughtful
              </div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-1">
              <div data-hero-line className="pr-[8px]">digital</div>
            </div>
          </div>

          {/* Monumental Anchor Word (overflow-x-visible + pr-[12px] prevents right-edge "s" clipping) */}
          <div className="relative overflow-x-visible overflow-y-clip pb-[8px]">
            <h1
              data-hero-line
              className="pr-[12px] font-semibold text-[#141412]"
              style={{
                fontSize: 'clamp(3.15rem, 10.6vw, 9.4rem)',
                lineHeight: 0.88,
                letterSpacing: '-0.055em',
              }}
            >
              interfaces
            </h1>
          </div>

          {/* Supporting Statement Distinct from Left Console */}
          <p className="mt-[32px] max-w-[540px] text-[14.5px] leading-[1.62] tracking-[-0.01em] text-[#4A4843]">
            I design thoughtful web interfaces, responsive applications, and scalable design
            systems with a focus on clarity, usability, and detail.
          </p>

          {/* Subtle Editorial Actions */}
          <div className="mt-[20px] flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="#work"
              className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#141412] transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
            >
              <span>Explore selected work</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-150 group-hover:translate-y-0.5 motion-reduce:transform-none"
              >
                ↓
              </span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#141412]/60 transition-colors duration-150 hover:text-[#141412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
            >
              <span>Get in touch</span>
            </a>
          </div>
        </div>

        {/* Sticker Cluster Stage: Staggered Organic Layout on Mobile (< lg), Exact Triangle on Desktop (lg+) */}
        <div className="static mt-[20px] h-[142px] w-full shrink-0 overflow-visible sm:h-[152px] lg:relative lg:mt-0 lg:h-[336px] lg:w-[304px]">
          {/* 1. Pizza (Top Apex on desktop, Lower-Left below copy on mobile) */}
          <div
            ref={pizzaRef}
            data-draggable-sticker="pizza"
            onPointerEnter={() => handleStickerHover(pizzaRef.current, draggingPizzaRef, PIZZA_ROT, true)}
            onPointerLeave={() => handleStickerHover(pizzaRef.current, draggingPizzaRef, PIZZA_ROT, false)}
            aria-label="Draggable pizza slice sticker"
            title="Drag me"
            className="touch-draggable absolute bottom-[34px] left-[8px] z-20 w-[98px] cursor-grab active:cursor-grabbing sm:bottom-[32px] sm:left-[16px] sm:w-[108px] lg:top-[0px] lg:bottom-auto lg:left-[72px] lg:w-[128px]"
            style={{ willChange: 'transform', touchAction: 'none' }}
          >
            <img
              ref={pizzaImgRef}
              src="/stickers/pizza.png"
              alt="Pepperoni pizza slice sticker"
              draggable={false}
              className="pointer-events-none block h-auto w-full select-none"
              style={{ filter: REST_DROP, transition: 'filter 220ms ease' }}
            />
          </div>

          {/* 2. Cookie (Lower-Left on desktop, Upper-Right beside "digital interfaces" on mobile) */}
          <div
            ref={cookieRef}
            data-draggable-sticker="cookie"
            onPointerEnter={() => handleStickerHover(cookieRef.current, draggingCookieRef, COOKIE_ROT, true)}
            onPointerLeave={() => handleStickerHover(cookieRef.current, draggingCookieRef, COOKIE_ROT, false)}
            aria-label="Draggable chocolate chip cookie sticker"
            title="Drag me"
            className="touch-draggable absolute top-[62px] right-[4px] z-20 w-[78px] cursor-grab active:cursor-grabbing sm:top-[72px] sm:right-[12px] sm:w-[88px] lg:top-[176px] lg:right-auto lg:left-[0px] lg:w-[104px]"
            style={{ willChange: 'transform', touchAction: 'none' }}
          >
            <img
              ref={cookieImgRef}
              src="/stickers/cookie.png"
              alt="Chocolate chip cookie sticker"
              draggable={false}
              className="pointer-events-none block h-auto w-full select-none"
              style={{ filter: REST_DROP, transition: 'filter 220ms ease' }}
            />
          </div>

          {/* 3. Orange (Lower-Right on desktop, Lower-Right offset slightly below pizza on mobile) */}
          <div
            ref={orangeRef}
            data-draggable-sticker="orange"
            onPointerEnter={() => handleStickerHover(orangeRef.current, draggingOrangeRef, ORANGE_ROT, true)}
            onPointerLeave={() => handleStickerHover(orangeRef.current, draggingOrangeRef, ORANGE_ROT, false)}
            aria-label="Draggable fresh orange with leaves sticker"
            title="Drag me"
            className="touch-draggable absolute right-[18px] bottom-[4px] z-20 w-[92px] cursor-grab active:cursor-grabbing sm:right-[36px] sm:bottom-[2px] sm:w-[104px] lg:top-[200px] lg:right-auto lg:bottom-auto lg:left-[168px] lg:w-[112px]"
            style={{ willChange: 'transform', touchAction: 'none' }}
          >
            <img
              ref={orangeImgRef}
              src="/stickers/orange.png"
              alt="Fresh orange with green leaves sticker"
              draggable={false}
              className="pointer-events-none block h-auto w-full select-none"
              style={{ filter: REST_DROP, transition: 'filter 220ms ease' }}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
