import { useEffect, useRef } from 'react'

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="link"], [data-draggable-sticker], [data-glass-folder], [aria-label*="Drag"], [aria-label*="Draggable"]'

const TEXT_INPUT_SELECTOR =
  'input[type="text"], input[type="email"], input[type="search"], input[type="url"], input[type="password"], input[type="number"], input:not([type]), textarea, [contenteditable="true"]'

/**
 * Global custom arrow pointer mounted at the app root (`position: fixed; z-index: 99999`).
 * - Active strictly on fine-pointer hover desktop devices (`pointer: fine` & `hover: hover`)
 * - Exact arrow tip `(0, 0)` aligned to `(clientX, clientY)` with zero offset
 * - Zero React state updates on pointermove; RAF loop idles at 0% CPU when pointer stops
 * - Hides cleanly on touch devices, window leave, and inside text inputs/textareas
 */
export function CustomCursor() {
  const posRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const media = window.matchMedia('(pointer: fine) and (hover: hover)')
    if (!media.matches) return

    const posEl = posRef.current
    const innerEl = innerRef.current
    if (!posEl || !innerEl) return

    document.documentElement.classList.add('has-custom-cursor')

    let targetX = -100
    let targetY = -100
    let currX = -100
    let currY = -100
    let visible = false
    let hasEntered = false
    let isInteractive = false
    let isPressed = false
    let rafId = 0

    const applyVisualState = () => {
      posEl.style.opacity = visible ? '1' : '0'
      const scale = isPressed ? 0.94 : isInteractive ? 1.06 : 1
      innerEl.style.transform = `scale(${scale})`
    }

    const render = () => {
      rafId = 0
      const dx = targetX - currX
      const dy = targetY - currY

      // Fast, responsive lerp (zero sluggish lag, buttery 60fps)
      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
        currX = targetX
        currY = targetY
        posEl.style.transform = `translate3d(${currX}px, ${currY}px, 0)`
        return
      }

      currX += dx * 0.48
      currY += dy * 0.48
      posEl.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0)`
      rafId = window.requestAnimationFrame(render)
    }

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return

      targetX = e.clientX
      targetY = e.clientY

      const target = e.target as Element | null
      const inTextInput = Boolean(target && target.closest(TEXT_INPUT_SELECTOR))

      if (!hasEntered) {
        hasEntered = true
        currX = targetX
        currY = targetY
        posEl.style.transform = `translate3d(${currX}px, ${currY}px, 0)`
      }

      const nextVisible = !inTextInput
      const nextInteractive =
        !inTextInput && Boolean(target && target.closest(INTERACTIVE_SELECTOR))

      if (nextVisible !== visible || nextInteractive !== isInteractive) {
        visible = nextVisible
        isInteractive = nextInteractive
        applyVisualState()
      }

      schedule()
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      isPressed = true
      applyVisualState()
    }

    const onPointerUp = () => {
      if (isPressed) {
        isPressed = false
        applyVisualState()
      }
    }

    const hideCursor = () => {
      visible = false
      isPressed = false
      applyVisualState()
    }

    const onMediaChange = (ev: MediaQueryListEvent) => {
      if (!ev.matches) {
        document.documentElement.classList.remove('has-custom-cursor')
        hideCursor()
      } else {
        document.documentElement.classList.add('has-custom-cursor')
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('blur', hideCursor)
    document.documentElement.addEventListener('mouseleave', hideCursor)
    media.addEventListener('change', onMediaChange)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('blur', hideCursor)
      document.documentElement.removeEventListener('mouseleave', hideCursor)
      media.removeEventListener('change', onMediaChange)
    }
  }, [])

  return (
    <div
      ref={posRef}
      data-custom-cursor
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[99999] select-none"
      style={{
        opacity: 0,
        willChange: 'transform, opacity',
        transition: 'opacity 140ms ease',
      }}
    >
      <div
        ref={innerRef}
        style={{
          transformOrigin: '0 0',
          willChange: 'transform',
          transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Bilaterally symmetric #E84133 Signal Red design pointer — top tip (2, 2) aligned 1:1 with (clientX, clientY) */}
        <svg
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          overflow="visible"
          className="block"
          style={{
            transform: 'translate(-1.92px, -1.92px)',
            filter: 'drop-shadow(0 3px 6px rgba(20, 20, 18, 0.20))',
          }}
        >
          <path
            d="M 2 2 L 7.0 22.2 L 11.6 14.3 L 20.4 11.7 Z"
            fill="var(--color-signal)"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
            paintOrder="stroke fill"
          />
        </svg>
      </div>
    </div>
  )
}
