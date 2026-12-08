let currentDragZIndex = 60

/**
 * Shared monotonic z-index allocator for all site-wide draggable elements
 * (Hero food stickers + Work frosted glass folders).
 * Starts at 60 so actively dragged objects glide cleanly above the left #E84133
 * red panel (z-20), sticky chrome, and neighboring sections without clipping.
 */
export function getNextDragZIndex(): number {
  currentDragZIndex += 1
  return currentDragZIndex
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
