import { useCallback, useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  works,
  type EditorialArtworkPreset,
  type WorkItem,
} from '../data/works'
import { scrollState } from '../lib/scroll'
import { useLanguage } from '../context/LanguageContext'

gsap.registerPlugin(ScrollTrigger)

const imageExistsCache = new Map<string, boolean>()

const PRESERVED_ACRONYMS = new Set(['UI', 'UX', 'B2B', '3D', 'WIP', 'SaaS', 'API'])

function formatSpecTag(tag: string): string {
  if (/[^\x00-\x7F]/.test(tag)) return tag
  return tag
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase()
      if (PRESERVED_ACRONYMS.has(upper)) return upper
      return upper.charAt(0) + upper.slice(1).toLowerCase()
    })
    .join(' ')
}

/** 5-dot pixel-matrix chevron arrow matching tactile hardware controls */
function DotMatrixArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 11 11"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="2.2" y="1" width="2.1" height="2.1" rx="0.45" />
      <rect x="4.6" y="3.1" width="2.1" height="2.1" rx="0.45" />
      <rect x="7" y="4.5" width="2.1" height="2.1" rx="0.45" />
      <rect x="4.6" y="5.9" width="2.1" height="2.1" rx="0.45" />
      <rect x="2.2" y="8" width="2.1" height="2.1" rx="0.45" />
    </svg>
  )
}

/** Studio artwork fallback when a project preview image is unavailable (e.g., Coming Soon) */
function WorkStudioArtwork({
  preset,
  uid,
  isSoon,
}: {
  preset: EditorialArtworkPreset
  uid: string
  isSoon?: boolean
}) {
  const palettes: Record<
    EditorialArtworkPreset,
    { base: string; orbA: string; orbB: string; orbC: string }
  > = {
    'crimson-slate': { base: '#151618', orbA: '#E84133', orbB: '#7A1912', orbC: '#343A45' },
    'vermilion-mist': { base: '#1B1C1F', orbA: '#E84133', orbB: '#9A2319', orbC: '#C8C1B4' },
    'obsidian-ember': { base: '#111214', orbA: '#E84133', orbB: '#8F1D14', orbC: '#2D323B' },
    'graphite-coral': { base: '#16171A', orbA: '#E84133', orbB: '#6E1912', orbC: '#393E47' },
    'noir-carmine': { base: '#121316', orbA: '#E84133', orbB: '#7E1811', orbC: '#444A54' },
    'oxide-alabaster': { base: '#1A1B1D', orbA: '#E84133', orbB: '#8E231A', orbC: '#D6CFC3' },
  }

  const p = palettes[preset]

  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg
        viewBox="0 0 640 420"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="block h-full w-full"
      >
        <defs>
          <radialGradient id={`${uid}-a`} cx="78%" cy="22%" r="65%">
            <stop offset="0%" stopColor={p.orbA} stopOpacity="0.88" />
            <stop offset="55%" stopColor={p.orbA} stopOpacity="0.28" />
            <stop offset="100%" stopColor={p.orbA} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-b`} cx="24%" cy="76%" r="62%">
            <stop offset="0%" stopColor={p.orbB} stopOpacity="0.85" />
            <stop offset="100%" stopColor={p.orbB} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-c`} cx="30%" cy="25%" r="55%">
            <stop offset="0%" stopColor={p.orbC} stopOpacity="0.55" />
            <stop offset="100%" stopColor={p.orbC} stopOpacity="0" />
          </radialGradient>
          <pattern id={`${uid}-grid`} width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="rgba(250, 248, 242, 0.06)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="640" height="420" fill={p.base} />
        <rect width="640" height="420" fill={`url(#${uid}-c)`} />
        <rect width="640" height="420" fill={`url(#${uid}-b)`} />
        <rect width="640" height="420" fill={`url(#${uid}-a)`} />
        <rect width="640" height="420" fill={`url(#${uid}-grid)`} />
      </svg>

      {isSoon && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-[20px]">
          <div className="flex flex-col items-center gap-[8px] rounded-[14px] border border-white/[0.12] bg-[#141412]/55 px-[18px] py-[14px] text-center backdrop-blur-md lg:gap-[10px] lg:px-[22px] lg:py-[16px]">
            <span className="inline-flex items-center gap-[8px] font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF8F2]/80 lg:text-[10.5px]">
              <span className="h-[6px] w-[6px] rounded-full bg-[#E84133]" />
              In Production
            </span>
            <span className="text-[12px] font-medium tracking-[-0.01em] text-[#FAF8F2]/58 lg:text-[13px]">
              Preview arriving soon
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

/** Borderless full-bleed sharp preview image with automatic studio fallback */
function WorkPreviewMedia({ work, uid }: { work: WorkItem; uid: string }) {
  const cached = imageExistsCache.get(work.previewImage)
  const [hasRealImage, setHasRealImage] = useState<boolean>(cached ?? !work.comingSoon)

  useEffect(() => {
    if (work.comingSoon) {
      setHasRealImage(false)
      return
    }
    const known = imageExistsCache.get(work.previewImage)
    if (known !== undefined) {
      setHasRealImage(known)
      return
    }
    let alive = true
    fetch(work.previewImage, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || ''
        const ok = res.ok && ct.startsWith('image/')
        imageExistsCache.set(work.previewImage, ok)
        if (alive) setHasRealImage(ok)
      })
      .catch(() => {
        imageExistsCache.set(work.previewImage, false)
        if (alive) setHasRealImage(false)
      })
    return () => {
      alive = false
    }
  }, [work.previewImage, work.comingSoon])

  if (hasRealImage) {
    return (
      <img
        src={work.previewImage}
        alt={work.title}
        loading="lazy"
        draggable={false}
        onError={() => {
          imageExistsCache.set(work.previewImage, false)
          setHasRealImage(false)
        }}
        className="block h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover/media:scale-[1.035]"
      />
    )
  }

  return <WorkStudioArtwork preset={work.artworkPreset} uid={uid} isSoon={work.comingSoon} />
}

/**
 * Full-Stage Architectural Bento Work Card:
 * - Desktop (`lg+`): Spans full inner content width with 3D perspective arc & 3-tier assembly.
 * - Mobile/Tablet (`< lg`): Compact, viewport-fitted swipe card with right-edge peek & clean snap.
 * - Outer card is a non-clickable <article>; ONLY the visual stage & CTA bar open links.
 */
function ModularWorkCard({
  work,
  isActive,
  cardRef,
}: {
  work: WorkItem
  isActive: boolean
  cardRef: (el: HTMLElement | null) => void
}) {
  const { lang, t } = useLanguage()
  const rawId = useId()
  const artUid = `work-art-${work.id}-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const isJa = lang === 'ja'
  const isSoon = Boolean(work.comingSoon)
  const localizedWork = t.work.items[work.id]

  const rawTags = (isJa && work.ja?.tags) || work.tags
  const formattedTags = rawTags.map(formatSpecTag)
  const displayEyebrow = isSoon
    ? isJa
      ? '制作中'
      : work.eyebrow
    : (localizedWork?.title ?? work.eyebrow).toUpperCase()
  const displayHeadline = (isJa && work.ja?.headline) || work.headline
  const displayDescription = (isJa && work.ja?.description) || work.description
  const displayMetricCaption = (isJa && work.ja?.metricCaption) || work.metricCaption
  const displayCta = isSoon
    ? isJa
      ? work.ja?.ctaLabel || '公開準備中'
      : work.ctaLabel
    : (isJa && work.ja?.ctaLabel) || work.ctaLabel

  const isExternalLive = work.behanceUrl?.includes('vercel.app')
  const badgeText = isExternalLive ? (isJa ? 'ライブ ↗' : 'Live ↗') : 'Behance ↗'

  return (
    <article
      ref={cardRef}
      data-work-card
      aria-label={`${work.title} — ${displayHeadline}`}
      className="relative grid shrink-0 snap-start grid-cols-1 gap-[6px] rounded-[22px] p-[6px] will-change-transform w-[calc(100vw-68px)] max-w-[380px] sm:w-[480px] sm:max-w-none md:w-[560px] lg:h-[clamp(500px,64vh,620px)] lg:w-[calc(100cqw-224px)] lg:grid-cols-[1.68fr_1fr] lg:gap-[8px] lg:rounded-[28px] lg:p-[8px]"
      style={{
        transformStyle: 'preserve-3d',
        background:
          'linear-gradient(180deg, rgba(20, 20, 18, 0.055) 0%, rgba(20, 20, 18, 0.032) 100%)',
        boxShadow: isActive
          ? 'inset 0 1px 0 rgba(255, 255, 255, 0.92), 0 36px 70px -40px rgba(20, 20, 18, 0.30)'
          : 'inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 18px 36px -30px rgba(20, 20, 18, 0.14)',
      }}
    >
      {/* LEFT / TOP STAGE: Borderless Visual Showcase (16:10 on mobile, full-height on desktop) */}
      {isSoon ? (
        <div className="relative aspect-[16/10] min-w-0 overflow-hidden rounded-[16px] bg-[#EAE6DC] lg:aspect-auto lg:h-full lg:rounded-[20px]">
          <div
            data-work-media
            className="absolute inset-0 will-change-transform lg:inset-y-0 lg:-inset-x-[4%]"
          >
            <WorkPreviewMedia work={work} uid={artUid} />
          </div>
        </div>
      ) : (
        <a
          href={work.behanceUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${work.title} (${badgeText})`}
          className="group/media relative block aspect-[16/10] min-w-0 cursor-pointer overflow-hidden rounded-[16px] bg-[#EAE6DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] lg:aspect-auto lg:h-full lg:rounded-[20px]"
        >
          <div
            data-work-media
            className="absolute inset-0 will-change-transform lg:inset-y-0 lg:-inset-x-[4%]"
          >
            <WorkPreviewMedia work={work} uid={artUid} />
          </div>

          {/* Gentle hover scrim + floating destination pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#141412]/0 transition-colors duration-300 group-hover/media:bg-[#141412]/[0.05]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[12px] left-[12px] translate-y-[4px] rounded-full bg-[#141412]/82 px-[10px] py-[4.5px] font-mono text-[10px] font-medium tracking-[0.02em] text-[#FAF8F2] opacity-0 backdrop-blur-md transition-all duration-250 group-hover/media:translate-y-0 group-hover/media:opacity-100 lg:top-[16px] lg:left-[16px] lg:px-[12px] lg:py-[5.5px] lg:text-[10.5px]"
          >
            {badgeText}
          </div>
        </a>
      )}

      {/* RIGHT / BOTTOM COLUMN: 3-Tier Staggered Architectural Modules */}
      <div className="flex min-w-0 flex-col gap-[6px] lg:gap-[8px]">
        {/* MODULE 0: Swiss Editorial Spec Sheet */}
        <div
          data-work-mod="0"
          className="flex flex-1 flex-col justify-between rounded-[16px] border border-[#141412]/[0.075] bg-[#FFFFFF] p-[16px] will-change-transform lg:rounded-[20px] lg:p-[24px] xl:p-[32px]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <div>
            {/* Project Eyebrow & Year Header */}
            <div className="flex items-center justify-between gap-[12px] border-b border-[#141412]/[0.075] pb-[10px] lg:pb-[15px]">
              <div className="flex items-center gap-[8px] lg:gap-[9px]">
                <span
                  aria-hidden="true"
                  className={`h-[5.5px] w-[5.5px] shrink-0 rounded-[1.5px] transition-colors duration-300 lg:h-[6px] lg:w-[6px] ${
                    isSoon
                      ? 'bg-[#141412]/25'
                      : isActive
                        ? 'bg-[#E84133]'
                        : 'bg-[#141412]/35'
                  }`}
                />
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-[#141412]/82 lg:text-[11px]">
                  {displayEyebrow}
                </span>
              </div>

              {work.year && (
                <span className="shrink-0 font-mono text-[10px] tracking-[0.04em] text-[#141412]/40 tnum lg:text-[11px]">
                  {work.year}
                </span>
              )}
            </div>

            {/* Editorial Copy Block */}
            <div data-work-copy className="will-change-transform">
              <h3 className="mt-[12px] text-[17.5px] font-semibold leading-[1.22] tracking-[-0.026em] text-[#141412] lg:mt-[22px] lg:text-[22px] lg:leading-[1.18] lg:tracking-[-0.03em] xl:text-[26px]">
                {displayHeadline}
              </h3>

              <p className="mt-[8px] line-clamp-3 text-[12.5px] leading-[1.55] tracking-[-0.005em] text-[#141412]/62 lg:mt-[14px] lg:line-clamp-none lg:text-[13.5px] lg:leading-[1.64] xl:text-[14px]">
                {displayDescription}
              </p>
            </div>
          </div>

          {/* Native Swiss Spec Ledger */}
          <div className="mt-[14px] grid grid-cols-[1fr_auto] items-end gap-[12px] border-t border-[#141412]/[0.075] pt-[12px] lg:mt-[22px] lg:gap-[16px] lg:pt-[16px]">
            <div className="min-w-0">
              <div className="font-mono text-[8.5px] uppercase tracking-[0.11em] text-[#141412]/38 lg:text-[9px]">
                {isJa ? '領域' : 'Scope'}
              </div>
              <div className="mt-[4px] flex flex-wrap items-center gap-x-[6px] gap-y-[2px] text-[11px] font-medium tracking-[-0.01em] text-[#141412]/76 lg:mt-[5px] lg:gap-x-[7px] lg:text-[12px]">
                {formattedTags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-[6px] lg:gap-[7px]">
                    {i > 0 && (
                      <span aria-hidden="true" className="text-[#E84133]/75">
                        ·
                      </span>
                    )}
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-[8.5px] uppercase tracking-[0.11em] text-[#141412]/38 lg:text-[9px]">
                {isJa ? '担当' : 'Role'}
              </div>
              <div className="mt-[4px] whitespace-nowrap text-[11px] font-medium tracking-[-0.01em] text-[#141412]/76 lg:mt-[5px] lg:text-[12px]">
                {isJa ? 'UI / 設計' : 'UI Design'}
              </div>
            </div>
          </div>
        </div>

        {/* MODULE 1: Architectural Metric Readout with Vertical Hairline */}
        <div
          data-work-mod="1"
          className="flex items-center gap-[14px] rounded-[16px] border border-[#141412]/[0.075] bg-[#FFFFFF] px-[16px] py-[12px] will-change-transform lg:gap-[18px] lg:rounded-[20px] lg:px-[24px] lg:py-[18px] xl:gap-[22px] xl:px-[32px] xl:py-[20px]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <span
            className={`shrink-0 text-[26px] font-light leading-none tracking-[-0.045em] transition-colors duration-300 tnum lg:text-[34px] xl:text-[40px] ${
              isSoon
                ? 'text-[#141412]/40'
                : isActive
                  ? 'text-[#141412]'
                  : 'text-[#141412]/72'
            }`}
          >
            {work.metricValue}
          </span>

          <span
            aria-hidden="true"
            className="h-[24px] w-[1px] shrink-0 bg-[#141412]/[0.10] lg:h-[32px]"
          />

          <p className="text-[11.5px] leading-[1.42] tracking-[-0.01em] text-[#141412]/66 lg:text-[12px] lg:leading-[1.48] xl:text-[12.5px]">
            {displayMetricCaption}
          </p>
        </div>

        {/* MODULE 2: Dedicated Tactile Directional-Fill CTA Key */}
        {isSoon ? (
          <div
            data-work-mod="2"
            aria-disabled="true"
            className="flex items-center justify-between rounded-[16px] border border-[#141412]/[0.06] bg-[#F2F1EC] px-[16px] py-[12px] text-[13px] font-medium tracking-[-0.01em] text-[#141412]/40 will-change-transform lg:rounded-[20px] lg:px-[24px] lg:py-[16px] lg:text-[13.5px] xl:px-[32px] xl:py-[18px]"
          >
            <span className="whitespace-nowrap">{displayCta}</span>
            <span className="inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] bg-[#141412]/[0.04] lg:h-[30px] lg:w-[30px] lg:rounded-[9px]">
              <DotMatrixArrow className="opacity-40" />
            </span>
          </div>
        ) : (
          <a
            data-work-mod="2"
            href={work.behanceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/cta relative flex cursor-pointer items-center justify-between overflow-hidden rounded-[16px] border border-[#141412]/[0.09] bg-[#FFFFFF] px-[16px] py-[12px] text-[13px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-300 hover:border-[#141412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] will-change-transform lg:rounded-[20px] lg:px-[24px] lg:py-[16px] lg:text-[13.5px] xl:px-[32px] xl:py-[18px]"
          >
            {/* Directional Obsidian Fill Sweep on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#141412] transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0"
            />

            <span className="relative z-10 whitespace-nowrap transition-colors duration-300 group-hover/cta:text-[#FAF8F2]">
              {displayCta}
            </span>

            <span className="relative z-10 inline-flex h-[28px] w-[28px] items-center justify-center rounded-[8px] bg-[#F4F2EC] transition-colors duration-300 group-hover/cta:bg-white/[0.12] lg:h-[30px] lg:w-[30px] lg:rounded-[9px]">
              <DotMatrixArrow className="text-[#141412]/65 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-[2px] group-hover/cta:text-[#E84133]" />
            </span>
          </a>
        )}
      </div>
    </article>
  )
}

const VERNIER_TICKS = 41

/**
 * Selected Work Section (`id="work"`)
 * Desktop: Full-stage scroll-pinned horizontal exhibition with scrub-locked 3D depth arc,
 * camera-lens focus settle, 3-tier staggered module assembly, and interactive drafting vernier scale.
 * Mobile/Tablet: Viewport-fitted snap carousel with right-edge peek and exact card snapping.
 */
export function WorksSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinStageRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const needleRef = useRef<HTMLDivElement>(null)
  const vernierTrackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)
  const lastIndexRef = useRef(0)

  const [activeIndex, setActiveIndex] = useState(0)

  /**
   * Drives every card's 3D perspective arc, lens-settle parallax, and 3-tier right-column
   * module assembly from a single smooth scrubbed progress value (0..1).
   */
  const syncExhibitionChoreography = useCallback((smoothProgress: number) => {
    const totalSteps = Math.max(1, works.length - 1)
    const floatIdx = smoothProgress * totalSteps

    // Frame-locked vernier needle glide
    if (needleRef.current) {
      needleRef.current.style.left = `${smoothProgress * 100}%`
    }

    const nextIndex = Math.min(
      works.length - 1,
      Math.max(0, Math.round(floatIdx))
    )
    if (nextIndex !== lastIndexRef.current) {
      lastIndexRef.current = nextIndex
      setActiveIndex(nextIndex)
    }

    cardRefs.current.forEach((cardEl, idx) => {
      if (!cardEl) return

      const signedDist = idx - floatIdx
      const d = gsap.utils.clamp(-1.15, 1.15, signedDist)
      const absD = Math.abs(d)
      const focus = Math.max(0, 1 - absD)
      const easedFocus = focus * focus * (3 - 2 * focus)

      // 1. Sculpted 3D perspective depth arc
      gsap.set(cardEl, {
        scale: 0.905 + 0.095 * easedFocus,
        rotateY: -d * 6.5,
        y: (1 - easedFocus) * 28,
        opacity: 0.46 + 0.54 * easedFocus,
        force3D: true,
      })

      // 2. Camera lens focus settle + horizontal aperture parallax on media
      const mediaEl = cardEl.querySelector<HTMLElement>('[data-work-media]')
      if (mediaEl) {
        gsap.set(mediaEl, {
          xPercent: -d * 5.2,
          scale: 1 + absD * 0.09,
          force3D: true,
        })
      }

      // 3. 3-tier staggered horizontal module assembly (locks flush at center stage)
      const mod0 = cardEl.querySelector<HTMLElement>('[data-work-mod="0"]')
      const mod1 = cardEl.querySelector<HTMLElement>('[data-work-mod="1"]')
      const mod2 = cardEl.querySelector<HTMLElement>('[data-work-mod="2"]')

      if (mod0) gsap.set(mod0, { x: d * 24, force3D: true })
      if (mod1) gsap.set(mod1, { x: d * 48, force3D: true })
      if (mod2) gsap.set(mod2, { x: d * 72, force3D: true })

      // 4. Editorial copy micro-lift into crisp focus
      const copyEl = cardEl.querySelector<HTMLElement>('[data-work-copy]')
      if (copyEl) {
        gsap.set(copyEl, {
          y: (1 - easedFocus) * 14,
          opacity: 0.38 + 0.62 * easedFocus,
          force3D: true,
        })
      }
    })
  }, [])

  useEffect(() => {
    const sectionEl = sectionRef.current
    const pinStageEl = pinStageRef.current
    const viewportEl = viewportRef.current
    const trackEl = trackRef.current
    if (!sectionEl || !pinStageEl || !viewportEl || !trackEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      if (prefersReducedMotion) return

      syncExhibitionChoreography(0)

      const getDistance = () =>
        Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth)

      let horizontalTween: gsap.core.Tween | null = null

      horizontalTween = gsap.to(trackEl, {
        x: () => -getDistance(),
        ease: 'none',
        force3D: true,
        onUpdate: () => {
          if (horizontalTween) {
            syncExhibitionChoreography(horizontalTween.progress())
          }
        },
        scrollTrigger: {
          trigger: pinStageEl,
          start: 'top top',
          end: () => `+=${Math.max(1100, Math.round(getDistance() * 1.32))}`,
          pin: true,
          scrub: 1.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            scrollTriggerRef.current = self
            const progress = self.animation ? self.animation.progress() : self.progress
            syncExhibitionChoreography(progress)
          },
          onUpdate: (self) => {
            scrollTriggerRef.current = self
            const pinSpan = Math.max(0, self.end - self.start)
            document.documentElement.style.setProperty(
              '--work-pin-offset',
              `${Math.round(pinSpan * self.progress)}px`
            )
          },
        },
      })

      scrollTriggerRef.current = horizontalTween.scrollTrigger ?? null

      return () => {
        scrollTriggerRef.current = null
        document.documentElement.style.removeProperty('--work-pin-offset')
        gsap.set(trackEl, { clearProps: 'x' })
        cardRefs.current.forEach((el) => {
          if (!el) return
          gsap.set(el, { clearProps: 'scale,rotateY,y,opacity' })
          el.querySelectorAll<HTMLElement>(
            '[data-work-media],[data-work-mod],[data-work-copy]'
          ).forEach((child) => {
            gsap.set(child, { clearProps: 'x,xPercent,y,scale,opacity' })
          })
        })
      }
    })

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 350)

    return () => {
      window.clearTimeout(refreshTimer)
      mm.revert()
    }
  }, [syncExhibitionChoreography])

  // Sync vernier needle & exact snapped card index on mobile/tablet swipe
  const handleMobileRailScroll = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return
    const viewportEl = viewportRef.current
    if (!viewportEl) return

    const maxScroll = Math.max(1, viewportEl.scrollWidth - viewportEl.clientWidth)
    const ratio = Math.min(1, Math.max(0, viewportEl.scrollLeft / maxScroll))
    if (needleRef.current) {
      needleRef.current.style.left = `${ratio * 100}%`
    }

    const padLeft = window.innerWidth >= 768 ? 48 : 24
    let closestIdx = 0
    let closestDist = Infinity

    cardRefs.current.forEach((el, idx) => {
      if (!el) return
      const dist = Math.abs(el.offsetLeft - padLeft - viewportEl.scrollLeft)
      if (dist < closestDist) {
        closestDist = dist
        closestIdx = idx
      }
    })

    if (viewportEl.scrollLeft >= maxScroll - 6) {
      closestIdx = works.length - 1
    }

    if (closestIdx !== lastIndexRef.current) {
      lastIndexRef.current = closestIdx
      setActiveIndex(closestIdx)
    }
  }, [])

  const scrollToCardIndex = useCallback((targetIdx: number) => {
    const clamped = Math.min(works.length - 1, Math.max(0, targetIdx))
    const st = scrollTriggerRef.current

    if (typeof window !== 'undefined' && window.innerWidth >= 1024 && st) {
      const ratio = works.length > 1 ? clamped / (works.length - 1) : 0
      const targetY = st.start + (st.end - st.start) * ratio
      if (scrollState.lenis && typeof scrollState.lenis.scrollTo === 'function') {
        scrollState.lenis.scrollTo(targetY, { duration: 1.15 })
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' })
      }
      return
    }

    const viewportEl = viewportRef.current
    const cardEl = cardRefs.current[clamped]
    if (viewportEl && cardEl) {
      const padLeft = window.innerWidth >= 768 ? 48 : 24
      viewportEl.scrollTo({
        left: Math.max(0, cardEl.offsetLeft - padLeft),
        behavior: 'smooth',
      })
    }
  }, [])

  const handleVernierClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = vernierTrackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const clickRatio = (e.clientX - rect.left) / Math.max(1, rect.width)
      const nearestIdx = Math.round(clickRatio * (works.length - 1))
      scrollToCardIndex(nearestIdx)
    },
    [scrollToCardIndex]
  )

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Selected work"
      className="relative -mx-[24px] overflow-visible md:-mx-[48px] lg:-mx-[112px]"
    >
      <div
        ref={pinStageRef}
        className="relative flex w-full flex-col justify-center overflow-hidden pt-[48px] pb-[52px] lg:min-h-screen lg:pt-[72px] lg:pb-[32px]"
      >

        {/* Horizontal Exhibition Stage: Crisp snap-scroll on mobile/tablet, 3D pinned rail on desktop */}
        <div
          ref={viewportRef}
          onScroll={handleMobileRailScroll}
          className="relative w-full snap-x snap-mandatory scroll-px-[24px] overflow-x-auto overflow-y-visible overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:scroll-px-[48px] lg:snap-none lg:overflow-hidden lg:[container-type:inline-size] lg:[perspective:2000px]"
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-[14px] px-[24px] py-[8px] will-change-transform md:gap-[20px] md:px-[48px] lg:gap-[40px] lg:px-[112px] lg:py-[18px]"
          >
            {works.map((work, idx) => (
              <ModularWorkCard
                key={work.id}
                work={work}
                isActive={idx === activeIndex}
                cardRef={(el) => {
                  cardRefs.current[idx] = el
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom Precision Drafting Vernier Scale & Tactile Index Controls */}
        <div className="mt-[14px] flex items-center justify-between gap-[16px] px-[24px] md:px-[48px] lg:mt-[22px] lg:gap-[20px] lg:px-[112px]">
          <div
            ref={vernierTrackRef}
            onClick={handleVernierClick}
            role="slider"
            aria-label="Work gallery position"
            aria-valuemin={1}
            aria-valuemax={works.length}
            aria-valuenow={activeIndex + 1}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') scrollToCardIndex(activeIndex + 1)
              if (e.key === 'ArrowLeft') scrollToCardIndex(activeIndex - 1)
            }}
            className="group/vernier relative flex h-[28px] max-w-[280px] flex-1 cursor-pointer items-center select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84133]"
          >
            <div className="flex w-full items-center justify-between">
              {Array.from({ length: VERNIER_TICKS }).map((_, i) => {
                const isMajor = i % 10 === 0
                const isMid = i % 5 === 0 && !isMajor
                return (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`block w-[1px] rounded-full transition-colors duration-200 ${
                      isMajor
                        ? 'h-[12px] bg-[#141412]/36 group-hover/vernier:bg-[#141412]/55'
                        : isMid
                          ? 'h-[7px] bg-[#141412]/20'
                          : 'h-[4px] bg-[#141412]/12'
                    }`}
                  />
                )
              })}
            </div>

            <div
              ref={needleRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-[left]"
              style={{ left: '0%' }}
            >
              <div className="flex flex-col items-center">
                <span className="mb-[2px] h-[4px] w-[4px] rounded-full bg-[#E84133]" />
                <span className="h-[16px] w-[1.5px] rounded-full bg-[#E84133]" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-[8px]">
            <div
              className="hidden items-center gap-[4px] rounded-[10px] border border-[#141412]/[0.08] bg-[#FAF9F6]/85 p-[3px] sm:inline-flex"
              role="tablist"
              aria-label="Project index"
            >
              {works.map((work, idx) => {
                const selected = idx === activeIndex
                return (
                  <button
                    key={work.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Jump to ${work.title}`}
                    onClick={() => scrollToCardIndex(idx)}
                    className={`cursor-pointer rounded-[7px] px-[8px] py-[4px] font-mono text-[10.5px] font-medium transition-all duration-150 tnum ${
                      selected
                        ? 'bg-[#141412] text-[#FAF8F2]'
                        : 'text-[#141412]/48 hover:bg-[#141412]/[0.06] hover:text-[#141412]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                )
              })}
            </div>

            <div className="inline-flex items-center gap-[4px]">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => scrollToCardIndex(activeIndex - 1)}
                aria-label="Previous project"
                className="inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[9px] border border-[#141412]/[0.11] bg-[#FFFFFF] font-mono text-[12px] text-[#141412] transition-all duration-150 hover:border-[#141412]/30 hover:bg-[#141412] hover:text-[#FAF8F2] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#141412]/[0.11] disabled:hover:bg-[#FFFFFF] disabled:hover:text-[#141412]"
              >
                ←
              </button>
              <button
                type="button"
                disabled={activeIndex === works.length - 1}
                onClick={() => scrollToCardIndex(activeIndex + 1)}
                aria-label="Next project"
                className="inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[9px] border border-[#141412]/[0.11] bg-[#FFFFFF] font-mono text-[12px] text-[#141412] transition-all duration-150 hover:border-[#141412]/30 hover:bg-[#141412] hover:text-[#FAF8F2] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#141412]/[0.11] disabled:hover:bg-[#FFFFFF] disabled:hover:text-[#141412]"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
