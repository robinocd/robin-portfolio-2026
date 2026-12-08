/**
 * Attaches safe touch pointer-capture + pointercancel cleanup to a draggable host element
 * so fast finger drags across iOS Safari and Android Chrome never drop mid-flight,
 * while never blocking nested interactive `<button>` sub-controls.
 */
export function attachTouchCaptureGuard(
  el: HTMLElement | null,
  options?: { ignoreButtons?: boolean }
): () => void {
  if (!el) return () => {}

  let capturedId: number | null = null

  const release = () => {
    if (capturedId === null) return
    const id = capturedId
    capturedId = null
    try {
      if (typeof el.hasPointerCapture === 'function' && el.hasPointerCapture(id)) {
        el.releasePointerCapture(id)
      }
    } catch {
      // Safe fallback when pointer is already released on iOS Safari / Android Chrome
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return
    if (options?.ignoreButtons && (e.target as Element | null)?.closest('button')) {
      return
    }
    try {
      if (typeof el.setPointerCapture === 'function') {
        el.setPointerCapture(e.pointerId)
        capturedId = e.pointerId
      }
    } catch {
      capturedId = null
    }
  }

  el.addEventListener('pointerdown', onPointerDown, { passive: true })
  el.addEventListener('pointerup', release, { passive: true })
  el.addEventListener('pointercancel', release, { passive: true })
  el.addEventListener('lostpointercapture', release, { passive: true })

  return () => {
    release()
    el.removeEventListener('pointerdown', onPointerDown)
    el.removeEventListener('pointerup', release)
    el.removeEventListener('pointercancel', release)
    el.removeEventListener('lostpointercapture', release)
  }
}
