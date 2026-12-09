import { useEffect, useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  BEHANCE_PROFILE_URL,
  works,
  type BrandLogoId,
  type EditorialArtworkPreset,
  type WorkItem,
} from '../data/works'
import {
  playClick,
  playPaperSlide,
  startDragWhoosh,
  stopDragWhoosh,
  updateDragWhoosh,
} from '../lib/sfx'
import {
  clampToLimits,
  computeMobileDragLimits,
  getDocumentClampDelta,
  getNextDragZIndex,
  type DragLimits,
} from '../utils/dragZIndex'
import {
  beginPendingRedPanelDock,
  commitPendingRedPanelDock,
  dockToRedPanel,
  getViewportClampDelta,
  isElementOverRedPanel,
  undockFromRedPanel,
} from '../utils/redPanelDock'
import { attachTouchCaptureGuard } from '../utils/touchDrag'

gsap.registerPlugin(Draggable, ScrollTrigger)

interface FolderDeskPose {
  x: number
  y: number
  rotation: number
}

/**
 * Curated art-directed "scattered desk" default resting offsets & micro-tilts
 * applied on desktop (>= 1024px) while keeping mobile/tablet neatly aligned.
 */
const SCATTERED_DESK_POSES: FolderDeskPose[] = [
  { x: -12, y: 8, rotation: -2.2 }, // 01 Calm Ledger
  { x: 14, y: -14, rotation: 1.8 }, // 02 TarunSoft
  { x: -6, y: 10, rotation: -1.6 }, // 03 Ryanair App Revamp
  { x: 10, y: 4, rotation: 2.0 }, // 04 Coming soon
  { x: -10, y: 12, rotation: -1.8 }, // 05 Coming soon
]

const FLAT_POSE: FolderDeskPose = { x: 0, y: 0, rotation: 0 }

function getRestingPose(idx: number): FolderDeskPose {
  if (typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches) {
    return SCATTERED_DESK_POSES[idx] ?? FLAT_POSE
  }
  return FLAT_POSE
}

const imageExistsCache = new Map<string, boolean>()

/**
 * Die-cut macOS / industrial folder front-flap contours.
 * - Left-tab for light frosted acrylic folders
 * - Right-tab for smoked obsidian dark glass folders
 */
const LEFT_TAB_CLIP_PATH =
  'M 0,0.112 C 0,0.05 0.03,0 0.068,0 L 0.41,0 C 0.478,0 0.498,0.135 0.566,0.135 L 0.932,0.135 C 0.97,0.135 1,0.185 1,0.247 L 1,0.888 C 1,0.95 0.97,1 0.932,1 L 0.068,1 C 0.03,1 0,0.95 0,0.888 Z'

const LEFT_TAB_RIM_PATH =
  'M 0.4,11.2 C 0.4,5.2 3.2,0.5 6.8,0.5 L 41,0.5 C 47.8,0.5 49.8,13.5 56.6,13.5 L 93.2,13.5 C 96.8,13.5 99.6,18.5 99.6,24.7 L 99.6,88.8 C 99.6,94.8 96.8,99.5 93.2,99.5 L 6.8,99.5 C 3.2,99.5 0.4,94.8 0.4,88.8 Z'

const RIGHT_TAB_CLIP_PATH =
  'M 0,0.247 C 0,0.185 0.03,0.135 0.068,0.135 L 0.37,0.135 C 0.438,0.135 0.458,0 0.526,0 L 0.932,0 C 0.97,0 1,0.05 1,0.112 L 1,0.888 C 1,0.95 0.97,1 0.932,1 L 0.068,1 C 0.03,1 0,0.95 0,0.888 Z'

const RIGHT_TAB_RIM_PATH =
  'M 0.4,24.7 C 0.4,18.5 3.2,13.5 6.8,13.5 L 37,13.5 C 43.8,13.5 45.8,0.5 52.6,0.5 L 93.2,0.5 C 96.8,0.5 99.6,5.2 99.6,11.2 L 99.6,88.8 C 99.6,94.8 96.8,99.5 93.2,99.5 L 6.8,99.5 C 3.2,99.5 0.4,94.8 0.4,88.8 Z'

/**
 * High-craft organic studio artwork fallback (monochrome + Signal Red #E84133 + deep slate).
 * Pure SVG radial/linear gradients with zero live SVG filters so 60fps stays locked while
 * producing rich, authentic color diffusion behind the frosted acrylic front pocket.
 */
function FolderEditorialArtwork({
  preset,
  uid,
}: {
  preset: EditorialArtworkPreset
  uid: string
}) {
  const palettes: Record<
    EditorialArtworkPreset,
    {
      base: string
      orbA: [string, string]
      orbB: [string, string]
      orbC: [string, string]
      ribbon: string
      aPos: [string, string, string]
      bPos: [string, string, string]
      cPos: [string, string, string]
    }
  > = {
    'crimson-slate': {
      base: '#17191E',
      orbA: ['#E84133', 'rgba(232, 65, 51, 0)'],
      orbB: ['#7A1912', 'rgba(122, 25, 18, 0)'],
      orbC: ['#434B59', 'rgba(67, 75, 89, 0)'],
      ribbon: 'rgba(250, 248, 242, 0.14)',
      aPos: ['74%', '26%', '62%'],
      bPos: ['28%', '62%', '68%'],
      cPos: ['22%', '18%', '56%'],
    },
    'vermilion-mist': {
      base: '#202226',
      orbA: ['#F05644', 'rgba(240, 86, 68, 0)'],
      orbB: ['#CFC8BC', 'rgba(207, 200, 188, 0)'],
      orbC: ['#9A2319', 'rgba(154, 35, 25, 0)'],
      ribbon: 'rgba(255, 255, 255, 0.16)',
      aPos: ['32%', '24%', '58%'],
      bPos: ['78%', '30%', '62%'],
      cPos: ['58%', '74%', '66%'],
    },
    'obsidian-ember': {
      base: '#111214',
      orbA: ['#EB4637', 'rgba(235, 70, 55, 0)'],
      orbB: ['#A61F15', 'rgba(166, 31, 21, 0)'],
      orbC: ['#3A404B', 'rgba(58, 64, 75, 0)'],
      ribbon: 'rgba(250, 248, 242, 0.12)',
      aPos: ['28%', '28%', '64%'],
      bPos: ['68%', '56%', '62%'],
      cPos: ['82%', '18%', '54%'],
    },
    'graphite-coral': {
      base: '#1C2026',
      orbA: ['#E84133', 'rgba(232, 65, 51, 0)'],
      orbB: ['#596272', 'rgba(89, 98, 114, 0)'],
      orbC: ['#D9CFC2', 'rgba(217, 207, 194, 0)'],
      ribbon: 'rgba(250, 248, 242, 0.15)',
      aPos: ['68%', '36%', '60%'],
      bPos: ['24%', '26%', '60%'],
      cPos: ['42%', '76%', '58%'],
    },
    'noir-carmine': {
      base: '#121316',
      orbA: ['#E84133', 'rgba(232, 65, 51, 0)'],
      orbB: ['#7E1811', 'rgba(126, 24, 17, 0)'],
      orbC: ['#545B68', 'rgba(84, 91, 104, 0)'],
      ribbon: 'rgba(250, 248, 242, 0.12)',
      aPos: ['36%', '22%', '62%'],
      bPos: ['20%', '64%', '66%'],
      cPos: ['78%', '46%', '58%'],
    },
    'oxide-alabaster': {
      base: '#1B1C1E',
      orbA: ['#E6493A', 'rgba(230, 73, 58, 0)'],
      orbB: ['#E2DBD0', 'rgba(226, 219, 208, 0)'],
      orbC: ['#3D434F', 'rgba(61, 67, 79, 0)'],
      ribbon: 'rgba(255, 255, 255, 0.16)',
      aPos: ['76%', '28%', '60%'],
      bPos: ['26%', '34%', '56%'],
      cPos: ['52%', '78%', '64%'],
    },
  }

  const p = palettes[preset]

  return (
    <svg
      viewBox="0 0 400 280"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none block h-full w-full"
    >
      <defs>
        <radialGradient id={`${uid}-a`} cx={p.aPos[0]} cy={p.aPos[1]} r={p.aPos[2]}>
          <stop offset="0%" stopColor={p.orbA[0]} stopOpacity="0.96" />
          <stop offset="55%" stopColor={p.orbA[0]} stopOpacity="0.42" />
          <stop offset="100%" stopColor={p.orbA[1]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-b`} cx={p.bPos[0]} cy={p.bPos[1]} r={p.bPos[2]}>
          <stop offset="0%" stopColor={p.orbB[0]} stopOpacity="0.9" />
          <stop offset="58%" stopColor={p.orbB[0]} stopOpacity="0.34" />
          <stop offset="100%" stopColor={p.orbB[1]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-c`} cx={p.cPos[0]} cy={p.cPos[1]} r={p.cPos[2]}>
          <stop offset="0%" stopColor={p.orbC[0]} stopOpacity="0.88" />
          <stop offset="60%" stopColor={p.orbC[0]} stopOpacity="0.32" />
          <stop offset="100%" stopColor={p.orbC[1]} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.28)" />
        </linearGradient>
      </defs>

      <rect width="400" height="280" fill={p.base} />
      <rect width="400" height="280" fill={`url(#${uid}-c)`} />
      <rect width="400" height="280" fill={`url(#${uid}-b)`} />
      <rect width="400" height="280" fill={`url(#${uid}-a)`} />

      <path
        d="M -20 170 C 80 72, 220 218, 420 92"
        fill="none"
        stroke={p.ribbon}
        strokeWidth="36"
        strokeLinecap="round"
        opacity="0.42"
      />
      <path
        d="M -10 112 C 130 22, 260 154, 415 58"
        fill="none"
        stroke={p.ribbon}
        strokeWidth="1.2"
        opacity="0.7"
      />
      <rect width="400" height="280" fill={`url(#${uid}-sheen)`} />
    </svg>
  )
}

/**
 * Renders real /works/*.jpg project cover full-bleed (object-cover object-top) if present;
 * falls back seamlessly to rich studio artwork if missing or on load error.
 */
function FolderCoverMedia({ work, uid }: { work: WorkItem; uid: string }) {
  const cached = imageExistsCache.get(work.previewImage)
  const [hasRealImage, setHasRealImage] = useState<boolean>(cached ?? false)

  useEffect(() => {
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
  }, [work.previewImage])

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
        className="pointer-events-none block h-full w-full object-cover object-top select-none"
      />
    )
  }

  return <FolderEditorialArtwork preset={work.artworkPreset} uid={uid} />
}

/**
 * Optically centered 16x16 monochrome brand mark SVGs inside each folder squircle badge.
 * Wired via `work.brandLogo` in `src/data/works.ts` for easy client/project logo swaps.
 */
function FolderBrandLogo({ brand }: { brand: BrandLogoId }) {
  switch (brand) {
    case 'nike':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block">
          <path d="M21 8.719 7.836 14.303C6.74 14.768 5.818 15 5.075 15c-.836 0-1.445-.295-1.819-.884-.485-.76-.273-1.982.559-3.272.494-.754 1.122-1.446 1.734-2.108-.144.234-1.415 2.349-.025 3.345.275.2.666.298 1.147.298.386 0 .829-.063 1.316-.19L21 8.719Z" />
        </svg>
      )
    case 'tesla':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block">
          <path d="M12 5.362 9.549 8.211h-.001l-1.49-2.203C9.247 5.561 10.598 5.362 12 5.362Zm0-1.883c-3.165 0-6.298.589-9 1.662l.495 1.077C5.869 5.302 8.76 4.79 12 4.79c3.24 0 6.131.512 8.505 1.428L21 5.141c-2.702-1.073-5.835-1.662-9-1.662Zm0 2.507c-1.158 0-2.283.141-3.368.393l.916 1.503c.795-.13 1.61-.2 2.452-.2.842 0 1.657.07 2.452.2l.916-1.503A14.31 14.31 0 0 0 12 5.986Zm-8.57 1.33c.887 1.41 2.49 2.311 4.864 2.473.175-.847.742-1.268 1.675-1.351L12 20.521l2.031-12.083c.933.083 1.5.504 1.675 1.351 2.374-.162 3.977-1.063 4.864-2.473-1.915-.792-4.104-1.273-6.539-1.374L12 8.555l-2.031-2.613c-2.435.101-4.624.582-6.539 1.374Z" />
        </svg>
      )
    case 'webflow':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block">
          <path d="M21.5 6.5 16.9 18h-4.1l1.9-5.2h-.1C13.2 15.6 10.6 17.4 7.1 18v-3.7s2.3-.1 3.7-1.6H7.1V6.5h4.3v4.4l.1-.1 1.7-4.3h3.4v4.4h.1l1.8-4.4H21.5ZM2.5 6.5h4.1v11.5H2.5V6.5Z" />
        </svg>
      )
    case 'figma':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block">
          <path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" />
          <path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" />
          <path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" />
          <circle cx="15" cy="12" r="3" />
          <path d="M9 15h3v3a3 3 0 1 1-3-3Z" />
        </svg>
      )
    case 'netflix':
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block">
          <path d="M6.5 3h3.4l4.2 11.4V3h3.4v18h-3.3L9.9 9.5V21H6.5V3Z" />
        </svg>
      )
    case 'apple':
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="block">
          <path d="M16.37 12.66c-.02-2.06 1.68-3.05 1.76-3.1-0.96-1.4-2.46-1.59-2.99-1.61-1.27-.13-2.49.75-3.13.75-.65 0-1.64-.73-2.7-.71-1.39.02-2.67.81-3.39 2.06-1.45 2.51-.37 6.23 1.04 8.27.69 1 1.51 2.12 2.59 2.08 1.04-.04 1.43-.67 2.69-.67 1.25 0 1.61.67 2.71.65 1.12-.02 1.83-1.02 2.51-2.02.79-1.16 1.12-2.29 1.14-2.35-.03-.01-2.21-.85-2.23-3.35ZM14.32 6.53c.57-.7.96-1.66.85-2.63-.83.03-1.83.55-2.42 1.24-.53.61-.99 1.59-.87 2.53.92.07 1.87-.47 2.44-1.14Z" />
        </svg>
      )
  }
}

/**
 * Compact, jewel-like 3-Layer Frosted Glass / Smoked Obsidian Acrylic Folder.
 * Freely draggable on desktop via GSAP Draggable + smart click directly to Behance.
 */
function GlassFolderCard({
  work,
  cardRef,
  isDesktopDraggableRef,
  onHoverEnter,
  gridClassName = '',
}: {
  gridClassName?: string
  work: WorkItem
  cardRef: (el: HTMLDivElement | null) => void
  isDesktopDraggableRef: React.MutableRefObject<boolean>
  onHoverEnter: () => void
}) {
  const rawId = useId()
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const clipId = `folder-clip-${work.id}-${safeId}`
  const rimGradId = `folder-rim-${work.id}-${safeId}`
  const artId = `folder-art-${work.id}-${safeId}`

  const isDark = work.variant === 'dark'
  const isSoon = Boolean(work.comingSoon)
  const Wrapper = (isSoon ? 'div' : 'a') as React.ElementType
  const wrapperProps = isSoon
    ? {
        'aria-disabled': true,
        'aria-label': 'Coming soon — upcoming project slot, 2026. Drag to move.',
      }
    : {
        href: work.behanceUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        onClick: (e: React.MouseEvent) => {
          // On fine-pointer desktop where GSAP Draggable is active, pointer clicks (detail >= 1)
          // are routed exclusively through Draggable's onClick so drags never trigger navigation.
          // Keyboard Enter (detail === 0) and touch/coarse devices use native anchor navigation.
          if (isDesktopDraggableRef.current && e.detail !== 0) {
            e.preventDefault()
            return
          }
          playClick('detent')
        },
        'aria-label': `${work.title} — ${work.shortLabel}, ${work.year}. Drag to move or open on Behance.`,
      }
  const clipPathD = isDark ? RIGHT_TAB_CLIP_PATH : LEFT_TAB_CLIP_PATH
  const rimPathD = isDark ? RIGHT_TAB_RIM_PATH : LEFT_TAB_RIM_PATH

  return (
    /* Plain outer Draggable host (NO perspective, NO preserve-3d -> zero coordinate drift) */
    <div
      ref={cardRef}
      data-glass-folder
      className={`touch-draggable group relative w-full max-w-[240px] ${gridClassName} overflow-visible [@media(pointer:fine)]:cursor-grab [@media(pointer:fine)]:active:cursor-grabbing`}
      style={{ willChange: 'transform', touchAction: 'none' }}
    >
      <Wrapper
        {...wrapperProps}
        draggable={false}
        onPointerEnter={onHoverEnter}
        className="relative block aspect-[1.26/1] w-full overflow-visible [perspective:1000px] focus-visible:outline-signal"
      >
      {/* Hidden zero-size SVG holding unique objectBoundingBox die-cut clipPath */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={clipPathD} />
          </clipPath>
        </defs>
      </svg>

      {/* LAYER 1: Physical Folder Backplate with Raised Tab & Studio Shadow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Subtle molded back tab ear */}
        <div
          className={`absolute top-[1%] h-[18%] w-[38%] rounded-t-[13px] ${
            isDark ? 'right-[3%]' : 'left-[3%]'
          }`}
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(36, 36, 34, 0.96) 0%, rgba(22, 22, 20, 0.98) 100%)'
              : 'linear-gradient(180deg, rgba(238, 235, 227, 0.94) 0%, rgba(226, 223, 214, 0.9) 100%)',
            boxShadow: isDark
              ? 'inset 0 1px 0 rgba(255, 255, 255, 0.14)'
              : 'inset 0 1px 0 rgba(255, 255, 255, 0.82)',
          }}
        />

        {/* Main backplate body casting realistic studio shadow (deepens smoothly when grabbed) */}
        <div
          className={`absolute inset-x-0 top-[7%] bottom-0 rounded-[20px] transition-shadow duration-300 ${
            isDark
              ? 'shadow-[0_26px_46px_-16px_rgba(10,10,10,0.38)] group-data-[dragging=true]:shadow-[0_36px_64px_-12px_rgba(10,10,10,0.54)]'
              : 'shadow-[0_22px_40px_-18px_rgba(20,20,18,0.22)] group-data-[dragging=true]:shadow-[0_32px_56px_-14px_rgba(20,20,18,0.34)]'
          }`}
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(28, 28, 26, 0.96) 0%, rgba(14, 14, 13, 0.98) 100%)'
              : 'linear-gradient(180deg, rgba(236, 233, 225, 0.92) 0%, rgba(224, 220, 210, 0.88) 100%)',
            boxShadow: undefined,
          }}
        >
          {/* Inner crisp backplate top edge sheen */}
          <div
            className="absolute inset-0 rounded-[20px]"
            style={{
              boxShadow: isDark
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.10)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.78)',
            }}
          />
        </div>
      </div>

      {/* LAYER 2: Tucked Inner Project Cover Sheets (Generous Upward Hover Peek) */}
      <div className="pointer-events-none absolute inset-x-[6.5%] top-[6%] bottom-[6.5%] z-10 overflow-visible">
        {/* Rear Secondary Archival Sheet */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[4%] top-0 bottom-[10%] -translate-y-[3px] rounded-[12px] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[18px] group-hover:-rotate-[2deg]"
          style={{
            willChange: 'transform',
            background: isDark
              ? 'linear-gradient(180deg, #32312E 0%, #232220 100%)'
              : 'linear-gradient(180deg, #FAF8F3 0%, #EFECE3 100%)',
            boxShadow: isDark
              ? '0 4px 12px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
              : '0 4px 12px -4px rgba(20, 20, 18, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.92)',
          }}
        />

        {/* Primary Project Cover Sheet */}
        <div
          className="absolute inset-0 top-[4.5%] overflow-hidden rounded-[14px] transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[32px] group-hover:scale-[1.03]"
          style={{
            willChange: 'transform',
            boxShadow: isDark
              ? '0 10px 24px -10px rgba(0, 0, 0, 0.55)'
              : '0 10px 24px -10px rgba(20, 20, 18, 0.28)',
          }}
        >
          <FolderCoverMedia work={work} uid={artId} />
          {isSoon && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isDark ? 'rgba(20, 20, 18, 0.58)' : 'rgba(245, 243, 236, 0.62)',
              }}
            />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[14px]"
            style={{ boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.24)' }}
          />
        </div>
      </div>

      {/* LAYER 3: Die-Cut Translucent Frosted Front Pocket (Tips Forward -18deg in 3D on Hover) */}
      <div
        className="absolute inset-x-0 bottom-0 z-20 h-[76%] origin-bottom transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:[transform:rotateX(-18deg)_translateY(2px)]"
        style={{ willChange: 'transform' }}
      >
        {/* Clipped Frosted Acrylic Glass Body */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: `url(#${clipId})`,
            WebkitClipPath: `url(#${clipId})`,
            backdropFilter: isDark
              ? 'blur(24px) saturate(140%)'
              : 'blur(22px) saturate(145%)',
            WebkitBackdropFilter: isDark
              ? 'blur(24px) saturate(140%)'
              : 'blur(22px) saturate(145%)',
            background: isDark
              ? 'linear-gradient(165deg, rgba(28, 28, 26, 0.68) 0%, rgba(14, 14, 13, 0.84) 65%, rgba(10, 10, 10, 0.92) 100%)'
              : 'linear-gradient(165deg, rgba(255, 255, 255, 0.62) 0%, rgba(248, 246, 240, 0.48) 52%, rgba(255, 255, 255, 0.78) 100%)',
          }}
        >
          {/* Inner specular studio frost sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(110% 72% at 82% 0%, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0) 58%)'
                : 'radial-gradient(120% 70% at 22% 0%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0) 60%)',
            }}
          />
        </div>

        {/* Razor-Sharp Specular Molded Glass Rim Highlight Overlay */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id={rimGradId} x1="0" y1="0" x2="0" y2="1">
              {isDark ? (
                <>
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.28)" />
                  <stop offset="42%" stopColor="rgba(255, 255, 255, 0.13)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.06)" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="rgba(255, 255, 255, 0.88)" />
                  <stop offset="44%" stopColor="rgba(255, 255, 255, 0.44)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.18)" />
                </>
              )}
            </linearGradient>
          </defs>
          <path
            d={rimPathD}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Clean Minimal Front Flap Typography (NO index numbers) & Tactile Squircle Badge */}
        {isDark ? (
          <>
            {/* Smoked Dark Folder: Title + subtitle cleanly inside raised right tab shoulder */}
            <div className="pointer-events-none absolute top-[10px] right-[14px] max-w-[56%] text-right">
              <div
                className="truncate text-[14px] font-semibold leading-[1.15] tracking-[-0.02em]"
                style={{ color: isSoon ? 'rgba(250, 248, 242, 0.72)' : '#FAF8F2' }}
              >
                {work.title}
              </div>
              <div
                className="mt-[2px] truncate text-[10px] font-normal leading-[1.2] tracking-[-0.005em]"
                style={{ color: 'rgba(250, 248, 242, 0.54)' }}
              >
                {work.shortLabel} · {work.year}
              </div>
            </div>

            {/* Subtle Smoked-Glass Squircle Brand Mark Badge bottom-right */}
            {work.brandLogo && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[14px] bottom-[14px] flex size-[30px] items-center justify-center rounded-[10px] text-[#FAF8F2] transition-transform duration-200 ease-out group-hover:scale-[1.06]"
              style={{
                background: 'rgba(255, 255, 255, 0.12)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 6px 14px -6px rgba(0, 0, 0, 0.45)',
              }}
            >
              <FolderBrandLogo brand={work.brandLogo as BrandLogoId} />
            </span>
            )}
          </>
        ) : (
          <>
            {/* Light Frosted Folder: Clean title + subtitle bottom-left */}
            <div
              className={`pointer-events-none absolute bottom-[15px] left-[16px] ${
                work.brandLogo ? 'right-[54px]' : 'right-[16px]'
              }`}
            >
              <div
                className="truncate text-[15px] font-semibold leading-[1.16] tracking-[-0.02em]"
                style={{ color: isSoon ? 'rgba(20, 20, 18, 0.58)' : '#141412' }}
              >
                {work.title}
              </div>
              <div
                className="mt-[2px] truncate text-[10.5px] font-normal leading-[1.25] tracking-[-0.005em]"
                style={{ color: 'rgba(20, 20, 18, 0.52)' }}
              >
                {work.shortLabel} · {work.year}
              </div>
            </div>

            {/* Matte Obsidian Squircle Brand Mark Badge bottom-right */}
            {work.brandLogo && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[14px] bottom-[14px] flex size-[30px] items-center justify-center rounded-[10px] bg-[#141412] text-[#FAF8F2] transition-transform duration-200 ease-out group-hover:scale-[1.06]"
              style={{
                boxShadow:
                  'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 8px 16px -6px rgba(20, 20, 18, 0.42)',
              }}
            >
              <FolderBrandLogo brand={work.brandLogo} />
            </span>
            )}
          </>
        )}
      </div>
      </Wrapper>
    </div>
  )
}

/**
 * Tactile Frosted Glass / Translucent Acrylic Physical Folders (`id="work"`)
 * resting directly on warm cotton drafting paper — freely draggable anywhere across
 * the document with 1:1 cursor tracking, velocity-reactive whoosh SFX, and persistent Reset.
 */
export function WorksSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const draggablesRef = useRef<(Draggable | null)[]>([])
  const isDesktopDraggableRef = useRef(false)
  const lastSlideSfxRef = useRef(0)

  const [hasMoved, setHasMoved] = useState(false)
  const hasMovedRef = useRef(false)

  // Mount-only effect so setHasMoved(true) NEVER destroys or recreates active Draggables
  useEffect(() => {
    const sectionEl = sectionRef.current
    if (!sectionEl) return

    const canDrag = typeof window !== 'undefined'
    isDesktopDraggableRef.current = canDrag
    const cleanups: (() => void)[] = []

    const ctx = gsap.context(() => {
      // Apply curated "scattered desk" resting pose on desktop (>= 1024px) and reveal smoothly
      works.forEach((_, idx) => {
        const el = cardRefs.current[idx]
        if (!el) return
        const rest = getRestingPose(idx)
        el.style.zIndex = String(10 + idx)

        gsap.set(el, {
          x: rest.x,
          y: rest.y,
          rotation: rest.rotation,
          force3D: true,
        })

        gsap.fromTo(
          el,
          { y: rest.y + 20, opacity: 0 },
          {
            y: rest.y,
            opacity: 1,
            duration: 0.65,
            delay: idx * 0.06,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 84%',
              once: true,
            },
            onComplete: () => {
              draggablesRef.current[idx]?.update()
            },
          }
        )
      })

      if (!canDrag) return

      draggablesRef.current = works.map((work, idx) => {
        const el = cardRefs.current[idx]
        if (!el) return null

        let pressStartX = 0
        let pressStartY = 0
        let lastX = 0
        let lastY = 0
        let mobileLimits: DragLimits | null = null

        cleanups.push(attachTouchCaptureGuard(el))

        const [instance] = Draggable.create(el, {
          type: 'x,y',
          autoScroll: 0,
          minimumMovement: 5,
          dragClickables: true,
          zIndexBoost: false,
          onPressInit() {
            undockFromRedPanel(el)
          },
          onPress() {
            el.style.zIndex = String(getNextDragZIndex())
            el.dataset.dragging = 'true'
            pressStartX = this.x
            pressStartY = this.y
            lastX = this.x
            lastY = this.y
            mobileLimits = computeMobileDragLimits(el, sectionEl, this.x, this.y)
            startDragWhoosh()
            gsap.to(el, {
              scale: 1.03,
              duration: 0.18,
              ease: 'power2.out',
              force3D: true,
              overwrite: 'auto',
            })
          },
          onDrag() {
            const { x: nx, y: ny, clamped } = clampToLimits(this.x, this.y, mobileLimits)
            if (clamped) {
              gsap.set(el, { x: nx, y: ny, force3D: true })
            }
            const dx = nx - lastX
            const dy = ny - lastY
            lastX = nx
            lastY = ny
            updateDragWhoosh(Math.hypot(dx, dy))

            if (
              !hasMovedRef.current &&
              Math.hypot(nx - pressStartX, ny - pressStartY) > 4
            ) {
              hasMovedRef.current = true
              setHasMoved(true)
            }
          },
          onRelease() {
            delete el.dataset.dragging
            stopDragWhoosh(true)

            if (mobileLimits) {
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              const { x: finalX, y: finalY } = clampToLimits(curX, curY, mobileLimits)
              mobileLimits = null
              undockFromRedPanel(el)
              gsap.to(el, {
                x: finalX,
                y: finalY,
                scale: 1,
                duration: 0.25,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                },
              })
              return
            }

            const overRedPanel = isElementOverRedPanel(el)
            // Docked on fixed red panel -> gentle viewport clamp; main canvas -> full-document clamp
            const { dx, dy } = overRedPanel
              ? getViewportClampDelta(el)
              : getDocumentClampDelta(el)

            if (dx !== 0 || dy !== 0) {
              const dockToken = overRedPanel ? beginPendingRedPanelDock(el) : 0
              if (!overRedPanel) undockFromRedPanel(el)
              const curX = Number(gsap.getProperty(el, 'x')) || 0
              const curY = Number(gsap.getProperty(el, 'y')) || 0
              gsap.to(el, {
                x: curX + dx,
                y: curY + dy,
                scale: 1,
                duration: 0.25,
                ease: 'power2.out',
                force3D: true,
                overwrite: 'auto',
                onComplete: () => {
                  instance.update()
                  if (overRedPanel) {
                    commitPendingRedPanelDock(el, dockToken)
                  }
                },
              })
            } else {
              if (overRedPanel) {
                dockToRedPanel(el)
              } else {
                undockFromRedPanel(el)
              }
              gsap.to(el, {
                scale: 1,
                duration: 0.3,
                ease: 'power3.out',
                force3D: true,
                overwrite: 'auto',
              })
            }
          },
          onClick() {
            if (work.comingSoon || !work.behanceUrl) return
            playClick('detent')
            // window.open with `noopener` always returns null, so never use its result to fall back
            // to same-tab navigation. A transient noopener anchor opens a new tab and never touches
            // window.location.
            const link = document.createElement('a')
            link.href = work.behanceUrl
            link.target = '_blank'
            link.rel = 'noopener noreferrer'
            link.style.display = 'none'
            document.body.appendChild(link)
            link.click()
            link.remove()
          },
        })

        return instance
      })
    }, sectionRef)

    const onResize = () => {
      if (!hasMovedRef.current) {
        works.forEach((_, idx) => {
          const el = cardRefs.current[idx]
          if (!el) return
          const rest = getRestingPose(idx)
          gsap.set(el, { x: rest.x, y: rest.y, rotation: rest.rotation, force3D: true })
        })
      }
      draggablesRef.current.forEach((d) => d?.update())
    }
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      window.removeEventListener('resize', onResize)
      cleanups.forEach((fn) => fn())
      cardRefs.current.forEach((el) => undockFromRedPanel(el))
      stopDragWhoosh(false)
      draggablesRef.current.forEach((d) => d?.kill())
      draggablesRef.current = []
      isDesktopDraggableRef.current = false
      ctx.revert()
    }
  }, [])

  const handleFolderHover = () => {
    const now = performance.now()
    if (now - lastSlideSfxRef.current > 100) {
      lastSlideSfxRef.current = now
      playPaperSlide()
    }
  }

  const handleResetFolders = () => {
    playClick('detent')
    hasMovedRef.current = false
    setHasMoved(false)

    cardRefs.current.forEach((el, idx) => {
      if (!el) return
      undockFromRedPanel(el)
      const rest = getRestingPose(idx)
      el.style.zIndex = String(10 + idx)
      gsap.to(el, {
        x: rest.x,
        y: rest.y,
        rotation: rest.rotation,
        scale: 1,
        duration: 0.55,
        ease: 'power3.out',
        force3D: true,
        overwrite: 'auto',
        onComplete: () => {
          draggablesRef.current[idx]?.update()
        },
      })
    })
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-label="Selected work"
      className="relative w-full overflow-visible pt-[48px] pb-[80px] lg:pt-[80px] lg:pb-[128px]"
    >
      {/* Human-Crafted Editorial Header Matching Hero Typography (zero AI eyebrow) */}
      <div className="mb-[48px] flex flex-wrap items-baseline justify-between gap-[24px]">
        <h2 className="leading-[1.06] text-[#141412]">
          <span className="text-[32px] font-semibold tracking-[-0.03em] sm:text-[36px]">
            Selected
          </span>{' '}
          <span className="font-editorial text-[36px] font-normal tracking-[-0.01em] sm:text-[40px]">
            work
          </span>
          <sup
            className="ml-[6px] align-super text-[11px] font-normal tracking-[0.02em] tnum"
            style={{ color: 'rgba(20, 20, 18, 0.42)' }}
          >
            {String(works.filter((w) => !w.comingSoon).length).padStart(2, '0')}
          </sup>
        </h2>

        <div className="flex items-center gap-[20px]">
          <button
            type="button"
            onClick={handleResetFolders}
            aria-hidden={!hasMoved}
            tabIndex={hasMoved ? 0 : -1}
            className={`text-[12px] font-normal tracking-[-0.005em] text-[#141412]/52 transition-opacity duration-300 hover:text-signal ${
              hasMoved
                ? 'pointer-events-auto opacity-100'
                : 'pointer-events-none opacity-0'
            }`}
          >
            Reset
          </button>

          <a
            href={BEHANCE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClick('tick')}
            className="text-[13px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-200 hover:text-signal"
          >
            Behance ↗
          </a>
        </div>
      </div>

      {/* Compact, Jewel-Like Frosted Glass Folder Grid (centered on phones, flush-left sm+/desktop) */}
      <div className="grid grid-cols-1 justify-items-center gap-x-[24px] gap-y-[48px] overflow-visible sm:grid-cols-6 sm:gap-y-[56px] lg:gap-x-[48px]">
        {works.map((work, idx) => (
          <GlassFolderCard
            key={work.id}
            work={work}
            gridClassName={
              idx === 3
                ? 'sm:col-span-2 sm:col-start-2'
                : idx === 4
                  ? 'sm:col-span-2 sm:col-start-4'
                  : 'sm:col-span-2'
            }
            cardRef={(el) => {
              cardRefs.current[idx] = el
            }}
            isDesktopDraggableRef={isDesktopDraggableRef}
            onHoverEnter={handleFolderHover}
          />
        ))}
      </div>
    </section>
  )
}
