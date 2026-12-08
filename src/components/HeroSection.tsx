import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { startDragWhoosh, stopDragWhoosh, updateDragWhoosh } from '../lib/sfx'
import { getDocumentClampDelta, getNextDragZIndex } from '../utils/dragZIndex'
import {
  beginPendingRedPanelDock,
  commitPendingRedPanelDock,
  dockToRedPanel,
  getViewportClampDelta,
  isElementOverRedPanel,
  undockFromRedPanel,
} from '../utils/redPanelDock'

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

    const ctx = gsap.context(() => {
      // Crisp GPU-only Hero line entrance
      const lines = heroEl.querySelectorAll<HTMLElement>('[data-hero-line]')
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
        gsap.fromTo(
          el,
          { scale: 0.86, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.62, delay, ease: 'back.out(1.6)', force3D: true }
        )

        let lastX = 0
        let lastY = 0

        const [instance] = Draggable.create(el, {
          type: 'x,y',
          autoScroll: 0,
          zIndexBoost: false,
          onPressInit() {
            undockFromRedPanel(el)
          },
          onPress() {
            el.style.zIndex = String(getNextDragZIndex())
            dragFlagRef.current = true
            lastX = this.x
            lastY = this.y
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
            const dx = this.x - lastX
            const dy = this.y - lastY
            lastX = this.x
            lastY = this.y
            updateDragWhoosh(Math.hypot(dx, dy))
          },
          onRelease() {
            dragFlagRef.current = false
            stopDragWhoosh(true)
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
      ref={heroRef}
      aria-label="Introduction"
      className="relative w-full overflow-visible pt-[40px] pb-[48px] md:pt-[48px] md:pb-[48px] lg:pt-[64px] lg:pb-[80px]"
    >
      <div className="flex w-full max-w-[1216px] flex-col lg:flex-row lg:items-start lg:gap-[104px] xl:gap-[120px]">
        {/* Left Column: Editorial Headline Lockup + 2-Line Summary */}
        <div className="min-w-0 shrink-0">
          {/* Upper 3-Line Editorial Statement */}
          <div
            className="relative z-10 font-medium text-[#1F2224]"
            style={{
              fontSize: 'clamp(2rem, 3.6vw, 3.25rem)',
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
                fontSize: 'clamp(4.2rem, 10.6vw, 9.4rem)',
                lineHeight: 0.88,
                letterSpacing: '-0.055em',
              }}
            >
              interfaces
            </h1>
          </div>

          {/* Clean 2-Line Summary Directly Below Headline (32px / 4x8px vertical rhythm) */}
          <p className="mt-[32px] max-w-[540px] text-[14.5px] leading-[1.62] tracking-[-0.01em] text-[#4A4843]">
            Focused on web applications, scalable design systems, and clear product websites —
            designed with engineering clarity so every detail ships cleanly from Figma to production.
          </p>
        </div>

        {/* Right Sticker Cluster Stage: Balanced Triangle Anchored Beside Headline */}
        <div className="relative hidden h-[336px] w-[304px] shrink-0 overflow-visible lg:block">
          {/* 1. Pizza (Top Apex — aligned with upper lines) */}
          <div
            ref={pizzaRef}
            data-draggable-sticker="pizza"
            onPointerEnter={() => handleStickerHover(pizzaRef.current, draggingPizzaRef, PIZZA_ROT, true)}
            onPointerLeave={() => handleStickerHover(pizzaRef.current, draggingPizzaRef, PIZZA_ROT, false)}
            aria-label="Draggable pizza slice sticker"
            title="Drag me"
            className="absolute top-[0px] left-[72px] z-20 w-[128px] select-none cursor-grab active:cursor-grabbing"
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

          {/* 2. Cookie (Lower-Left of cluster — alongside middle/lower half of "interfaces") */}
          <div
            ref={cookieRef}
            data-draggable-sticker="cookie"
            onPointerEnter={() => handleStickerHover(cookieRef.current, draggingCookieRef, COOKIE_ROT, true)}
            onPointerLeave={() => handleStickerHover(cookieRef.current, draggingCookieRef, COOKIE_ROT, false)}
            aria-label="Draggable chocolate chip cookie sticker"
            title="Drag me"
            className="absolute top-[176px] left-[0px] z-20 w-[104px] select-none cursor-grab active:cursor-grabbing"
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

          {/* 3. Orange (Lower-Right of cluster — right of cookie and slightly lower) */}
          <div
            ref={orangeRef}
            data-draggable-sticker="orange"
            onPointerEnter={() => handleStickerHover(orangeRef.current, draggingOrangeRef, ORANGE_ROT, true)}
            onPointerLeave={() => handleStickerHover(orangeRef.current, draggingOrangeRef, ORANGE_ROT, false)}
            aria-label="Draggable fresh orange with leaves sticker"
            title="Drag me"
            className="absolute top-[200px] left-[168px] z-20 w-[112px] select-none cursor-grab active:cursor-grabbing"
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
