import { useEffect, useRef } from 'react'

const FONT_STACK = "'SF Pro Display', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Inter', sans-serif"

interface DraftingRulersProps {
  panelRef: React.RefObject<HTMLDivElement | null>
}

/**
 * Precision 20px matte #EFECE4 drafting rulers pinned to the TOP edge and LEFT seam
 * of the right panel, with 10/50/100px tick marks and live #E84133 coordinate badges
 * updated purely via direct DOM refs + RAF (zero React state updates on mousemove).
 */
export function DraftingRulers({ panelRef }: DraftingRulersProps) {
  const topCanvasRef = useRef<HTMLCanvasElement>(null)
  const leftCanvasRef = useRef<HTMLCanvasElement>(null)
  const xBadgeRef = useRef<HTMLDivElement>(null)
  const yBadgeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const drawHorizontal = () => {
      const canvas = topCanvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width))
      const h = 20
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = `500 9px ${FONT_STACK}`
      ctx.textBaseline = 'top'

      for (let x = 0; x <= w; x += 10) {
        const is100 = x % 100 === 0
        const is50 = !is100 && x % 50 === 0
        const tickH = is100 ? 11 : is50 ? 7 : 4
        ctx.fillStyle = is100
          ? 'rgba(20, 20, 18, 0.34)'
          : is50
            ? 'rgba(20, 20, 18, 0.22)'
            : 'rgba(20, 20, 18, 0.12)'
        ctx.fillRect(x, h - tickH, 1, tickH)

        if (is100 && x > 0) {
          ctx.fillStyle = 'rgba(20, 20, 18, 0.44)'
          ctx.fillText(String(x), x + 3, 2)
        }
      }
    }

    const drawVertical = () => {
      const canvas = leftCanvasRef.current
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const w = 20
      const h = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = `500 9px ${FONT_STACK}`
      ctx.textBaseline = 'top'

      for (let y = 0; y <= h; y += 10) {
        const is100 = y % 100 === 0
        const is50 = !is100 && y % 50 === 0
        const tickW = is100 ? 11 : is50 ? 7 : 4
        ctx.fillStyle = is100
          ? 'rgba(20, 20, 18, 0.34)'
          : is50
            ? 'rgba(20, 20, 18, 0.22)'
            : 'rgba(20, 20, 18, 0.12)'
        ctx.fillRect(w - tickW, y, tickW, 1)

        if (is100 && y > 0) {
          ctx.save()
          ctx.translate(2, y + 3)
          ctx.rotate(Math.PI / 2)
          ctx.fillStyle = 'rgba(20, 20, 18, 0.44)'
          ctx.fillText(String(y), 0, -9)
          ctx.restore()
        }
      }
    }

    drawHorizontal()
    drawVertical()

    const ro = new ResizeObserver(() => {
      drawHorizontal()
      drawVertical()
    })
    if (topCanvasRef.current) ro.observe(topCanvasRef.current)
    if (leftCanvasRef.current) ro.observe(leftCanvasRef.current)

    return () => ro.disconnect()
  }, [])

  // Direct DOM ref + RAF cursor coordinate tracking inside right panel (ZERO React setState)
  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    let rafId = 0
    let visible = false
    let clientX = 0
    let clientY = 0
    let panelLeft = 0
    let panelWidth = 0

    const syncRect = () => {
      const r = panel.getBoundingClientRect()
      panelLeft = r.left
      panelWidth = r.width
    }
    syncRect()

    const flush = () => {
      rafId = 0
      const xb = xBadgeRef.current
      const yb = yBadgeRef.current
      if (!xb || !yb) return

      if (!visible) {
        xb.style.opacity = '0'
        yb.style.opacity = '0'
        return
      }

      const relX = Math.max(0, Math.round(clientX - panelLeft - 20))
      const railTop = leftCanvasRef.current?.getBoundingClientRect().top ?? 20
      const railHeight = leftCanvasRef.current?.getBoundingClientRect().height ?? window.innerHeight - 20
      const relY = Math.max(0, Math.round(clientY - railTop))
      const clampedX = Math.max(0, Math.min(Math.max(0, panelWidth - 58), relX))
      const clampedY = Math.max(0, Math.min(Math.max(0, railHeight - 34), relY))

      xb.style.opacity = '1'
      xb.style.transform = `translate3d(${clampedX}px, 0, 0)`
      xb.textContent = String(relX)

      yb.style.opacity = '1'
      yb.style.transform = `translate3d(0, ${clampedY}px, 0)`
      yb.textContent = String(relY)
    }

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(flush)
    }

    const onMove = (e: PointerEvent) => {
      clientX = e.clientX
      clientY = e.clientY
      visible = true
      schedule()
    }

    const onLeave = () => {
      visible = false
      schedule()
    }

    const onTouchEnd = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        visible = false
        schedule()
      }
    }

    panel.addEventListener('pointermove', onMove, { passive: true })
    panel.addEventListener('pointerleave', onLeave)
    panel.addEventListener('pointerup', onTouchEnd, { passive: true })
    panel.addEventListener('pointercancel', onTouchEnd, { passive: true })
    window.addEventListener('resize', syncRect, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      panel.removeEventListener('pointermove', onMove)
      panel.removeEventListener('pointerleave', onLeave)
      panel.removeEventListener('pointerup', onTouchEnd)
      panel.removeEventListener('pointercancel', onTouchEnd)
      window.removeEventListener('resize', syncRect)
    }
  }, [panelRef])

  return (
    <>
      {/* Top Horizontal Precision Ruler + Corner Origin Plate — strictly scoped to light main canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none sticky top-0 z-[510] -ml-[20px] flex h-[20px] w-[calc(100%+20px)] select-none lg:fixed lg:top-0 lg:right-0 lg:left-[300px] lg:ml-0 lg:w-auto xl:left-[340px]"
      >
        {/* Corner Origin Plate (20x20) */}
        <div
          className="grid h-[20px] w-[20px] shrink-0 place-items-center bg-[#EFECE4]"
          style={{
            borderRight: '1px solid rgba(20, 20, 18, 0.10)',
            borderBottom: '1px solid rgba(20, 20, 18, 0.10)',
          }}
        >
          <span className="text-[9px] leading-none text-[#141412]/38">+</span>
        </div>

        {/* Top Horizontal Precision Ruler (20px) */}
        <div
          className="relative h-[20px] min-w-0 flex-1 overflow-hidden bg-[#EFECE4]"
          style={{ borderBottom: '1px solid rgba(20, 20, 18, 0.10)' }}
        >
          <canvas ref={topCanvasRef} className="block h-full w-full" />
          <div
            ref={xBadgeRef}
            className="absolute top-[2px] left-0 flex h-[15px] min-w-[30px] items-center justify-center rounded-[2px] bg-signal px-1.5 text-[9px] font-semibold leading-none text-white tnum"
            style={{ opacity: 0, willChange: 'transform, opacity', transition: 'opacity 140ms ease' }}
          >
            0
          </div>
        </div>
      </div>

      {/* Left Vertical Seam Precision Ruler (20px) — strictly bounded to light main canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[20px] bottom-0 left-0 z-40 w-[20px] select-none lg:fixed lg:top-[20px] lg:bottom-0 lg:left-[300px] xl:left-[340px]"
      >
        <div
          className="sticky top-[20px] h-[calc(100vh-20px)] w-[20px] overflow-hidden bg-[#EFECE4] lg:static lg:h-full"
          style={{ borderRight: '1px solid rgba(20, 20, 18, 0.10)' }}
        >
          <canvas ref={leftCanvasRef} className="block h-full w-full" />
          <div
            ref={yBadgeRef}
            className="absolute top-0 left-[2px] flex min-h-[26px] w-[15px] items-center justify-center rounded-[2px] bg-signal py-1 text-[9px] font-semibold leading-none text-white tnum"
            style={{
              opacity: 0,
              writingMode: 'vertical-rl',
              willChange: 'transform, opacity',
              transition: 'opacity 140ms ease',
            }}
          >
            0
          </div>
        </div>
      </div>
    </>
  )
}
