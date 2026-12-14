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

/** Crisp monochrome brand mark + wordmark for each featured project */
function WorkProjectLogo({
  id,
  fallbackLabel,
  compact = false,
}: {
  id: string
  fallbackLabel: string
  compact?: boolean
}) {
  const hClass = compact ? 'h-[16px]' : 'h-[19px]'

  switch (id) {
    case 'calm-ledger':
      return (
        <span
          className="inline-flex items-center gap-[8px] text-[#141412]"
          aria-label="Calm Ledger"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`${hClass} w-auto shrink-0`}
          >
            <path
              d="M4 9.2C4 6.33 6.33 4 9.2 4H14.8C17.67 4 20 6.33 20 9.2V13.4C20 14.95 19.38 16.44 18.28 17.54L16.54 19.28C15.44 20.38 13.95 21 12.4 21H9.2C6.33 21 4 18.67 4 15.8V9.2Z"
              fill="currentColor"
            />
            <path
              d="M9.6 8.6H11.5V10.6H13.5V12.5H11.5V14.5H9.6V12.5H7.6V10.6H9.6V8.6Z"
              fill="#FFFFFF"
            />
            <path
              d="M14.1 10.6H16.6V13.1L15.4 14.3V12.3H14.1V10.6Z"
              fill="#FFFFFF"
            />
          </svg>
          <span
            className={`${
              compact ? 'text-[12.5px]' : 'text-[14px]'
            } font-semibold tracking-[-0.025em] text-[#141412]`}
          >
            Calm Ledger
          </span>
        </span>
      )

    case 'tarunsoft':
      return (
        <span
          className="inline-flex items-center text-[#141412]"
          aria-label="TarunSoft"
        >
          <img
            src="/works/logos/tarunsoft.png"
            alt="TarunSoft"
            className={`${compact ? 'h-[16px]' : 'h-[20px]'} w-auto object-contain brightness-0`}
            draggable={false}
          />
        </span>
      )

    case 'ryanair-app-revamp':
      return (
        <span
          className="inline-flex items-center gap-[7.5px] text-[#141412]"
          aria-label="Ryanair"
        >
          <svg
            viewBox="0 0 41 42"
            fill="none"
            aria-hidden="true"
            className={`${hClass} w-auto shrink-0`}
          >
            <path
              d="M27.5836 2.06038C30.2669 2.82703 32.9502 3.59368 35.6334 3.97701H37.5501C38.7 3.97701 39.4667 3.59368 40.6167 3.21035H41C41 3.59368 41 3.59368 40.6167 3.97701C39.0834 5.12698 37.5501 5.89364 36.0168 6.27696C35.6334 6.27696 34.8668 6.66029 34.4835 6.66029C32.5668 7.42694 30.2669 7.42694 28.3502 7.42694C24.517 7.04361 21.0671 5.89364 17.2338 5.89364C13.7839 5.51031 10.3339 7.04361 8.41729 9.72689C8.03397 11.2602 7.26732 12.7935 7.26732 14.3268C7.26732 15.8601 9.56727 16.2434 10.3339 17.3934L11.4839 19.6934C11.8672 21.2267 12.6339 22.76 13.7839 24.2933C14.5505 25.0599 15.3172 26.2099 16.4671 26.5932C18.0004 27.7432 19.1504 28.8932 19.9171 30.4265C20.6837 31.9598 21.4504 33.1098 21.8337 34.6431C22.217 35.4097 22.6004 36.1764 22.6004 37.3264V37.7097C22.9837 38.4763 22.9837 39.243 23.367 39.6263V40.0096C23.367 40.393 23.7503 41.1596 23.367 41.1596C22.6004 40.393 22.217 39.6263 21.8337 38.8597C21.4504 37.3264 20.3004 35.7931 19.1504 34.2598C18.3838 33.4931 17.6171 32.3431 16.8505 31.5765C13.7839 28.1265 9.18395 25.8266 5.73401 22.76C5.73401 22.76 5.73401 22.3766 5.35069 21.9933C4.96736 21.2267 4.58403 20.8433 4.20071 20.0767C3.43406 18.5434 2.28408 17.0101 1.51743 15.0935C1.51743 14.3268 1.1341 13.5602 1.1341 12.7935V12.4102C1.1341 11.6435 -0.782529 11.2602 0.367448 9.72689C1.1341 8.96024 3.43406 8.19359 4.20071 6.66029V5.89364C4.20071 5.89364 4.20071 5.51031 3.81738 5.51031C3.43406 5.51031 2.28408 6.27696 2.28408 5.12698V3.97701C2.6674 3.21035 2.6674 2.4437 2.6674 1.67705C2.6674 1.29372 3.05073 1.29372 3.43406 1.29372C3.81738 1.29372 4.58403 0.910399 4.96736 0.910399C6.11734 0.910399 7.65064 0.910399 8.41729 1.67705C8.80062 2.4437 8.41729 3.21035 8.41729 3.97701C8.41729 4.74366 7.65064 5.12698 8.03397 5.51031H8.80062C10.3339 4.36033 11.8672 2.82703 13.4005 1.29372C14.5505 0.143747 16.4671 -0.239579 18.0004 0.143747C21.4504 0.143747 24.1337 1.29372 27.5836 2.06038Z"
              fill="currentColor"
            />
            <path
              d="M18.7674 8.19359C19.1507 8.96024 18.7674 9.34357 18.3841 10.1102C16.4675 12.7935 15.7008 16.2434 14.5508 19.31H14.1675C13.7842 19.31 13.7842 18.9267 13.7842 18.5434C13.7842 15.0935 14.9342 12.0268 16.4675 8.96024C16.8508 8.57692 17.2341 7.81027 18.0008 8.19359C18.3841 7.81027 18.3841 8.19359 18.7674 8.19359ZM24.134 8.96024C24.5173 10.1102 23.7507 10.8769 23.3673 12.0269C21.4507 15.8601 19.1507 19.6934 18.0008 23.91C18.0008 23.91 18.0008 24.2933 17.6174 24.2933H17.2341C16.8508 22.76 17.2341 20.8433 17.6174 19.31C18.7674 15.8601 19.9174 12.4102 21.834 8.96024C22.2173 8.96024 22.2174 8.57692 22.2174 8.57692C22.984 8.57692 23.7507 8.57692 24.134 8.96024ZM29.5005 9.34357C29.8839 9.72689 29.8839 10.4935 29.5005 10.8769C27.2006 15.8601 23.7507 20.0767 22.2174 25.4433L21.0674 28.8932C21.0674 29.2765 20.684 29.2765 20.684 28.8932C20.3007 28.5099 20.684 27.7432 20.684 27.3599C21.0674 23.1433 22.2174 18.9267 24.134 15.4768C24.9006 13.5602 26.0506 12.0269 26.8173 10.1102C27.2006 9.72689 27.5839 8.96024 28.3506 8.96024C28.7339 8.96024 29.1172 8.96024 29.5005 9.34357ZM35.6338 9.72689C36.0171 10.4935 35.6338 10.8769 35.6338 11.6435C34.1005 15.4768 31.4172 18.9267 29.5005 22.76C27.5839 25.8266 26.4339 29.2765 25.284 32.3431C24.9006 33.4931 24.5173 34.2598 24.134 35.4097H23.7507C23.3673 35.0264 23.3673 34.6431 23.3673 34.2598C23.7507 30.0432 25.284 26.5932 26.8173 22.76C28.7339 18.5434 31.0338 14.7101 32.9505 10.4935C33.3338 10.1102 33.7171 9.34357 34.4838 8.96024C34.8671 8.96024 35.2504 8.96024 35.6338 9.72689Z"
              fill="currentColor"
            />
          </svg>
          <span
            className={`${
              compact ? 'text-[12px]' : 'text-[13.5px]'
            } font-bold tracking-[0.06em] uppercase text-[#141412]`}
          >
            RYANAIR
          </span>
        </span>
      )

    case 'dispensary':
      return (
        <span
          className="inline-flex items-center gap-[8px] text-[#141412]"
          aria-label="Dispensary 01"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className={`${hClass} w-auto shrink-0`}
          >
            <rect
              x="3.5"
              y="3.5"
              width="17"
              height="17"
              rx="4.5"
              fill="currentColor"
            />
            <path
              d="M10.75 7.5H13.25V10.75H16.5V13.25H13.25V16.5H10.75V13.25H7.5V10.75H10.75V7.5Z"
              fill="#FFFFFF"
            />
          </svg>
          <span
            className={`${
              compact ? 'text-[12px]' : 'text-[13.5px]'
            } font-semibold tracking-[0.04em] uppercase text-[#141412]`}
          >
            DISPENSARY
          </span>
          <span className="rounded-[4px] border border-[#141412]/16 px-[4.5px] py-[1px] font-mono text-[9.5px] font-medium text-[#141412]/70 tnum">
            01
          </span>
        </span>
      )

    default:
      return (
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-[#141412]/82">
          {fallbackLabel}
        </span>
      )
  }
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
  const [failed, setFailed] = useState(false)
  const hasImagePath = Boolean(work.previewImage && !work.comingSoon && !failed)

  useEffect(() => {
    setFailed(false)
    if (!work.previewImage || work.comingSoon) return
    const preload = new Image()
    preload.decoding = 'async'
    preload.src = work.previewImage
  }, [work.previewImage, work.comingSoon])

  if (hasImagePath) {
    return (
      <img
        src={work.previewImage}
        alt={work.title}
        loading="eager"
        decoding="async"
        draggable={false}
        onError={() => {
          imageExistsCache.set(work.previewImage, false)
          setFailed(true)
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

      {/* MOBILE/TABLET (< lg): Single Unified Compact Project Card */}
      <div className="flex flex-col justify-between rounded-[14px] border border-[#141412]/[0.08] bg-[#FFFFFF] p-[12px] lg:hidden">
        <div>
          <div className="flex items-center justify-between gap-[8px] pb-[10px]">
            <WorkProjectLogo id={work.id} fallbackLabel={displayEyebrow} compact />
            {work.year && (
              <span className="font-mono text-[10px] text-[#141412]/42 tnum">
                {work.year}
              </span>
            )}
          </div>

          <h3 className="text-[17px] font-semibold leading-[1.24] tracking-[-0.025em] text-[#141412]">
            {displayHeadline}
          </h3>

          <p className="mt-[6px] line-clamp-2 text-[12.5px] leading-[1.52] text-[#141412]/62">
            {displayDescription}
          </p>
        </div>

        <div className="mt-[12px] flex items-center justify-between border-t border-[#141412]/[0.075] pt-[10px]">
          <span className="truncate font-mono text-[10px] text-[#141412]/50">
            {formattedTags.slice(0, 2).join(' · ')}
          </span>
          <a
            href={work.behanceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-[6px] text-[12px] font-medium text-[#141412]"
          >
            <span>{displayCta}</span>
            <DotMatrixArrow className="text-[#141412]/70" />
          </a>
        </div>
      </div>

      {/* DESKTOP (lg+): RIGHT COLUMN 3-Tier Staggered Architectural Modules */}
      <div className="hidden min-w-0 flex-col lg:flex lg:gap-[8px]">
        {/* MODULE 0: Swiss Editorial Spec Sheet */}
        <div
          data-work-mod="0"
          className="flex flex-1 flex-col justify-between rounded-[20px] border border-[#141412]/[0.075] bg-[#FFFFFF] p-[24px] will-change-transform xl:p-[32px]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <div>
            {/* Project Brand Logo & Year Header */}
            <div className="flex items-center justify-between gap-[12px] border-b border-[#141412]/[0.075] pb-[15px]">
              <WorkProjectLogo id={work.id} fallbackLabel={displayEyebrow} />

              {work.year && (
                <span className="shrink-0 font-mono text-[11px] tracking-[0.04em] text-[#141412]/40 tnum">
                  {work.year}
                </span>
              )}
            </div>

            {/* Editorial Copy Block */}
            <div data-work-copy className="will-change-transform">
              <h3 className="mt-[22px] text-[22px] font-semibold leading-[1.18] tracking-[-0.03em] text-[#141412] xl:text-[26px]">
                {displayHeadline}
              </h3>

              <p className="mt-[14px] text-[13.5px] leading-[1.64] tracking-[-0.005em] text-[#141412]/62 xl:text-[14px]">
                {displayDescription}
              </p>
            </div>
          </div>

          {/* Native Swiss Spec Ledger */}
          <div className="mt-[22px] grid grid-cols-[1fr_auto] items-end gap-[16px] border-t border-[#141412]/[0.075] pt-[16px]">
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.11em] text-[#141412]/38">
                {isJa ? '領域' : 'Scope'}
              </div>
              <div className="mt-[5px] flex flex-wrap items-center gap-x-[7px] gap-y-[2px] text-[12px] font-medium tracking-[-0.01em] text-[#141412]/76">
                {formattedTags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-[7px]">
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
              <div className="font-mono text-[9px] uppercase tracking-[0.11em] text-[#141412]/38">
                {isJa ? '担当' : 'Role'}
              </div>
              <div className="mt-[5px] whitespace-nowrap text-[12px] font-medium tracking-[-0.01em] text-[#141412]/76">
                {isJa ? 'UI / 設計' : 'UI Design'}
              </div>
            </div>
          </div>
        </div>

        {/* MODULE 1: Architectural Metric Readout with Vertical Hairline */}
        <div
          data-work-mod="1"
          className="flex items-center gap-[18px] rounded-[20px] border border-[#141412]/[0.075] bg-[#FFFFFF] px-[24px] py-[18px] will-change-transform xl:gap-[22px] xl:px-[32px] xl:py-[20px]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.95)',
          }}
        >
          <span
            className={`shrink-0 text-[34px] font-light leading-none tracking-[-0.045em] transition-colors duration-300 tnum xl:text-[40px] ${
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
            className="h-[32px] w-[1px] shrink-0 bg-[#141412]/[0.10]"
          />

          <p className="text-[12px] leading-[1.48] tracking-[-0.01em] text-[#141412]/66 xl:text-[12.5px]">
            {displayMetricCaption}
          </p>
        </div>

        {/* MODULE 2: Dedicated Tactile Directional-Fill CTA Key */}
        {isSoon ? (
          <div
            data-work-mod="2"
            aria-disabled="true"
            className="flex items-center justify-between rounded-[20px] border border-[#141412]/[0.06] bg-[#F2F1EC] px-[24px] py-[16px] text-[13.5px] font-medium tracking-[-0.01em] text-[#141412]/40 will-change-transform xl:px-[32px] xl:py-[18px]"
          >
            <span className="whitespace-nowrap">{displayCta}</span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#141412]/[0.04]">
              <DotMatrixArrow className="opacity-40" />
            </span>
          </div>
        ) : (
          <a
            data-work-mod="2"
            href={work.behanceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/cta relative flex cursor-pointer items-center justify-between overflow-hidden rounded-[20px] border border-[#141412]/[0.09] bg-[#FFFFFF] px-[24px] py-[16px] text-[13.5px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-300 hover:border-[#141412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] will-change-transform xl:px-[32px] xl:py-[18px]"
          >
            {/* Directional Obsidian Fill Sweep on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-[#141412] transition-transform duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0"
            />

            <span className="relative z-10 whitespace-nowrap transition-colors duration-300 group-hover/cta:text-[#FAF8F2]">
              {displayCta}
            </span>

            <span className="relative z-10 inline-flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#F4F2EC] transition-colors duration-300 group-hover/cta:bg-white/[0.12]">
              <DotMatrixArrow className="text-[#141412]/65 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-[2px] group-hover/cta:text-[#E84133]" />
            </span>
          </a>
        )}
      </div>
    </article>
  )
}

const VERNIER_TICKS = 37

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
  const isProgrammaticScrollRef = useRef<boolean>(false)
  const programmaticScrollTimerRef = useRef<number | null>(null)
  const vernierTrackRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)
  const lastIndexRef = useRef(0)

  const [activeIndex, setActiveIndex] = useState(0)

  const setNeedleProgress = useCallback((progress: number) => {
    if (!needleRef.current) return
    const clamped = Math.min(1, Math.max(0, progress))
    needleRef.current.style.left = `calc(0.5px + (100% - 1px) * ${clamped.toFixed(5)})`
  }, [])

  /**
   * Drives every card's 3D perspective arc, lens-settle parallax, and editorial copy
   * from a single smooth scrubbed progress value (0..1).
   */
  const syncExhibitionChoreography = useCallback((smoothProgress: number) => {
    const clampedProgress = Math.min(1, Math.max(0, smoothProgress))
    const totalSteps = Math.max(1, works.length - 1)
    const floatIdx = clampedProgress * totalSteps

    // Frame-locked smooth glide dead-center across all 4 major ticks
    setNeedleProgress(clampedProgress)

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

      // 3. Editorial copy micro-lift into crisp focus
      const copyEl = cardEl.querySelector<HTMLElement>('[data-work-copy]')
      if (copyEl) {
        gsap.set(copyEl, {
          y: (1 - easedFocus) * 14,
          opacity: 0.38 + 0.62 * easedFocus,
          force3D: true,
        })
      }
    })
  }, [setNeedleProgress])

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

      const HOLD_TAIL = 0.14
      const tl = gsap.timeline({
        onUpdate: () => {
          const trackProgress = Math.min(1, Math.max(0, tl.time()))
          syncExhibitionChoreography(trackProgress)
        },
        scrollTrigger: {
          trigger: pinStageEl,
          start: 'top top',
          end: () => `+=${Math.max(1240, Math.round(getDistance() * 1.48))}`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 0,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            scrollTriggerRef.current = self
            const trackProgress = Math.min(1, Math.max(0, tl.time()))
            syncExhibitionChoreography(trackProgress)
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

      tl.to(trackEl, {
        x: () => -getDistance(),
        ease: 'none',
        duration: 1,
        force3D: true,
      })
      tl.to({}, { duration: HOLD_TAIL })

      scrollTriggerRef.current = tl.scrollTrigger ?? null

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

  const getCardScrollLeft = useCallback((idx: number, viewportEl: HTMLDivElement) => {
    const maxScroll = Math.max(0, viewportEl.scrollWidth - viewportEl.clientWidth)
    if (idx <= 0 || works.length <= 1) return 0
    if (idx >= works.length - 1) return maxScroll
    const cardEl = cardRefs.current[idx]
    if (!cardEl) return Math.round((idx / (works.length - 1)) * maxScroll)
    const padLeft = window.innerWidth >= 768 ? 48 : 24
    return Math.min(maxScroll, Math.max(0, cardEl.offsetLeft - padLeft))
  }, [])

  const getCardStopRatios = useCallback(
    (viewportEl: HTMLDivElement) => {
      const maxScroll = Math.max(1, viewportEl.scrollWidth - viewportEl.clientWidth)
      return works.map((_, idx) => {
        const left = getCardScrollLeft(idx, viewportEl)
        return Math.min(1, Math.max(0, left / maxScroll))
      })
    },
    [getCardScrollLeft]
  )

  const getVisualProgressFromScroll = useCallback(
    (scrollLeft: number, viewportEl: HTMLDivElement) => {
      if (works.length <= 1) return 0
      const stops = works.map((_, idx) => getCardScrollLeft(idx, viewportEl))
      if (scrollLeft <= stops[0]) return 0
      const last = stops.length - 1
      if (scrollLeft >= stops[last]) return 1
      for (let i = 0; i < last; i++) {
        const a = stops[i]
        const b = stops[i + 1]
        if (scrollLeft >= a && scrollLeft <= b) {
          const span = Math.max(1, b - a)
          const t = (scrollLeft - a) / span
          return (i + t) / last
        }
      }
      return 0
    },
    [getCardScrollLeft]
  )

  // Smooth piecewise-linear vernier needle sync on mobile/tablet swipe
  const handleMobileRailScroll = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return
    const viewportEl = viewportRef.current
    if (!viewportEl) return

    const curLeft = viewportEl.scrollLeft
    const visualProgress = getVisualProgressFromScroll(curLeft, viewportEl)
    setNeedleProgress(visualProgress)

    if (isProgrammaticScrollRef.current) return

    const closestIdx = Math.min(
      works.length - 1,
      Math.max(0, Math.round(visualProgress * (works.length - 1)))
    )
    if (closestIdx !== lastIndexRef.current) {
      lastIndexRef.current = closestIdx
      setActiveIndex(closestIdx)
    }
  }, [getVisualProgressFromScroll, setNeedleProgress])

  const scrollToCardIndex = useCallback(
    (targetIdx: number) => {
      const clamped = Math.min(works.length - 1, Math.max(0, targetIdx))
      const st = scrollTriggerRef.current

      if (typeof window !== 'undefined' && window.innerWidth >= 1024 && st) {
        const totalDuration = 1.14
        const cardRatio = works.length > 1 ? clamped / (works.length - 1) : 0
        const scrollRatio = cardRatio / totalDuration
        const targetY = st.start + (st.end - st.start) * scrollRatio
        if (scrollState.lenis && typeof scrollState.lenis.scrollTo === 'function') {
          scrollState.lenis.scrollTo(targetY, { duration: 0.95 })
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' })
        }
        return
      }

      const viewportEl = viewportRef.current
      if (viewportEl) {
        lastIndexRef.current = clamped
        setActiveIndex(clamped)

        const targetLeft = getCardScrollLeft(clamped, viewportEl)
        isProgrammaticScrollRef.current = true
        if (programmaticScrollTimerRef.current !== null) {
          window.clearTimeout(programmaticScrollTimerRef.current)
        }

        viewportEl.scrollTo({
          left: targetLeft,
          behavior: 'smooth',
        })

        programmaticScrollTimerRef.current = window.setTimeout(() => {
          viewportEl.scrollLeft = targetLeft
          isProgrammaticScrollRef.current = false
          setNeedleProgress(works.length > 1 ? clamped / (works.length - 1) : 0)
        }, 460)
      }
    },
    [getCardScrollLeft, setNeedleProgress]
  )

  const handleVernierClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = vernierTrackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const clickRatio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)))

      if (typeof window !== 'undefined' && window.innerWidth < 1024 && viewportRef.current) {
        const stops = getCardStopRatios(viewportRef.current)
        let nearestIdx = 0
        let bestDiff = Infinity
        stops.forEach((stopRatio, idx) => {
          const diff = Math.abs(clickRatio - stopRatio)
          if (diff < bestDiff) {
            bestDiff = diff
            nearestIdx = idx
          }
        })
        scrollToCardIndex(nearestIdx)
        return
      }

      const nearestIdx = Math.round(clickRatio * (works.length - 1))
      scrollToCardIndex(nearestIdx)
    },
    [getCardStopRatios, scrollToCardIndex]
  )

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Selected work"
      className="relative -mx-[24px] overflow-visible md:-mx-[48px] lg:-mx-[112px]"
    >
      <h2 className="sr-only">Selected Work</h2>
      <div
        ref={pinStageRef}
        className="relative flex w-full flex-col justify-center overflow-hidden pt-[20px] pb-[24px] lg:min-h-screen lg:pt-[72px] lg:pb-[32px]"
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
        <div className="mt-[8px] flex items-center justify-between gap-[12px] px-[24px] md:px-[48px] lg:mt-[22px] lg:gap-[20px] lg:px-[112px]">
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
              if (e.key === 'ArrowRight') {
                e.preventDefault()
                scrollToCardIndex(activeIndex + 1)
              }
              if (e.key === 'ArrowLeft') {
                e.preventDefault()
                scrollToCardIndex(activeIndex - 1)
              }
            }}
            className="group/vernier relative flex h-[28px] max-w-[280px] flex-1 cursor-pointer items-center select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84133]"
          >
            <div className="flex w-full items-center justify-between">
              {Array.from({ length: VERNIER_TICKS }).map((_, i) => {
                const isMajor = i % 12 === 0
                const isMid = i % 6 === 0 && !isMajor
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
              className="pointer-events-none absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 will-change-[left]"
              style={{ left: '0.5px' }}
            >
              <div className="flex flex-col items-center">
                <span className="mb-[2px] h-[4px] w-[4px] rounded-full bg-[#E84133]" />
                <span className="h-[16px] w-[2px] rounded-full bg-[#E84133]" />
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
