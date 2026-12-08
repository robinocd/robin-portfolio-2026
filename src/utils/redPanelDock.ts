import gsap from 'gsap'

interface DockedEntry {
  el: HTMLElement
  baseY: number
  baseScrollY: number
}

const RED_PANEL_SELECTOR = '[data-red-console-panel]'

const dockedEntries = new Map<HTMLElement, DockedEntry>()
const pendingDockTokens = new WeakMap<HTMLElement, number>()

let nextDockToken = 1
let listenersActive = false
let lastSyncedScrollY = -1
let cachedPanelFixed = false

function getRedConsolePanel(): HTMLElement | null {
  if (typeof document === 'undefined') return null
  return document.querySelector<HTMLElement>(RED_PANEL_SELECTOR)
}

function isPanelCurrentlyFixed(panel: HTMLElement | null): boolean {
  if (!panel || typeof window === 'undefined') return false
  return window.getComputedStyle(panel).position === 'fixed'
}

/**
 * Returns true when the left #E84133 red console panel is viewport-fixed (desktop `lg+`)
 * and the dragged element's center falls inside the panel's viewport bounding rect.
 */
export function isElementOverRedPanel(el: HTMLElement): boolean {
  const panel = getRedConsolePanel()
  if (!panel || !isPanelCurrentlyFixed(panel)) return false

  const panelRect = panel.getBoundingClientRect()
  const elRect = el.getBoundingClientRect()
  const cx = elRect.left + elRect.width / 2
  const cy = elRect.top + elRect.height / 2

  return (
    cx >= panelRect.left &&
    cx <= panelRect.right &&
    cy >= panelRect.top &&
    cy <= panelRect.bottom
  )
}

/**
 * Gentle viewport clamp ONLY for elements docked inside the fixed red panel so
 * they stay visible/grabbable in viewport space and never expand document height
 * while scrolling to the bottom of the page.
 */
export function getViewportClampDelta(el: HTMLElement): { dx: number; dy: number } {
  const rect = el.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const vh = window.innerHeight

  let dx = 0
  let dy = 0

  if (rect.width <= vw) {
    if (rect.left < 0) dx = -rect.left
    else if (rect.right > vw) dx = vw - rect.right
  }

  if (rect.height <= vh) {
    if (rect.top < 0) dy = -rect.top
    else if (rect.bottom > vh) dy = vh - rect.bottom
  }

  return { dx, dy }
}

function syncDockedElements(force = false): void {
  if (dockedEntries.size === 0 || !cachedPanelFixed) return

  const scrollY = window.scrollY
  if (!force && scrollY === lastSyncedScrollY) return
  lastSyncedScrollY = scrollY

  dockedEntries.forEach((entry) => {
    const nextY = entry.baseY + (scrollY - entry.baseScrollY)
    gsap.set(entry.el, { y: nextY, force3D: true })
  })
}

function onTick(): void {
  syncDockedElements(false)
}

function onScroll(): void {
  syncDockedElements(false)
}

function onResize(): void {
  const panel = getRedConsolePanel()
  cachedPanelFixed = isPanelCurrentlyFixed(panel)

  if (!cachedPanelFixed) {
    // Switched to non-fixed mobile layout — release all red-panel docks cleanly
    Array.from(dockedEntries.keys()).forEach((el) => {
      undockFromRedPanel(el)
    })
    return
  }

  syncDockedElements(true)

  // Keep docked elements inside viewport vertically if window shrank
  const scrollY = window.scrollY
  dockedEntries.forEach((entry) => {
    const { dy } = getViewportClampDelta(entry.el)
    if (dy !== 0) {
      entry.baseY += dy
      const nextY = entry.baseY + (scrollY - entry.baseScrollY)
      gsap.set(entry.el, { y: nextY, force3D: true })
    }
  })
}

function ensureListeners(): void {
  if (listenersActive || typeof window === 'undefined') return
  listenersActive = true
  cachedPanelFixed = isPanelCurrentlyFixed(getRedConsolePanel())
  lastSyncedScrollY = window.scrollY

  // Added after App's Lenis ticker so smooth scroll + docked y update in the same paint frame
  gsap.ticker.add(onTick)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
}

function teardownListenersIfEmpty(): void {
  if (!listenersActive || dockedEntries.size > 0) return
  listenersActive = false
  lastSyncedScrollY = -1
  gsap.ticker.remove(onTick)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
}

/**
 * Pins a dragged element in viewport space while docked on the fixed #E84133 red panel
 * by compensating GSAP `y` by scroll delta — zero React re-renders, zero fighting Draggable.
 */
export function dockToRedPanel(el: HTMLElement): void {
  const panel = getRedConsolePanel()
  if (!panel || !isPanelCurrentlyFixed(panel)) return

  pendingDockTokens.delete(el)
  const baseY = Number(gsap.getProperty(el, 'y')) || 0
  const baseScrollY = window.scrollY

  dockedEntries.set(el, { el, baseY, baseScrollY })
  el.dataset.redPanelDocked = 'true'
  ensureListeners()
}

/**
 * Issues a monotonic guard token for elements completing a brief viewport clamp tween
 * before docking, so grabbing or resetting mid-tween never triggers a stale re-dock.
 */
export function beginPendingRedPanelDock(el: HTMLElement): number {
  const token = nextDockToken++
  pendingDockTokens.set(el, token)
  return token
}

export function commitPendingRedPanelDock(el: HTMLElement, token: number): void {
  if (pendingDockTokens.get(el) !== token) return
  pendingDockTokens.delete(el)
  dockToRedPanel(el)
}

/**
 * Releases an element from red-panel viewport pinning (called on drag grab, reset, or unmount).
 */
export function undockFromRedPanel(el: HTMLElement | null | undefined): void {
  if (!el) return
  pendingDockTokens.delete(el)
  const entry = dockedEntries.get(el)
  if (entry) {
    if (cachedPanelFixed && typeof window !== 'undefined') {
      const nextY = entry.baseY + (window.scrollY - entry.baseScrollY)
      gsap.set(entry.el, { y: nextY, force3D: true })
    }
    dockedEntries.delete(el)
  }
  delete el.dataset.redPanelDocked
  teardownListenersIfEmpty()
}
