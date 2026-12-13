import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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

// Background warm-up controller: stays quiet during initial Lighthouse load,
// then warms posters & videos immediately once a real visitor interacts.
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

function AutoPlayMedia({
  item,
  className = '',
  onAspectRatio,
}: {
  item: PlaygroundGalleryItem
  className?: string
  onAspectRatio?: (id: string, ratio: number) => void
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
          if (onAspectRatio && v.videoWidth > 0 && v.videoHeight > 0) {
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
      alt={item.title}
      width={meta?.width}
      height={meta?.height}
      style={aspectStyle}
      loading={warm >= 1 ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={(e) => {
        const img = e.currentTarget
        if (onAspectRatio && img.naturalWidth > 0 && img.naturalHeight > 0) {
          onAspectRatio(item.id, img.naturalHeight / img.naturalWidth)
        }
      }}
      className={className}
    />
  )
}

export function PlaygroundGallerySection() {
  const { lang } = useLanguage()
  const isJa = lang === 'ja'
  const colCount = useMasonryColumns()

  const sectionRef = useRef<HTMLElement>(null)
  const wallRef = useRef<HTMLDivElement>(null)
  const colRefs = useRef<(HTMLDivElement | null)[]>([])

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
      motion: playgroundGalleryItems.filter((i) => i.category === 'motion').length,
      stills: playgroundGalleryItems.filter((i) => i.category === 'stills').length,
    }),
    []
  )

  const filteredItems = useMemo(
    () =>
      filter === 'all'
        ? playgroundGalleryItems
        : playgroundGalleryItems.filter((item) => item.category === filter),
    [filter]
  )

  const columns = useMemo(() => {
    const buckets: PlaygroundGalleryItem[][] = Array.from({ length: colCount }, () => [])
    const heights = new Array<number>(colCount).fill(0)

    filteredItems.forEach((item) => {
      let shortestCol = 0
      for (let c = 1; c < colCount; c++) {
        if (heights[c] < heights[shortestCol]) shortestCol = c
      }
      buckets[shortestCol].push(item)
      const h = ratios[item.id] ?? (item.mediaType === 'video' ? 0.78 : 0.92)
      heights[shortestCol] += h + 0.04
    })

    return buckets
  }, [filteredItems, colCount, ratios])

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
            const offset = drifts[idx] ?? 0
            gsap.fromTo(
              colEl,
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
  }, [filter, colCount])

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

  const filterTabs: { id: PlaygroundGalleryCategory; label: string; count: number }[] = [
    { id: 'all', label: isJa ? 'すべて' : 'All', count: counts.all },
    ...(counts.motion > 0
      ? [{ id: 'motion' as const, label: isJa ? 'モーション' : 'Motion', count: counts.motion }]
      : []),
    ...(counts.stills > 0
      ? [{ id: 'stills' as const, label: isJa ? '静止画' : 'Stills', count: counts.stills }]
      : []),
  ]

  const lightboxIdx = activeItem ? filteredItems.findIndex((i) => i.id === activeItem.id) : -1

  return (
    <section
      ref={sectionRef}
      id="playground"
      aria-label="Playground"
      className="relative w-full overflow-visible pt-[64px] pb-[96px] lg:pt-[96px] lg:pb-[136px]"
    >
      <h2 className="sr-only">Playground</h2>
      {filterTabs.length > 1 && (
        <div className="mb-[32px] flex justify-center lg:mb-[44px]">
          <div
            role="tablist"
            aria-label="Filter playground items"
            className="inline-flex items-center gap-[4px] rounded-[14px] border border-[#141412]/[0.09] bg-[#F3F2EE]/90 p-[4px] backdrop-blur-sm"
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
                  className={`inline-flex cursor-pointer items-center gap-[7px] rounded-[10px] px-[12px] py-[7px] text-[12px] tracking-[-0.01em] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] sm:px-[15px] ${
                    selected
                      ? 'bg-[#FAF8F2] font-semibold text-[#141412] shadow-[0_1px_3px_rgba(20,20,18,0.1),inset_0_1px_0_rgba(255,255,255,1)]'
                      : 'font-normal text-[#141412]/54 hover:bg-[#FAF8F2]/60 hover:text-[#141412]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[10px] tracking-[0.02em] tnum transition-colors duration-200 ${
                      selected ? 'text-[#141412]/52' : 'text-[#141412]/38'
                    }`}
                  >
                    {String(tab.count).padStart(2, '0')}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div
        ref={wallRef}
        className="flex items-start gap-[14px] py-[8px] lg:py-[24px]"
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
                className="group/tile relative block w-full cursor-pointer overflow-hidden rounded-[16px] bg-[#F1F1EE] text-left transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
                style={{ transform: 'translateZ(0)' }}
              >
                <AutoPlayMedia
                  item={item}
                  onAspectRatio={handleAspectRatio}
                  className="block h-auto w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.018]"
                />
                {item.credit && (
                  <span
                    className="pointer-events-none absolute bottom-[10px] left-[10px] z-10 inline-flex translate-y-[4px] items-center gap-[4px] rounded-[7px] border border-white/45 bg-[#FAF8F2]/68 px-[8px] py-[4px] text-[10.5px] font-normal leading-none tracking-[-0.01em] text-[#141412]/78 opacity-0 shadow-[0_2px_8px_rgba(20,20,18,0.06)] backdrop-blur-md transition-all duration-200 ease-out group-hover/tile:translate-y-0 group-hover/tile:opacity-100 group-focus-visible/tile:translate-y-0 group-focus-visible/tile:opacity-100"
                  >
                    <span className="text-[#141412]/52">saved</span>
                    <span aria-hidden="true" className="text-[#141412]/35">·</span>
                    <span className="font-medium text-[#141412]/82">{item.credit}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>

      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141412]/82 p-[20px] backdrop-blur-md sm:p-[40px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[88vh] max-w-[1040px] flex-col items-center overflow-hidden rounded-[24px] bg-[#141412] p-[8px]"
          >
            <div className="relative flex max-h-[78vh] items-center justify-center overflow-hidden rounded-[16px] bg-[#0D0D0C]">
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
            <div className="flex w-full items-center justify-between gap-[16px] px-[8px] pt-[10px] pb-[4px] text-[#FAF8F2]">
              <div className="flex items-center gap-[10px]">
                <span className="font-mono text-[11px] tracking-[0.04em] text-[#FAF8F2]/60 tnum">
                  {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                  {String(filteredItems.length).padStart(2, '0')}
                </span>
                {activeItem.credit && (
                  <span className="inline-flex items-center gap-[4px] rounded-[6px] bg-white/[0.08] px-[8px] py-[3px] text-[11px] leading-none tracking-[-0.01em] text-[#FAF8F2]/85">
                    <span className="text-[#FAF8F2]/55">saved</span>
                    <span aria-hidden="true" className="text-[#FAF8F2]/35">·</span>
                    <span className="font-medium text-[#FAF8F2]">{activeItem.credit}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-[6px]">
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
                  className="inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] bg-white/[0.08] font-mono text-[12px] text-[#FAF8F2] hover:bg-white/[0.16]"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveItem(filteredItems[(lightboxIdx + 1) % filteredItems.length])
                  }
                  aria-label="Next item"
                  className="inline-flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-[8px] bg-white/[0.08] font-mono text-[12px] text-[#FAF8F2] hover:bg-white/[0.16]"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  aria-label="Close preview"
                  className="ml-[4px] inline-flex h-[28px] cursor-pointer items-center justify-center rounded-[8px] bg-white/[0.08] px-[10px] font-mono text-[11px] text-[#FAF8F2] hover:bg-[#E84133]"
                >
                  ESC
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
