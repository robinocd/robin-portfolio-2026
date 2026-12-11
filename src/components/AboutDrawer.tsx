import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { site } from '../data/projects'
import { scrollState } from '../lib/scroll'
import { playClick } from '../lib/sfx'

interface AboutDrawerProps {
  open: boolean
  onClose: () => void
}

export function AboutDrawer({ open, onClose }: AboutDrawerProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)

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

  const handleCopyEmail = async () => {
    playClick('tick')
    try {
      await navigator.clipboard.writeText(site.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="About Robin"
    >
      <div
        ref={backdropRef}
        onClick={onClose}
        className="absolute inset-0 bg-[#141412]/50"
      />

      <div
        ref={panelRef}
        data-lenis-prevent
        className="relative z-10 flex h-full w-full max-w-[560px] flex-col bg-[#F7F7F5] text-[#141412]"
        style={{ boxShadow: '-16px 0 40px -12px rgba(20, 20, 18, 0.22)' }}
      >
        <div
          className="flex h-[64px] shrink-0 items-center justify-between border-b px-6 sm:px-8"
          style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
        >
          <span className="text-[13px] font-semibold tracking-[-0.01em]">About</span>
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
          <p className="text-[12px] font-semibold tracking-[-0.01em] text-[#E84133]">
            Robin — Bangladesh
          </p>
          <h2 className="mt-2 text-[28px] font-semibold leading-[1.18] tracking-[-0.03em] text-[#141412]">
            Product Designer based in Bangladesh.
          </h2>
          <p className="mt-4 text-[15px] leading-[1.68] tracking-[-0.01em] text-[#141412]/78">
            I design clear, well-structured interfaces for web applications, scalable design
            systems, and focused product websites—prioritizing visual hierarchy, typographic
            discipline, and real-world usability.
          </p>

          {/* Experience */}
          <div
            className="mt-8 border-t pt-6"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <div className="text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              Experience
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <div className="text-[15.5px] font-semibold tracking-[-0.015em] text-[#141412]">
                  Product Designer
                </div>
                <div className="mt-1 text-[14px] text-[#141412]/68">
                  TarunSoft Pvt. Limited
                </div>
              </div>
              <span className="text-[12.5px] font-medium text-[#141412]/50">Oct 2025 – Sep 2026</span>
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-[#141412]/68">
              Designed web app dashboards and landing pages, built Figma design systems, and handed
              designs to developers with clear specs.
            </p>
          </div>

          {/* Focus */}
          <div
            className="mt-8 border-t pt-6"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <div className="text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              Focus Areas
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Web Applications', 'Design Systems', 'Landing Pages'].map((item) => (
                <span
                  key={item}
                  className="rounded-[8px] bg-[#EAE7DE] px-3 py-1 text-[13px] font-medium text-[#141412]/80"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Core Tools */}
          <div
            className="mt-8 border-t pt-6"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <div className="text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              Core Tools
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Figma', 'Design Tokens', 'Prototyping'].map((tool) => (
                <span
                  key={tool}
                  className="rounded-[8px] bg-[#EAE7DE] px-3 py-1 text-[13px] font-medium text-[#141412]/80"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {/* Borderless Contact & Links */}
          <div
            className="mt-8 border-t pt-6"
            style={{ borderColor: 'rgba(20, 20, 18, 0.10)' }}
          >
            <div className="text-[11px] font-medium tracking-[-0.005em] text-[#141412]/48">
              Contact &amp; Links
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="rounded-[8px] bg-[#E84133] px-4 py-2 text-[13px] font-medium text-white transition-opacity duration-200 hover:opacity-90"
                aria-live="polite"
              >
                {copied ? 'Copied ✓' : `Copy Email (${site.email})`}
              </button>

              <a
                href={site.behance}
                target="_blank"
                rel="noreferrer"
                className="rounded-[8px] bg-[#EAE7DE] px-4 py-2 text-[13px] font-medium text-[#141412] transition-colors duration-200 hover:bg-[#E84133] hover:text-white"
              >
                Behance ↗
              </a>

              <a
                href={site.github}
                target="_blank"
                rel="noreferrer"
                className="rounded-[8px] bg-[#EAE7DE] px-4 py-2 text-[13px] font-medium text-[#141412] transition-colors duration-200 hover:bg-[#E84133] hover:text-white"
              >
                GitHub ↗
              </a>

              <a
                href={site.resume}
                className="rounded-[8px] bg-[#EAE7DE] px-4 py-2 text-[13px] font-medium text-[#141412] transition-colors duration-200 hover:bg-[#E84133] hover:text-white"
              >
                Resume ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
