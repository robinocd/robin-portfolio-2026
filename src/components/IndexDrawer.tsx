import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { archiveWorks, projects, type Project } from '../data/projects'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

interface IndexDrawerProps {
  open: boolean
  onClose: () => void
  onSelectProject: (project: Project) => void
}

export function IndexDrawer({ open, onClose, onSelectProject }: IndexDrawerProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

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
          { xPercent: 0, duration: 0.42, ease: 'power3.out', force3D: true }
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
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Project index directory"
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#141412]/50"
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 flex h-full w-full max-w-[600px] flex-col bg-[#F7F7F5] text-[#141412]"
        style={{ boxShadow: '-16px 0 40px -12px rgba(20, 20, 18, 0.22)' }}
      >
        <div
          className="flex h-[64px] shrink-0 items-center justify-between border-b px-6 sm:px-8"
          style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
        >
          <span className="text-[13px] font-semibold tracking-[-0.01em]">Index</span>
          <button
            type="button"
            onClick={() => {
              playClick('tick')
              onClose()
            }}
            className="inline-flex h-[32px] items-center rounded-[8px] bg-[#EAE7DE] px-3 text-[12px] font-medium tracking-[-0.01em] text-[#141412] transition-colors duration-200 hover:bg-[#E84133] hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-8 sm:py-10">
          <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-[#141412]">
            Complete Work Directory
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[#141412]/65">
            Selected case studies alongside archival experiments and visual explorations.
          </p>

          {/* Main 4 Projects */}
          <div className="mt-8">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              <span>Selected Case Studies</span>
              <span className="tnum">04</span>
            </div>

            <div className="border-t" style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}>
              {projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    playClick('tick')
                    onSelectProject(p)
                  }}
                  className="group -mx-3 grid w-[calc(100%+24px)] grid-cols-[34px_1fr_auto_auto] items-center gap-3 rounded-[8px] border-b px-3 py-4 text-left transition-colors duration-150 hover:bg-[#EAE7DE]/60"
                  style={{ borderColor: 'rgba(20, 20, 18, 0.08)' }}
                >
                  <span className="text-[12px] font-medium text-[#141412]/45 transition-colors group-hover:text-[#E84133] tnum">
                    {p.index}
                  </span>
                  <span className="text-[16px] font-semibold tracking-[-0.02em] text-[#141412] transition-colors group-hover:text-[#E84133]">
                    {p.title}
                  </span>
                  <span className="text-[13px] text-[#141412]/58 transition-colors group-hover:text-[#E84133]">
                    {p.discipline}
                  </span>
                  <span className="pl-3 text-[13px] font-medium text-[#141412]/50 transition-colors group-hover:text-[#E84133] tnum">
                    {p.year} ↗
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 3 Archive Works */}
          <div className="mt-10">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              <span>Archive</span>
              <span className="tnum">03</span>
            </div>

            <div className="border-t" style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}>
              {archiveWorks.map((item, idx) => (
                <div
                  key={item.id}
                  className="group -mx-3 grid w-[calc(100%+24px)] grid-cols-[34px_1fr_auto_auto] items-center gap-3 rounded-[8px] border-b px-3 py-4 transition-colors duration-150 hover:bg-[#EAE7DE]/60"
                  style={{ borderColor: 'rgba(20, 20, 18, 0.08)' }}
                >
                  <span className="text-[12px] font-medium text-[#141412]/40 transition-colors group-hover:text-[#E84133] tnum">
                    A{idx + 1}
                  </span>
                  <span className="text-[15.5px] font-medium tracking-[-0.015em] text-[#141412] transition-colors group-hover:text-[#E84133]">
                    {item.title}
                  </span>
                  <span className="text-[13px] text-[#141412]/58 transition-colors group-hover:text-[#E84133]">
                    {item.discipline}
                  </span>
                  <span className="pl-3 text-[13px] font-medium text-[#141412]/48 transition-colors group-hover:text-[#E84133] tnum">
                    {item.year}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
