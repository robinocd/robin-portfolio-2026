let currentDesktopDragZIndex = 60
let currentMobileDragZIndex = 18

export interface DragLimits {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

/**
 * Returns true on mobile/tablet viewports (`< 1024px`) where the left console
 * is stacked above the light main canvas rather than viewport-fixed beside it.
 */
export function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 1024
}

/**
 * Shared monotonic z-index allocator for all site-wide draggable elements.
 * - Desktop (`>= 1024px`): stays strictly within `61..480`, gliding above the fixed
 *   left #E84133 red console panel (`lg:z-20`) while remaining strictly beneath the
 *   sticky top navigation bar (`z-[500]`) and top drafting ruler (`z-[510]`).
 * - Mobile (`< 1024px`): stays strictly within `19..28`, above resting elements (`10..16`)
 *   yet strictly beneath the sticky top navigation bar (`z-[500]`) and drafting rulers.
 */
export function getNextDragZIndex(): number {
  if (isMobileViewport()) {
    currentMobileDragZIndex = currentMobileDragZIndex >= 28 ? 19 : currentMobileDragZIndex + 1
    return currentMobileDragZIndex
  }
  currentDesktopDragZIndex = currentDesktopDragZIndex >= 480 ? 61 : currentDesktopDragZIndex + 1
  return currentDesktopDragZIndex
}

/**
 * Computes exact GSAP `(x, y)` drag boundaries for mobile viewports (`< 1024px`) so a dragged
 * element stays strictly inside its section / `<main>` content container and never rises above
 * the sticky top navigation bar or clips past the 20px left drafting ruler.
 * Call once in `onPress` (before scaling up) for zero layout thrash during 60fps `onDrag`.
 */
export function computeMobileDragLimits(
  el: HTMLElement,
  containerEl: HTMLElement | null,
  curX: number,
  curY: number
): DragLimits | null {
  if (!isMobileViewport() || !containerEl) return null

  const elRect = el.getBoundingClientRect()
  const cRect = containerEl.getBoundingClientRect()
  const mainEl = document.querySelector('main')
  const mainRect = mainEl ? mainEl.getBoundingClientRect() : cRect
  const headerEl = document.querySelector('header')
  const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 84

  const pad = 6
  // Keep strictly inside container, <main>, right of the 20px left drafting ruler, and below sticky nav
  const safeLeft = Math.max(cRect.left + pad, mainRect.left + pad, 24)
  const safeRight = Math.min(
    cRect.right - pad,
    mainRect.right - pad,
    document.documentElement.clientWidth - pad
  )
  const safeTop = Math.max(cRect.top + pad, mainRect.top + pad, headerBottom + 8)
  const safeBottom = Math.min(cRect.bottom - pad, mainRect.bottom - pad)

  let minX = curX + (safeLeft - elRect.left)
  let maxX = curX + (safeRight - elRect.right)
  let minY = curY + (safeTop - elRect.top)
  let maxY = curY + (safeBottom - elRect.bottom)

  if (minX > maxX) {
    const mid = (minX + maxX) * 0.5
    minX = mid
    maxX = mid
  }
  if (minY > maxY) {
    const mid = (minY + maxY) * 0.5
    minY = mid
    maxY = mid
  }

  // Never force an abrupt frame-0 jump on press if the element started slightly outside a scrolled edge
  return {
    minX: Math.min(curX, minX),
    maxX: Math.max(curX, maxX),
    minY: Math.min(curY, minY),
    maxY: Math.max(curY, maxY),
  }
}

/**
 * Clamps a `(x, y)` point smoothly within precomputed `DragLimits`.
 */
export function clampToLimits(
  x: number,
  y: number,
  limits: DragLimits | null
): { x: number; y: number; clamped: boolean } {
  if (!limits) return { x, y, clamped: false }
  const nx = Math.max(limits.minX, Math.min(limits.maxX, x))
  const ny = Math.max(limits.minY, Math.min(limits.maxY, y))
  return { x: nx, y: ny, clamped: nx !== x || ny !== y }
}

/**
 * Computes a gentle full-document clamp delta ONLY if an element was dropped
 * outside the scrollable document edges (prevents off-screen loss without ever
 * restricting live mid-flight dragging or clamping to 100vh).
 */
export function getDocumentClampDelta(el: HTMLElement): { dx: number; dy: number } {
  const rect = el.getBoundingClientRect()
  const docLeft = rect.left + window.scrollX
  const docTop = rect.top + window.scrollY
  const docW = document.documentElement.clientWidth
  const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight)

  const maxX = Math.max(0, docW - rect.width)
  const maxY = Math.max(0, docH - rect.height)

  let dx = 0
  let dy = 0

  if (docLeft < 0) dx = -docLeft
  else if (docLeft > maxX) dx = maxX - docLeft

  if (docTop < 0) dy = -docTop
  else if (docTop > maxY) dy = maxY - docTop

  return { dx, dy }
}
