import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import type { Project } from '../data/projects'
import { playClick } from '../lib/sfx'

interface ShowcasePlateProps {
  project: Project
  onOpen: (project: Project) => void
}

function CornerCrosshair({ className }: { className: string }) {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 9 9"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute text-[#141412]/24 transition-colors duration-200 group-hover/plate:text-[#E84133]/55 ${className}`}
    >
      <path d="M4.5 0V9M0 4.5H9" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  )
}

/**
 * Mounted archival cardstock showcase plate (#EBE8DF) resting on the drafting paper grid.
 * ZERO hover borders: hovering lifts the paper plate physically, shifts title/index to #E84133,
 * and glides a magnetic #E84133 "Inspect ↗" cursor pill smoothly via gsap.quickTo.
 */
export function ShowcasePlate({ project, onOpen }: ShowcasePlateProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const quickXRef = useRef<gsap.QuickToFunc | null>(null)
  const quickYRef = useRef<gsap.QuickToFunc | null>(null)

  useEffect(() => {
    const pill = pillRef.current
    if (!pill) return
    const ctx = gsap.context(() => {
      gsap.set(pill, { xPercent: -50, yPercent: -50, scale: 0.86, opacity: 0, force3D: true })
      quickXRef.current = gsap.quickTo(pill, 'x', { duration: 0.24, ease: 'power3.out' })
      quickYRef.current = gsap.quickTo(pill, 'y', { duration: 0.24, ease: 'power3.out' })
    }, stageRef)
    return () => ctx.revert()
  }, [])

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const stage = stageRef.current
    const pill = pillRef.current
    if (!stage || !pill) return
    const rect = stage.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    gsap.set(pill, { x, y, force3D: true })
    gsap.to(pill, { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out', overwrite: 'auto' })
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    quickXRef.current?.(e.clientX - rect.left)
    quickYRef.current?.(e.clientY - rect.top)
  }

  const handlePointerLeave = () => {
    const pill = pillRef.current
    if (!pill) return
    gsap.to(pill, { opacity: 0, scale: 0.86, duration: 0.18, ease: 'power2.out', overwrite: 'auto' })
  }

  const handleOpen = () => {
    playClick('tick')
    onOpen(project)
  }

  return (
    <article
      id={`project-${project.id}`}
      data-project-plate={project.id}
      className="plate-contain group/plate scroll-mt-28"
    >
      {/* Unified Header Row */}
      <div
        className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b pb-3.5"
        style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
      >
        <div className="flex items-baseline gap-2.5">
          <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#141412]/48 transition-colors duration-200 group-hover/plate:text-[#E84133] tnum">
            {project.index}
          </span>
          <h2 className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-[#141412] transition-colors duration-200 group-hover/plate:text-[#E84133] sm:text-[30px]">
            {project.title}
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[12.5px] font-medium tracking-[-0.01em] text-[#141412]/52 tnum">
            {project.year} · {project.discipline}
          </span>

          {/* Borderless Case Study Trigger — fills solid #E84133 on hover, nudges arrow 2px up-right */}
          <button
            type="button"
            onClick={handleOpen}
            className="group/cta inline-flex items-center gap-1.5 rounded-[6px] bg-[#EAE7DE] px-3.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-200 group-hover/plate:text-[#E84133] hover:!bg-[#E84133] hover:!text-white active:scale-[0.97]"
          >
            <span>Case Study</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover/cta:translate-x-[2px] group-hover/cta:-translate-y-[2px]"
            >
              ↗
            </span>
          </button>
        </div>
      </div>

      {/* Mounted Archival Cardstock Plate — ZERO hover border, physical lift + magnetic Inspect pill */}
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        onClick={handleOpen}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleOpen()
          }
        }}
        aria-label={`Open ${project.title} case study`}
        className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[10px] bg-[#EBE8DF] shadow-[0_2px_10px_rgba(20,18,14,0.05)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-10px_rgba(20,18,14,0.12)]"
        style={{ willChange: 'transform' }}
      >
        {/* Tiny corner + registration hairlines */}
        <CornerCrosshair className="top-3.5 left-3.5" />
        <CornerCrosshair className="top-3.5 right-3.5" />
        <CornerCrosshair className="bottom-3.5 left-3.5" />
        <CornerCrosshair className="right-3.5 bottom-3.5" />

        {project.coverImage ? (
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/plate:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center select-none">
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[#141412]/52 transition-colors duration-200 group-hover/plate:text-[#E84133] tnum">
              {project.index} — {project.title}
            </span>
            <span className="mt-1.5 text-[11px] font-normal tracking-[0.01em] text-[#141412]/36 tnum">
              16:10 · Project visual slot
            </span>
          </div>
        )}

        {/* Magnetic Floating Cursor Pill (visible only while hovering inside plate) */}
        <div
          ref={pillRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 inline-flex items-center gap-1 rounded-full bg-[#E84133] px-3.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-white shadow-[0_8px_20px_-6px_rgba(232,65,51,0.45)]"
          style={{ opacity: 0, willChange: 'transform, opacity' }}
        >
          <span>Inspect</span>
          <span>↗</span>
        </div>
      </div>

      {/* Refined Single-Line Architectural Caption */}
      <div className="mt-3.5 flex items-baseline justify-between gap-4">
        <p className="text-[14px] leading-snug tracking-[-0.01em] text-[#141412]/66">
          {project.summary}
        </p>
        <span className="hidden shrink-0 text-[12px] font-medium text-[#141412]/42 sm:inline">
          {project.role}
        </span>
      </div>
    </article>
  )
}
