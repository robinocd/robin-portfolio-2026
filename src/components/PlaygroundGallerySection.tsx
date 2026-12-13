import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  playgroundGalleryItems,
  type PlaygroundGalleryCategory,
  type PlaygroundGalleryItem,
} from '../data/playgroundGallery'
import { playgroundMediaMeta } from '../data/playgroundMediaMeta'
import { scrollState } from '../lib/scroll'
import { useLanguage } from '../context/LanguageContext'

gsap.registerPlugin(ScrollTrigger)

const INITIAL_RATIOS: Record<string, number> = Object.fromEntries(
  playgroundGalleryItems
    .map((item) => {
      const meta = playgroundMediaMeta[item.src]
      return meta ? [item.id, meta.ratio] : null
    })
    .filter((entry): entry is [string, number] => entry !== null)
)

const ITEM_ORDER = new Map<string, number>(
  playgroundGalleryItems.map((item, idx) => [item.id, idx])
)

let warmStage: 0 | 1 | 2 = 0
let warmBound = false
const warmListeners = new Set<(stage: 0 | 1 | 2) => void>()

function emitWarmStage(next: 0 | 1 | 2) {
  if (next <= warmStage) return
  warmStage = next
  warmListeners.forEach((fn) => fn(next))
}

function preloadAllPosters() {
  if (typeof window === 'undefined') return
  Object.values(playgroundMediaMeta).forEach((meta) => {
    if (!meta.poster) return
    const img = new Image()
    img.decoding = 'async'
    img.src = meta.poster
  })
}

function bindPlaygroundWarmup() {
  if (typeof window === 'undefined' || warmBound) return
  warmBound = true

  const startWarmup = () => {
    preloadAllPosters()
    window.setTimeout(() => emitWarmStage(1), 350)
    window.setTimeout(() => emitWarmStage(2), 1800)
    window.removeEventListener('pointermove', startWarmup)
    window.removeEventListener('pointerdown', startWarmup)
    window.removeEventListener('scroll', startWarmup)
    window.removeEventListener('touchstart', startWarmup)
    window.removeEventListener('keydown', startWarmup)
  }

  window.addEventListener('pointermove', startWarmup, { passive: true, once: true })
  window.addEventListener('pointerdown', startWarmup, { passive: true, once: true })
  window.addEventListener('scroll', startWarmup, { passive: true, once: true })
  window.addEventListener('touchstart', startWarmup, { passive: true, once: true })
  window.addEventListener('keydown', startWarmup, { passive: true, once: true })
}

function usePlaygroundWarmStage() {
  const [stage, setStage] = useState<0 | 1 | 2>(warmStage)
  useEffect(() => {
    bindPlaygroundWarmup()
    if (warmStage !== stage) setStage(warmStage)
    const listener = (next: 0 | 1 | 2) => setStage(next)
    warmListeners.add(listener)
    return () => {
      warmListeners.delete(listener)
    }
  }, [])
  return stage
}

function useMasonryColumns() {
  const [cols, setCols] = useState(() =>
    typeof window === 'undefined' ? 3 : window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1
  )

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) setCols(3)
      else if (window.innerWidth >= 640) setCols(2)
      else setCols(1)
    }
    window.addEventListener('resize', update, { passive: true })
    return () => window.removeEventListener('resize', update)
  }, [])

  return cols
}

function useDesktopGlassMode() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.innerWidth >= 1024 &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )
  })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const check = () => setEnabled(window.innerWidth >= 1024 && mq.matches)
    check()
    window.addEventListener('resize', check, { passive: true })
    mq.addEventListener?.('change', check)
    return () => {
      window.removeEventListener('resize', check)
      mq.removeEventListener?.('change', check)
    }
  }, [])

  return enabled
}

function AutoPlayMedia({
  item,
  className = '',
  onAspectRatio,
  mirror = false,
}: {
  item: PlaygroundGalleryItem
  className?: string
  onAspectRatio?: (id: string, ratio: number) => void
  mirror?: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const inViewRef = useRef(false)
  const warm = usePlaygroundWarmStage()
  const meta = playgroundMediaMeta[item.src]
  const orderIdx = ITEM_ORDER.get(item.id) ?? 99
  const warmReady = orderIdx < 8 ? warm >= 1 : warm >= 2

  const [inNearRange, setInNearRange] = useState(false)
  const [hasMeta, setHasMeta] = useState(Boolean(meta))
  const shouldLoad = inNearRange || warmReady

  useEffect(() => {
    if (item.mediaType !== 'video' || shouldLoad) return
    const videoEl = videoRef.current
    if (!videoEl || typeof IntersectionObserver === 'undefined') {
      setInNearRange(true)
      return
    }

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInNearRange(true)
          loadObserver.disconnect()
        }
      },
      { rootMargin: '1400px 0px', threshold: 0.01 }
    )

    loadObserver.observe(videoEl)
    return () => loadObserver.disconnect()
  }, [item.mediaType, shouldLoad])

  useEffect(() => {
    if (item.mediaType !== 'video' || !shouldLoad) return
    const videoEl = videoRef.current
    if (!videoEl) return
    if (videoEl.readyState === 0) {
      videoEl.load()
    }
  }, [item.mediaType, shouldLoad, item.src])

  useEffect(() => {
    if (item.mediaType !== 'video' || !shouldLoad) return
    const videoEl = videoRef.current
    if (!videoEl || typeof IntersectionObserver === 'undefined') return

    const playObserver = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting
        if (entry.isIntersecting) {
          void videoEl.play().catch(() => {})
        } else {
          videoEl.pause()
        }
      },
      { rootMargin: '280px 0px', threshold: 0.01 }
    )

    playObserver.observe(videoEl)
    return () => {
      inViewRef.current = false
      playObserver.disconnect()
    }
  }, [item.mediaType, shouldLoad])

  const tryPlayIfVisible = (v: HTMLVideoElement) => {
    const rect = v.getBoundingClientRect()
    const visible = inViewRef.current || (rect.top < window.innerHeight + 280 && rect.bottom > -280)
    if (visible && v.paused) {
      void v.play().catch(() => {})
    }
  }

  const aspectStyle = meta ? { aspectRatio: `${meta.width} / ${meta.height}` } : undefined

  if (item.mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={shouldLoad ? item.src : undefined}
        poster={meta?.poster}
        muted
        loop
        playsInline
        preload={shouldLoad ? 'auto' : 'none'}
        style={aspectStyle}
        onLoadedMetadata={(e) => {
          setHasMeta(true)
          const v = e.currentTarget
          if (!mirror && onAspectRatio && v.videoWidth > 0 && v.videoHeight > 0) {
            onAspectRatio(item.id, v.videoHeight / v.videoWidth)
          }
          tryPlayIfVisible(v)
        }}
        onLoadedData={(e) => tryPlayIfVisible(e.currentTarget)}
        onCanPlay={(e) => tryPlayIfVisible(e.currentTarget)}
        className={`${className}${!hasMeta ? ' aspect-[4/3]' : ''}`}
      />
    )
  }

  return (
    <img
      src={item.src}
      alt={mirror ? '' : item.title}
      width={meta?.width}
      height={meta?.height}
      style={aspectStyle}
      loading={warm >= 1 ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={(e) => {
        const img = e.currentTarget
        if (!mirror && onAspectRatio && img.naturalWidth > 0 && img.naturalHeight > 0) {
          onAspectRatio(item.id, img.naturalHeight / img.naturalWidth)
        }
      }}
      className={className}
    />
  )
}

interface AdaptivePreviewTheme {
  frameBg: string
  frameBorder: string
  frameShadow: string
  mediaBg: string
  pillBg: string
  pillBorder: string
  textPrimary: string
  textMuted: string
  backdropTint: string
}

const DEFAULT_LIGHT_PREVIEW_THEME: AdaptivePreviewTheme = {
  frameBg: '#FAF8F2',
  frameBorder: 'rgba(20, 20, 18, 0.12)',
  frameShadow:
    '0 32px 72px -16px rgba(20, 20, 18, 0.42), 0 8px 24px -6px rgba(20, 20, 18, 0.18), inset 0 1px 0 rgba(255, 255, 255, 1)',
  mediaBg: '#ECEBE6',
  pillBg: '#F0EFEA',
  pillBorder: 'rgba(20, 20, 18, 0.09)',
  textPrimary: '#141412',
  textMuted: 'rgba(20, 20, 18, 0.56)',
  backdropTint: 'rgba(20, 20, 18, 0.60)',
}

const ITEM_THEME_OVERRIDES: Record<string, [number, number, number]> = {
  '/playground-gallery/28-heydarylll.mp4': [44, 92, 235],
  '/playground-gallery/25-mrblackstudio.mp4': [22, 22, 24],
  '/playground-gallery/22-maksimux.jpg': [26, 26, 28],
  '/playground-gallery/21-postiaux-charles.mp4': [38, 36, 42],
  '/playground-gallery/32-oppo-chenxi.mp4': [34, 32, 38],
  '/playground-gallery/20-studio-baseline.mp4': [42, 42, 46],
}

function buildAdaptiveThemeFromRgb(r: number, g: number, b: number): AdaptivePreviewTheme {
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  const maxC = Math.max(r, g, b)
  const minC = Math.min(r, g, b)
  const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC

  const useDarkOrRichFrame = luminance < 0.66 || saturation > 0.16

  if (useDarkOrRichFrame) {
    const fr = Math.round(r * 0.48 + 10)
    const fg = Math.round(g * 0.48 + 10)
    const fb = Math.round(b * 0.48 + 10)
    const pr = Math.round(r * 0.60 + 22)
    const pg = Math.round(g * 0.60 + 22)
    const pb = Math.round(b * 0.60 + 22)
    return {
      frameBg: `rgb(${fr}, ${fg}, ${fb})`,
      frameBorder: `rgba(${Math.min(255, r + 140)}, ${Math.min(255, g + 140)}, ${Math.min(255, b + 140)}, 0.24)`,
      frameShadow: `0 36px 84px -16px rgba(0, 0, 0, 0.76), 0 0 64px -12px rgba(${r}, ${g}, ${b}, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.16)`,
      mediaBg: `rgb(${Math.max(6, fr - 5)}, ${Math.max(6, fg - 5)}, ${Math.max(6, fb - 5)})`,
      pillBg: `rgb(${pr}, ${pg}, ${pb})`,
      pillBorder: 'rgba(255, 255, 255, 0.16)',
      textPrimary: '#F7F6F2',
      textMuted: 'rgba(247, 246, 242, 0.64)',
      backdropTint: `rgba(${Math.round(r * 0.24 + 8)}, ${Math.round(g * 0.24 + 8)}, ${Math.round(b * 0.24 + 8)}, 0.70)`,
    }
  }

  return DEFAULT_LIGHT_PREVIEW_THEME
}

export function PlaygroundGallerySection() {
  const { lang } = useLanguage()
  const isJa = lang === 'ja'
  const colCount = useMasonryColumns()
  const desktopGlass = useDesktopGlassMode()

  const sectionRef = useRef<HTMLElement>(null)
  const wallRef = useRef<HTMLDivElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])
  const mirrorColRefs = useRef<(HTMLDivElement | null)[]>([])
  const lensRef = useRef<HTMLDivElement>(null)
  const lensInnerRef = useRef<HTMLDivElement>(null)

  const lensStateRef = useRef({
    targetX: -999,
    targetY: -999,
    curX: -999,
    curY: -999,
    targetOpacity: 0,
    curOpacity: 0,
    targetScale: 0.72,
    curScale: 0.72,
    active: false,
  })

  const [filter, setFilter] = useState<PlaygroundGalleryCategory>('all')
  const [activeItem, setActiveItem] = useState<PlaygroundGalleryItem | null>(null)
  const [ratios, setRatios] = useState<Record<string, number>>(INITIAL_RATIOS)

  const handleAspectRatio = useCallback((id: string, ratio: number) => {
    setRatios((prev) => {
      if (prev[id] && Math.abs(prev[id] - ratio) < 0.01) return prev
      return { ...prev, [id]: ratio }
    })
  }, [])

  const counts = useMemo(
    () => ({
      all: playgroundGalleryItems.length,
      saved: playgroundGalleryItems.filter((i) => i.tags.includes('saved')).length,
      motion: playgroundGalleryItems.filter((i) => i.tags.includes('motion')).length,
      ui: playgroundGalleryItems.filter((i) => i.tags.includes('ui')).length,
      interaction: playgroundGalleryItems.filter((i) => i.tags.includes('interaction')).length,
      web: playgroundGalleryItems.filter((i) => i.tags.includes('web')).length,
      product: playgroundGalleryItems.filter((i) => i.tags.includes('product')).length,
      '3d': playgroundGalleryItems.filter((i) => i.tags.includes('3d')).length,
      ai: playgroundGalleryItems.filter((i) => i.tags.includes('ai')).length,
    }),
    []
  )

  const filteredItems = useMemo(
    () =>
      filter === 'all'
        ? playgroundGalleryItems
        : playgroundGalleryItems.filter((item) => item.tags.includes(filter)),
    [filter]
  )

  const columns = useMemo(() => {
    const buckets: PlaygroundGalleryItem[][] = Array.from({ length: colCount }, () => [])
    if (colCount <= 1) {
      buckets[0] = [...filteredItems]
      return buckets
    }

    const heights = new Array<number>(colCount).fill(0)
    // Give middle column a slight base offset so it gets 1 fewer card and aligns flush at the bottom with outer columns
    if (colCount === 3) {
      heights[1] = 0.65
    }

    const getH = (item: PlaygroundGalleryItem) =>
      (ratios[item.id] ?? (item.mediaType === 'video' ? 0.78 : 0.92)) + 0.045

    // Keep first row in original curated order
    const head = filteredItems.slice(0, colCount)
    head.forEach((item, idx) => {
      buckets[idx].push(item)
      heights[idx] += getH(item)
    })

    // Distribute remaining items strictly into the shortest column
    const tail = filteredItems.slice(colCount)
    tail.forEach((item) => {
      let shortestCol = 0
      for (let c = 1; c < colCount; c++) {
        if (heights[c] < heights[shortestCol]) shortestCol = c
      }
      buckets[shortestCol].push(item)
      heights[shortestCol] += getH(item)
    })

    return buckets
  }, [filteredItems, colCount, ratios])

  // Smooth spring physics loop for the desktop glass lens
  useEffect(() => {
    if (!desktopGlass) return

    const LENS_RADIUS = 102 // 204px compact optical glass diameter
    const MAGNIFY = 1.045 // subtle physical lens refraction zoom
    let rafId = 0

    const tick = () => {
      rafId = window.requestAnimationFrame(tick)
      const s = lensStateRef.current
      const lensEl = lensRef.current
      const innerEl = lensInnerRef.current
      const wallEl = wallRef.current
      if (!lensEl || !innerEl || !wallEl) return

      s.curX += (s.targetX - s.curX) * 0.105
      s.curY += (s.targetY - s.curY) * 0.105
      s.curOpacity += (s.targetOpacity - s.curOpacity) * 0.095
      s.curScale += (s.targetScale - s.curScale) * 0.095

      if (s.curOpacity < 0.005 && s.targetOpacity === 0) {
        lensEl.style.opacity = '0'
        return
      }

      const wallW = wallEl.offsetWidth
      const wallH = wallEl.offsetHeight
      if (innerEl.style.width !== `${wallW}px`) {
        innerEl.style.width = `${wallW}px`
      }
      if (innerEl.style.height !== `${wallH}px`) {
        innerEl.style.height = `${wallH}px`
      }

      lensEl.style.opacity = s.curOpacity.toFixed(3)
      lensEl.style.transform = `translate3d(${s.curX - LENS_RADIUS}px, ${s.curY - LENS_RADIUS}px, 0) scale(${s.curScale.toFixed(4)})`

      // Counter-translate mirrored wall so items inside the lens align 1:1 with subtle optical zoom
      const offsetX = LENS_RADIUS - s.curX * MAGNIFY
      const offsetY = LENS_RADIUS - s.curY * MAGNIFY
      innerEl.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${MAGNIFY})`
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [desktopGlass])

  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const tiles = sectionEl.querySelectorAll<HTMLElement>('[data-pg-reveal]')
      tiles.forEach((tile) => {
        const rect = tile.getBoundingClientRect()
        if (rect.top < window.innerHeight * 0.96) {
          gsap.set(tile, { y: 0, opacity: 1, clearProps: 'transform,opacity' })
          return
        }
        gsap.fromTo(
          tile,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: tile,
              start: 'top 94%',
              once: true,
            },
          }
        )
      })

      if (wallRef.current) {
        const mm = gsap.matchMedia()
        mm.add('(min-width: 1024px)', () => {
          const wallEl = wallRef.current
          if (!wallEl) return
          const drifts = [18, -26, 18]
          colRefs.current.forEach((colEl, idx) => {
            if (!colEl) return
            const mirrorEl = mirrorColRefs.current[idx]
            const targets = mirrorEl ? [colEl, mirrorEl] : [colEl]
            const offset = drifts[idx] ?? 0
            gsap.fromTo(
              targets,
              { y: offset },
              {
                y: -offset,
                ease: 'none',
                force3D: true,
                scrollTrigger: {
                  trigger: wallEl,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 1.15,
                },
              }
            )
          })
        })
      }
    }, sectionRef)

    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      window.cancelAnimationFrame(raf)
      ctx.revert()
    }
  }, [filter, colCount, desktopGlass])

  useEffect(() => {
    if (!activeItem) return
    scrollState.lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveItem(null)
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const i = filteredItems.findIndex((x) => x.id === activeItem.id)
        if (i === -1) return
        const next =
          (i + (e.key === 'ArrowRight' ? 1 : -1) + filteredItems.length) % filteredItems.length
        setActiveItem(filteredItems[next])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
      scrollState.lenis?.start()
    }
  }, [activeItem, filteredItems])

  const handleWallPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!desktopGlass || !wallRef.current) return
    const rect = wallRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const s = lensStateRef.current
    if (!s.active) {
      s.active = true
      s.curX = x
      s.curY = y
    }
    s.targetX = x
    s.targetY = y
    s.targetOpacity = 1
    s.targetScale = 1
  }

  const handleWallPointerLeave = () => {
    const s = lensStateRef.current
    s.active = false
    s.targetOpacity = 0
    s.targetScale = 0.72
  }

  const rawFilterTabs: { id: PlaygroundGalleryCategory; label: string; count: number }[] = [
    { id: 'all', label: isJa ? 'すべて' : 'All', count: counts.all },
    { id: 'motion', label: isJa ? 'モーション' : 'Motion', count: counts.motion },
    { id: 'ui', label: 'UI', count: counts.ui },
    { id: 'interaction', label: isJa ? 'インタラクション' : 'Interaction', count: counts.interaction },
    { id: 'product', label: isJa ? 'プロダクト' : 'Product', count: counts.product },
    { id: '3d', label: '3D', count: counts['3d'] },
  ]
  const filterTabs = rawFilterTabs.filter((t) => t.id === 'all' || t.count > 0)

  const lightboxIdx = activeItem ? filteredItems.findIndex((i) => i.id === activeItem.id) : -1
  const previewTheme = useMemo<AdaptivePreviewTheme>(() => {
    if (!activeItem) return DEFAULT_LIGHT_PREVIEW_THEME
    const rgb = ITEM_THEME_OVERRIDES[activeItem.src] ?? playgroundMediaMeta[activeItem.src]?.rgb
    if (!rgb) return DEFAULT_LIGHT_PREVIEW_THEME
    return buildAdaptiveThemeFromRgb(rgb[0], rgb[1], rgb[2])
  }, [activeItem])

  return (
    <section
      ref={sectionRef}
      id="playground"
      aria-label="Playground"
      className="relative w-full overflow-visible pt-[56px] pb-[32px] lg:pt-[84px] lg:pb-[48px]"
    >
      <h2 className="sr-only">Playground</h2>
      {filterTabs.length > 1 && (
        <div className="no-scrollbar mb-[28px] flex w-full justify-start overflow-x-auto py-[2px] sm:justify-center lg:mb-[44px] lg:overflow-visible">
          <div
            role="tablist"
            aria-label="Filter playground items"
            className="mx-auto inline-flex w-max flex-nowrap items-center gap-[2px] rounded-[12px] border border-[#141412]/[0.09] bg-[#F3F2EE]/90 p-[3px] backdrop-blur-sm sm:rounded-[13px] sm:p-[3.5px]"
            style={{
              boxShadow:
                'inset 0 1px 2px rgba(20, 20, 18, 0.05), 0 1px 0 rgba(255, 255, 255, 0.92)',
            }}
          >
            {filterTabs.map((tab) => {
              const selected = filter === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-[9px] px-[9.5px] py-[5.5px] text-[11px] tracking-[-0.012em] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] sm:rounded-[9.5px] sm:px-[15px] sm:py-[6.5px] sm:text-[12px] ${
                    selected
                      ? 'bg-[#FAF8F2] font-medium text-[#141412] shadow-[0_1px_3px_rgba(20,20,18,0.1),inset_0_1px_0_rgba(255,255,255,1)]'
                      : 'font-normal text-[#141412]/54 hover:bg-[#FAF8F2]/60 hover:text-[#141412]'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Masonry Wall Stage */}
      <div
        ref={wallRef}
        onPointerMove={handleWallPointerMove}
        onPointerLeave={handleWallPointerLeave}
        className="relative py-[8px] lg:py-[24px]"
      >
        {/* Base Layer: Full opacity on mobile/tablet; softly veiled on desktop until revealed through glass lens */}
        <div
          className={`flex items-start gap-[14px] transition-all duration-300 ${
            desktopGlass ? 'opacity-[0.56] grayscale-[0.92] contrast-[0.92]' : 'opacity-100'
          }`}
        >
          {columns.map((colItems, colIdx) => (
            <div
              key={colIdx}
              ref={(el) => {
                colRefs.current[colIdx] = el
              }}
              className="flex min-w-0 flex-1 flex-col gap-[14px] will-change-transform"
            >
              {colItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-pg-reveal
                  onClick={() => setActiveItem(item)}
                  aria-label={`Inspect ${item.title}`}
                  className="group/tile relative block w-full cursor-pointer overflow-hidden rounded-[16px] border border-[#141412]/[0.07] bg-[#F1F1EE] text-left transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
                  style={{ transform: 'translateZ(0)' }}
                >
                  <AutoPlayMedia
                    item={item}
                    onAspectRatio={handleAspectRatio}
                    className={`block h-auto w-full object-cover ${
                      desktopGlass
                        ? ''
                        : 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.018]'
                    }`}
                  />
                  {!desktopGlass && item.credit && (
                    <span className="pointer-events-none absolute bottom-[10px] left-[10px] z-10 inline-flex translate-y-[4px] items-center gap-[4px] rounded-[7px] border border-white/45 bg-[#FAF8F2]/68 px-[8px] py-[4px] text-[10.5px] font-normal leading-none tracking-[-0.01em] text-[#141412]/78 opacity-0 shadow-[0_2px_8px_rgba(20,20,18,0.06)] backdrop-blur-md transition-all duration-200 ease-out group-hover/tile:translate-y-0 group-hover/tile:opacity-100 group-focus-visible/tile:translate-y-0 group-focus-visible/tile:opacity-100">
                      <span className="text-[#141412]/52">saved</span>
                      <span aria-hidden="true" className="text-[#141412]/35">
                        ·
                      </span>
                      <span className="font-medium text-[#141412]/82">{item.credit}</span>
                    </span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>

        {/* Desktop-Only Optical Glass Lens Portal: Reveals 100% crisp full-opacity elements inside the glass */}
        {desktopGlass && (
          <div
            ref={lensRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-30 h-[204px] w-[204px] overflow-hidden rounded-full"
            style={{
              opacity: 0,
              willChange: 'transform, opacity',
              boxShadow:
                '0 18px 38px -10px rgba(20, 20, 18, 0.24), 0 4px 12px rgba(20, 20, 18, 0.1)',
            }}
          >
            {/* Full-opacity sharp mirrored gallery wall inside the glass aperture */}
            <div
              ref={lensInnerRef}
              className="flex items-start gap-[14px] py-[24px] will-change-transform"
              style={{ transformOrigin: '0 0' }}
            >
              {columns.map((colItems, colIdx) => (
                <div
                  key={`mirror-${colIdx}`}
                  ref={(el) => {
                    mirrorColRefs.current[colIdx] = el
                  }}
                  className="flex min-w-0 flex-1 flex-col gap-[14px] will-change-transform"
                >
                  {colItems.map((item) => (
                    <div
                      key={`mirror-${item.id}`}
                      className="relative block w-full overflow-hidden rounded-[16px] bg-[#F1F1EE]"
                    >
                      <AutoPlayMedia
                        item={item}
                        mirror
                        className="block h-auto w-full object-cover"
                      />
                      {item.credit && (
                        <span className="absolute bottom-[10px] left-[10px] z-10 inline-flex items-center gap-[4px] rounded-[7px] border border-white/50 bg-[#FAF8F2]/78 px-[8px] py-[4px] text-[10.5px] font-normal leading-none tracking-[-0.01em] text-[#141412]/85 shadow-[0_2px_8px_rgba(20,20,18,0.08)] backdrop-blur-md">
                          <span className="text-[#141412]/55">saved</span>
                          <span aria-hidden="true" className="text-[#141412]/38">
                            ·
                          </span>
                          <span className="font-medium text-[#141412]">{item.credit}</span>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Tactile Optical Glass Bevel Rim & Specular Sheen */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                border: '1px solid rgba(255, 255, 255, 0.72)',
                boxShadow:
                  'inset 0 2px 5px rgba(255, 255, 255, 0.75), inset 0 -4px 10px rgba(20, 20, 18, 0.16), inset 0 0 0 2.5px rgba(255, 255, 255, 0.22)',
                background:
                  'radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.04) 36%, rgba(255, 255, 255, 0) 64%, rgba(20, 20, 18, 0.06) 100%)',
              }}
            />
          </div>
        )}
      </div>

      {activeItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            onClick={() => setActiveItem(null)}
            style={{ backgroundColor: previewTheme.backdropTint }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-[16px] backdrop-blur-md transition-colors duration-300 sm:p-[36px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                backgroundColor: previewTheme.frameBg,
                borderColor: previewTheme.frameBorder,
                boxShadow: previewTheme.frameShadow,
              }}
              className="relative flex max-h-[90vh] max-w-[1040px] flex-col items-center overflow-hidden rounded-[20px] border p-[4px] backdrop-blur-xl transition-all duration-300"
            >
              {/* Crisp Framed Media Viewport */}
              <div
                style={{ backgroundColor: previewTheme.mediaBg }}
                className="relative flex max-h-[78vh] items-center justify-center overflow-hidden rounded-[16px] transition-colors duration-300"
              >
                {activeItem.mediaType === 'video' ? (
                  <video
                    key={activeItem.id}
                    src={activeItem.src}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="max-h-[78vh] w-auto max-w-full object-contain"
                  />
                ) : (
                  <img
                    src={activeItem.src}
                    alt={activeItem.title}
                    className="max-h-[78vh] w-auto max-w-full object-contain"
                  />
                )}
              </div>

              {/* Adaptive Tactile Hardware Control Footer */}
              <div
                style={{ color: previewTheme.textPrimary }}
                className="flex w-full items-center justify-between gap-[16px] px-[6px] pt-[8px] pb-[4px] transition-colors duration-300"
              >
                <div className="flex items-center gap-[8px]">
                  <span
                    style={{
                      backgroundColor: previewTheme.pillBg,
                      borderColor: previewTheme.pillBorder,
                      color: previewTheme.textMuted,
                    }}
                    className="inline-flex h-[26px] items-center rounded-[7px] border px-[8px] font-mono text-[11px] font-medium tracking-[0.03em] tnum transition-colors duration-300"
                  >
                    {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                    {String(filteredItems.length).padStart(2, '0')}
                  </span>
                  {activeItem.credit && (
                    <span
                      style={{
                        backgroundColor: previewTheme.pillBg,
                        borderColor: previewTheme.pillBorder,
                        color: previewTheme.textPrimary,
                      }}
                      className="inline-flex h-[26px] items-center gap-[4px] rounded-[7px] border px-[9px] text-[11px] leading-none tracking-[-0.01em] transition-colors duration-300"
                    >
                      <span style={{ color: previewTheme.textMuted }}>saved</span>
                      <span aria-hidden="true" style={{ color: previewTheme.textMuted, opacity: 0.6 }}>
                        ·
                      </span>
                      <span className="font-medium">{activeItem.credit}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-[6px]">
                  <div
                    style={{
                      backgroundColor: previewTheme.pillBg,
                      borderColor: previewTheme.pillBorder,
                    }}
                    className="inline-flex h-[28px] items-center gap-[2px] rounded-[8px] border p-[2px] transition-colors duration-300"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setActiveItem(
                          filteredItems[
                            (lightboxIdx - 1 + filteredItems.length) % filteredItems.length
                          ]
                        )
                      }
                      aria-label="Previous item"
                      style={{ color: previewTheme.textPrimary }}
                      className="inline-flex h-[22px] w-[26px] cursor-pointer items-center justify-center rounded-[6px] font-mono text-[11.5px] opacity-80 transition-all duration-150 hover:opacity-100 active:translate-y-[0.5px]"
                    >
                      ←
                    </button>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: previewTheme.pillBorder }}
                      className="h-[12px] w-px"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveItem(filteredItems[(lightboxIdx + 1) % filteredItems.length])
                      }
                      aria-label="Next item"
                      style={{ color: previewTheme.textPrimary }}
                      className="inline-flex h-[22px] w-[26px] cursor-pointer items-center justify-center rounded-[6px] font-mono text-[11.5px] opacity-80 transition-all duration-150 hover:opacity-100 active:translate-y-[0.5px]"
                    >
                      →
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    aria-label="Close preview"
                    style={{
                      backgroundColor: previewTheme.pillBg,
                      borderColor: previewTheme.pillBorder,
                      color: previewTheme.textPrimary,
                    }}
                    className="inline-flex h-[28px] cursor-pointer items-center justify-center rounded-[8px] border px-[10px] font-mono text-[10.5px] font-medium tracking-[0.03em] opacity-85 transition-all duration-150 hover:border-[#E84133]/50 hover:text-[#E84133] hover:opacity-100 active:translate-y-[0.5px]"
                  >
                    ESC
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  )
}
