import { useEffect, useRef } from 'react'

interface MicroFlake {
  x: number
  y: number
  size: number
  spriteIdx: 0 | 1 | 2
  vy: number
  vx: number
  vyBoost: number
  alpha: number
  flutterAmp: number
  flutterFreq: number
  phase: number
  windFactor: number
}

const LAYERS = [
  { count: 36, spriteIdx: 0 as const, radiusMin: 0.6, radiusMax: 0.85, vyMin: 8, vyMax: 15, alphaMin: 0.22, alphaMax: 0.35, windFactor: 0.45 },
  { count: 32, spriteIdx: 1 as const, radiusMin: 1.0, radiusMax: 1.4, vyMin: 16, vyMax: 26, alphaMin: 0.42, alphaMax: 0.6, windFactor: 0.85 },
  { count: 16, spriteIdx: 2 as const, radiusMin: 1.55, radiusMax: 2.0, vyMin: 25, vyMax: 38, alphaMin: 0.65, alphaMax: 0.82, windFactor: 1.25 },
]

/** Pre-render soft-edged radial-gradient snow sprites on offscreen canvases (4px, 6px, 9px). */
function createSnowSprites(): HTMLCanvasElement[] {
  return [4, 6, 9].map((px) => {
    const c = document.createElement('canvas')
    c.width = px * 2
    c.height = px * 2
    const g = c.getContext('2d')
    if (g) {
      const r = px
      const grad = g.createRadialGradient(r, r, 0, r, r, r)
      grad.addColorStop(0, 'rgba(255, 253, 250, 1)')
      grad.addColorStop(0.45, 'rgba(255, 253, 250, 0.72)')
      grad.addColorStop(1, 'rgba(255, 253, 250, 0)')
      g.fillStyle = grad
      g.fillRect(0, 0, px * 2, px * 2)
    }
    return c
  })
}

interface SnowfallCanvasProps {
  hostRef: React.RefObject<HTMLElement | null>
}

/**
 * Pure 60fps micro-snowfall canvas strictly scoped inside the left #E84133 panel:
 * 84 feathered radial-gradient micro-flakes across 3 parallax layers,
 * gentle global wind gusts, top/bottom 40px edge fade, and playful cursor breeze.
 */
export function SnowfallCanvas({ hostRef }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const sprites = createSnowSprites()
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let rafId = 0
    let lastTime = 0
    let elapsed = 0
    let flakes: MicroFlake[] = []

    let mouseActive = false
    let mouseX = 0
    let mouseY = 0
    let prevMouseX = 0
    let prevMouseY = 0
    let mouseVx = 0
    let mouseVy = 0

    const seed = (w: number, h: number) => {
      const nextFlakes: MicroFlake[] = []
      for (const layer of LAYERS) {
        for (let i = 0; i < layer.count; i++) {
          const r = layer.radiusMin + Math.random() * (layer.radiusMax - layer.radiusMin)
          nextFlakes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            size: r * 2.5,
            spriteIdx: layer.spriteIdx,
            vy: layer.vyMin + Math.random() * (layer.vyMax - layer.vyMin),
            vx: 0,
            vyBoost: 0,
            alpha: layer.alphaMin + Math.random() * (layer.alphaMax - layer.alphaMin),
            flutterAmp: 3 + Math.random() * 6,
            flutterFreq: 0.7 + Math.random() * 1.1,
            phase: Math.random() * Math.PI * 2,
            windFactor: layer.windFactor,
          })
        }
      }
      flakes = nextFlakes
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (flakes.length === 0) seed(width, height)
    }

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height)
      elapsed += dt

      const globalWind = Math.sin(elapsed * 0.32) * 9 + Math.cos(elapsed * 0.14) * 5
      mouseVx *= 0.86
      mouseVy *= 0.86

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]

        if (!prefersReduced) {
          if (mouseActive) {
            const dx = f.x - mouseX
            const dy = f.y - mouseY
            const distSq = dx * dx + dy * dy
            const radius = 92
            if (distSq < radius * radius && distSq > 1) {
              const dist = Math.sqrt(distSq)
              const falloff = (1 - dist / radius) * f.windFactor
              f.vx += ((dx / dist) * 26 + mouseVx * 0.28) * falloff * dt * 6
              f.vyBoost += ((dy / dist) * 14 + mouseVy * 0.18) * falloff * dt * 6
            }
          }

          f.vx *= 0.94
          f.vyBoost *= 0.93

          const microFlutter = Math.sin(elapsed * f.flutterFreq + f.phase) * f.flutterAmp
          f.x += (globalWind * f.windFactor + microFlutter + f.vx) * dt
          f.y += (f.vy + f.vyBoost) * dt

          if (f.y > height + 8) {
            f.y = -6
            f.x = Math.random() * width
            f.vx = 0
            f.vyBoost = 0
          } else if (f.y < -12) {
            f.y = height + 4
          }
          if (f.x > width + 8) f.x = -6
          else if (f.x < -8) f.x = width + 6
        }

        const topFade = Math.min(1, Math.max(0, f.y / 40))
        const bottomFade = Math.min(1, Math.max(0, (height - f.y) / 40))
        const finalAlpha = f.alpha * topFade * bottomFade
        if (finalAlpha <= 0.01) continue

        const half = f.size * 0.5
        ctx.globalAlpha = finalAlpha
        ctx.drawImage(sprites[f.spriteIdx], f.x - half, f.y - half, f.size, f.size)
      }
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = 0
        return
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016
      lastTime = now
      draw(dt)
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(loop)
      }
    }

    const start = () => {
      if (rafId || document.hidden) return
      lastTime = 0
      rafId = window.requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      } else {
        start()
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      const nx = e.clientX - rect.left
      const ny = e.clientY - rect.top
      if (mouseActive) {
        mouseVx = Math.max(-140, Math.min(140, (nx - prevMouseX) * 6))
        mouseVy = Math.max(-140, Math.min(140, (ny - prevMouseY) * 6))
      }
      prevMouseX = nx
      prevMouseY = ny
      mouseX = nx
      mouseY = ny
      mouseActive = true
    }

    const onPointerLeave = () => {
      mouseActive = false
      mouseVx = 0
      mouseVy = 0
    }

    resize()
    if (prefersReduced) {
      draw(0)
    } else {
      start()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    document.addEventListener('visibilitychange', onVisibility)
    host.addEventListener('pointermove', onPointerMove, { passive: true })
    host.addEventListener('pointerleave', onPointerLeave)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [hostRef])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  )
}
