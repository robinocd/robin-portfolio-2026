import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { projects, type Project } from '../data/projects'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

interface CaseStudyDrawerProps {
  project: Project | null
  onClose: () => void
  onSelectProject: (next: Project) => void
}

export function CaseStudyDrawer({ project, onClose, onSelectProject }: CaseStudyDrawerProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!project) return

    scrollState.lenis?.stop()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' })
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { xPercent: 100 },
          { xPercent: 0, duration: 0.44, ease: 'power3.out', force3D: true }
        )
      }
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      scrollState.lenis?.start()
      ctx.revert()
    }
  }, [project, onClose])

  useEffect(() => {
    if (project && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0
    }
  }, [project])

  if (!project) return null

  const currentIdx = projects.findIndex((p) => p.id === project.id)
  const prevProject = projects[(currentIdx - 1 + projects.length) % projects.length]
  const nextProject = projects[(currentIdx + 1) % projects.length]

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#141412]/50"
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 flex h-full w-full max-w-[740px] flex-col bg-[#F5F3EC] text-[#141412]"
        style={{ boxShadow: '-16px 0 40px -12px rgba(20, 20, 18, 0.22)' }}
      >
        {/* Top Bar */}
        <div
          className="flex h-[64px] shrink-0 items-center justify-between border-b bg-[#F5F3EC] px-6 sm:px-9"
          style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
        >
          <div className="flex items-center gap-2.5 text-[13px] font-medium tracking-[-0.01em] tnum">
            <span className="text-[#E84133]">{project.index} / 04</span>
            <span className="text-[#141412]/30">—</span>
            <span>{project.title}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick('tick')
              onClose()
            }}
            className="rounded-[6px] bg-[#EAE7DE] px-3.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-200 hover:bg-[#E84133] hover:text-white"
          >
            Close
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={scrollAreaRef} className="flex-1 overflow-y-auto px-6 py-8 sm:px-9 sm:py-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.035em] text-[#141412] sm:text-[38px]">
              {project.title}
            </h2>
            <span className="text-[13px] font-medium text-[#141412]/55 tnum">
              {project.year} · {project.discipline}
            </span>
          </div>

          <p className="mt-2.5 max-w-[58ch] text-[15.5px] leading-[1.6] tracking-[-0.01em] text-[#141412]/72">
            {project.summary}
          </p>

          {/* Role / Discipline / Year / Deliverables */}
          <div
            className="mt-7 grid grid-cols-2 gap-6 border-y py-5 sm:grid-cols-4"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48">
                Role
              </div>
              <div className="mt-1.5 text-[13.5px] font-medium text-[#141412]">{project.role}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48">
                Discipline
              </div>
              <div className="mt-1.5 text-[13.5px] font-medium text-[#141412]">
                {project.discipline}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48">
                Year
              </div>
              <div className="mt-1.5 text-[13.5px] font-medium text-[#141412] tnum">
                {project.year}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48">
                Deliverables
              </div>
              <div className="mt-1.5 text-[13px] leading-[1.45] text-[#141412]/80">
                {project.deliverables.join(', ')}
              </div>
            </div>
          </div>

          {/* 16:10 Archival Visual Showcase Slot */}
          <div className="mt-7 aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[#EBE8DF] shadow-[0_2px_10px_rgba(20,18,14,0.05)]">
            {project.coverImage ? (
              <img
                src={project.coverImage}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center select-none">
                <span className="text-[13px] font-medium tracking-[-0.01em] text-[#141412]/52 tnum">
                  {project.index} — {project.title}
                </span>
                <span className="mt-1.5 text-[11px] text-[#141412]/36 tnum">
                  16:10 · Case study visual slot
                </span>
              </div>
            )}
          </div>

          {/* Overview */}
          <div className="mt-8">
            <div className="text-[12px] font-semibold tracking-[-0.01em] text-[#E84133]">
              Overview
            </div>
            <p className="mt-2.5 text-[15px] leading-[1.68] tracking-[-0.01em] text-[#141412]/80">
              {project.overview}
            </p>
          </div>

          {/* Key UI Focus Bullets */}
          <div className="mt-9">
            <div className="text-[12px] font-semibold tracking-[-0.01em] text-[#E84133]">
              Key UI Focus
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              {project.focusPoints.map((pt, i) => (
                <div
                  key={pt.title}
                  className="border-t pt-3.5"
                  style={{ borderColor: 'rgba(20, 20, 18, 0.12)' }}
                >
                  <span className="text-[11px] font-medium text-[#E84133] tnum">0{i + 1}</span>
                  <h3 className="mt-1.5 text-[14.5px] font-semibold tracking-[-0.02em] text-[#141412]">
                    {pt.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.58] tracking-[-0.005em] text-[#141412]/70">
                    {pt.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Borderless Prev / Next Navigation */}
          <div
            className="mt-12 grid grid-cols-2 gap-4 border-t pt-6"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <button
              type="button"
              onClick={() => {
                playClick('detent')
                onSelectProject(prevProject)
              }}
              className="group flex flex-col items-start rounded-[8px] bg-[#EAE7DE] p-4 text-left transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#E84133]"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48 transition-colors group-hover:text-white/80">
                ← Previous
              </span>
              <span className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[#141412] transition-colors group-hover:text-white tnum">
                {prevProject.index} · {prevProject.title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick('detent')
                onSelectProject(nextProject)
              }}
              className="group flex flex-col items-end rounded-[8px] bg-[#EAE7DE] p-4 text-right transition-all duration-200 hover:-translate-y-[1px] hover:bg-[#E84133]"
            >
              <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#141412]/48 transition-colors group-hover:text-white/80">
                Next →
              </span>
              <span className="mt-1 text-[16px] font-semibold tracking-[-0.02em] text-[#141412] transition-colors group-hover:text-white tnum">
                {nextProject.index} · {nextProject.title}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
