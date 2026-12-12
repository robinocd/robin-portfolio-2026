import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  playgroundGalleryItems,
  type PlaygroundGalleryCategory,
  type PlaygroundGalleryItem,
} from '../data/playgroundGallery'
import { scrollState } from '../lib/scroll'
import { useLanguage } from '../context/LanguageContext'

gsap.registerPlugin(ScrollTrigger)

type PlaygroundViewMode = 'grid' | 'sheet' | 'index'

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

  useEffect(() => {
    if (item.mediaType !== 'video') return
    const videoEl = videoRef.current
    if (!videoEl || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void videoEl.play().catch(() => {})
        else videoEl.pause()
      },
      { rootMargin: '220px 0px', threshold: 0.02 }
    )

    observer.observe(videoEl)
    return () => observer.disconnect()
  }, [item.mediaType])

  if (item.mediaType === 'video') {
    return (
      <video
        ref={videoRef}
        src={item.src}
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={(e) => {
          const v = e.currentTarget
          if (onAspectRatio && v.videoWidth > 0 && v.videoHeight > 0) {
            onAspectRatio(item.id, v.videoHeight / v.videoWidth)
          }
        }}
        className={className}
      />
    )
  }

  return (
    <img
      src={item.src}
      alt={item.title}
      loading="lazy"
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
  const previewFloatRef = useRef<HTMLDivElement>(null)
  const quickXRef = useRef<((v: number) => gsap.core.Tween) | null>(null)
  const quickYRef = useRef<((v: number) => gsap.core.Tween) | null>(null)

  const [filter, setFilter] = useState<PlaygroundGalleryCategory>('all')
  const [viewMode, setViewMode] = useState<PlaygroundViewMode>('grid')
  const [activeItem, setActiveItem] = useState<PlaygroundGalleryItem | null>(null)
  const [hoveredIndexItem, setHoveredIndexItem] = useState<PlaygroundGalleryItem | null>(null)
  const [ratios, setRatios] = useState<Record<string, number>>({})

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

  // Counter-drift 3-column scroll parallax + paced tile reveals
  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const tiles = sectionEl.querySelectorAll<HTMLElement>('[data-pg-reveal]')
      tiles.forEach((tile) => {
        gsap.fromTo(
          tile,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: tile,
              start: 'top 92%',
              once: true,
            },
          }
        )
      })

      if (viewMode === 'grid' && wallRef.current) {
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
  }, [viewMode, filter, colCount])

  // Smooth GSAP quickTo follower for Index view live floating preview
  useEffect(() => {
    if (viewMode !== 'index' || !previewFloatRef.current) {
      quickXRef.current = null
      quickYRef.current = null
      return
    }
    const el = previewFloatRef.current
    quickXRef.current = gsap.quickTo(el, 'x', { duration: 0.36, ease: 'power3.out' })
    quickYRef.current = gsap.quickTo(el, 'y', { duration: 0.36, ease: 'power3.out' })
  }, [viewMode])

  const handleIndexPointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const previewW = 280
    const offsetX = e.clientX + previewW + 40 > window.innerWidth ? -(previewW + 24) : 28
    const targetX = e.clientX + offsetX
    const targetY = Math.min(Math.max(88, e.clientY - 110), window.innerHeight - 240)
    quickXRef.current?.(targetX)
    quickYRef.current?.(targetY)
  }, [])

  // Lock page scroll & enable keyboard nav while lightbox is open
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

  const filterTabs: { id: PlaygroundGalleryCategory; label: string }[] = [
    { id: 'all', label: isJa ? 'すべて' : 'all' },
    ...(counts.motion > 0 ? [{ id: 'motion' as const, label: isJa ? 'モーション' : 'motion' }] : []),
    ...(counts.stills > 0 ? [{ id: 'stills' as const, label: isJa ? '静止画' : 'stills' }] : []),
  ]

  const viewTabs: { id: PlaygroundViewMode; label: string }[] = [
    { id: 'grid', label: isJa ? 'グリッド' : 'grid' },
    { id: 'sheet', label: isJa ? 'シート' : 'sheet' },
    { id: 'index', label: isJa ? 'インデックス' : 'index' },
  ]

  const lightboxIdx = activeItem ? filteredItems.findIndex((i) => i.id === activeItem.id) : -1

  return (
    <section
      ref={sectionRef}
      id="playground"
      aria-label="Playground"
      className="relative w-full overflow-visible pt-[64px] pb-[96px] lg:pt-[96px] lg:pb-[136px]"
    >
      {/* Understated Editorial Header */}
      <div className="mb-[26px] lg:mb-[34px]">

        {/* Controls Bar: Left category filter · Right Awwwards view switcher */}
        <div className="mt-[22px] flex flex-wrap items-center justify-between gap-[12px]">
          {filterTabs.length > 1 ? (
            <div className="flex flex-wrap items-center gap-[4px]" role="tablist" aria-label="Filter playground items">
              {filterTabs.map((tab) => {
                const selected = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(tab.id)}
                    className={`cursor-pointer rounded-[8px] px-[10px] py-[4.5px] text-[12px] tracking-[-0.01em] transition-colors duration-150 ${
                      selected
                        ? 'bg-[#141412]/[0.065] font-medium text-[#141412]'
                        : 'font-normal text-[#141412]/46 hover:text-[#141412]/82'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          ) : (
            <div />
          )}

          <div
            className="inline-flex items-center gap-[4px]"
            role="tablist"
            aria-label="Playground view layout"
          >
            {viewTabs.map((tab) => {
              const selected = viewMode === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setHoveredIndexItem(null)
                    setViewMode(tab.id)
                  }}
                  className={`inline-flex cursor-pointer items-center gap-[5px] rounded-[8px] px-[9px] py-[4.5px] text-[12px] tracking-[-0.01em] transition-colors duration-150 ${
                    selected
                      ? 'bg-[#141412]/[0.065] font-medium text-[#141412]'
                      : 'font-normal text-[#141412]/42 hover:text-[#141412]/82'
                  }`}
                >
                  {selected && (
                    <span aria-hidden="true" className="h-[4px] w-[4px] rounded-full bg-[#E84133]" />
                  )}
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* VIEW 1: 3-Column Counter-Drift Parallax Masonry with Exhibition Focus Dimming */}
      {viewMode === 'grid' && (
        <div
          ref={wallRef}
          className="group/wall flex items-start gap-[14px] py-[8px] lg:py-[24px]"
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
                  className="group/tile relative block w-full cursor-pointer overflow-hidden rounded-[16px] bg-[#F1F1EE] text-left transition-[opacity,filter,transform] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] [@media(hover:hover)_and_(pointer:fine)]:group-hover/wall:opacity-[0.5] [@media(hover:hover)_and_(pointer:fine)]:group-hover/wall:saturate-[0.85] [@media(hover:hover)_and_(pointer:fine)]:hover:!opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:!saturate-100"
                  style={{ transform: 'translateZ(0)' }}
                >
                  <AutoPlayMedia
                    item={item}
                    onAspectRatio={handleAspectRatio}
                    className="block h-auto w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.018]"
                  />
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: High-Density Photographic Contact Sheet */}
      {viewMode === 'sheet' && (
        <div className="group/wall grid grid-cols-2 gap-x-[12px] gap-y-[18px] sm:grid-cols-3 lg:grid-cols-5">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              data-pg-reveal
              onClick={() => setActiveItem(item)}
              aria-label={`Inspect ${item.title}`}
              className="group/tile flex cursor-pointer flex-col gap-[7px] text-left transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] [@media(hover:hover)_and_(pointer:fine)]:group-hover/wall:opacity-[0.52] [@media(hover:hover)_and_(pointer:fine)]:hover:!opacity-100"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#F1F1EE]">
                <AutoPlayMedia
                  item={item}
                  className="block h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.03]"
                />
              </div>
              <div className="flex items-center justify-between px-[2px] font-mono text-[10px] tracking-[0.03em] text-[#141412]/48 tnum">
                <span>{item.index}</span>
                <span className="inline-flex items-center gap-[5px] uppercase">
                  <span
                    className={`h-[4px] w-[4px] rounded-full ${
                      item.mediaType === 'video' ? 'bg-[#E84133]' : 'bg-[#141412]/28'
                    }`}
                  />
                  {item.mediaType === 'video' ? 'mov' : 'img'}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* VIEW 3: Swiss Editorial Index with Cursor-Gliding Live Media Preview */}
      {viewMode === 'index' && (
        <div
          onPointerMove={handleIndexPointerMove}
          onPointerLeave={() => setHoveredIndexItem(null)}
          className="relative border-t border-[#141412]/[0.09]"
        >
          {filteredItems.map((item) => {
            const isHovered = hoveredIndexItem?.id === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                onPointerEnter={() => setHoveredIndexItem(item)}
                onFocus={() => setHoveredIndexItem(item)}
                className="group/row flex w-full cursor-pointer items-center justify-between gap-[16px] border-b border-[#141412]/[0.08] py-[14px] text-left transition-colors duration-200 hover:bg-[#141412]/[0.025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] sm:px-[8px]"
              >
                <div className="flex min-w-0 items-center gap-[16px] sm:gap-[24px]">
                  <span
                    className={`shrink-0 font-mono text-[11px] tracking-[0.04em] transition-colors duration-200 tnum ${
                      isHovered ? 'text-[#E84133]' : 'text-[#141412]/38'
                    }`}
                  >
                    {item.index}
                  </span>

                  {/* Inline thumbnail on touch / narrow viewports */}
                  <div className="h-[34px] w-[46px] shrink-0 overflow-hidden rounded-[6px] bg-[#F1F1EE] lg:hidden">
                    <AutoPlayMedia item={item} className="block h-full w-full object-cover" />
                  </div>

                  <span className="truncate text-[14.5px] font-medium tracking-[-0.015em] text-[#141412] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:translate-x-[4px]">
                    {item.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-[20px]">
                  <span className="inline-flex items-center gap-[6px] font-mono text-[10.5px] uppercase tracking-[0.05em] text-[#141412]/48">
                    <span
                      className={`h-[4.5px] w-[4.5px] rounded-full ${
                        item.mediaType === 'video' ? 'bg-[#E84133]' : 'bg-[#141412]/28'
                      }`}
                    />
                    {item.mediaType === 'video' ? 'Motion' : 'Still'}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-mono text-[12px] text-[#141412]/35 transition-all duration-200 group-hover/row:translate-x-[2px] group-hover/row:text-[#141412]"
                  >
                    ↗
                  </span>
                </div>
              </button>
            )
          })}

          {/* Floating Cursor-Tracking Live Media Window (Desktop only) */}
          <div
            ref={previewFloatRef}
            aria-hidden="true"
            className={`pointer-events-none fixed top-0 left-0 z-40 hidden w-[280px] overflow-hidden rounded-[16px] bg-[#141412] p-[5px] shadow-[0_28px_60px_-20px_rgba(20,20,18,0.42)] transition-opacity duration-200 lg:block ${
              hoveredIndexItem ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {hoveredIndexItem && (
              <div className="overflow-hidden rounded-[12px] bg-[#0D0D0C]">
                {hoveredIndexItem.mediaType === 'video' ? (
                  <video
                    key={hoveredIndexItem.id}
                    src={hoveredIndexItem.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="block max-h-[240px] w-full object-cover"
                  />
                ) : (
                  <img
                    src={hoveredIndexItem.src}
                    alt=""
                    className="block max-h-[240px] w-full object-cover"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Minimal Fullscreen Lightbox */}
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
              <span className="font-mono text-[11px] tracking-[0.04em] text-[#FAF8F2]/60 tnum">
                {String(lightboxIdx + 1).padStart(2, '0')} /{' '}
                {String(filteredItems.length).padStart(2, '0')}
              </span>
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
