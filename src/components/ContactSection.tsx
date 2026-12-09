import { useEffect, useRef, useState } from 'react'
import { site } from '../data/projects'
import { BEHANCE_PROFILE_URL } from '../data/works'
import { playClick } from '../lib/sfx'

export function ContactSection() {
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const triggerCopiedState = () => {
    setCopied(true)
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopied(false)
    }, 2000)
  }

  const handleCopyEmail = async () => {
    const email = site.email
    let didCopy = false

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email)
        didCopy = true
      } catch {
        didCopy = false
      }
    }

    if (!didCopy && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = email
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        didCopy = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        didCopy = false
      }
    }

    if (didCopy) {
      triggerCopiedState()
      try {
        playClick('stamp')
      } catch {
        // Respect audio state safely if unavailable
      }
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 border-t border-[#141412]/[0.10] px-6 pt-14 pb-10 sm:px-10 sm:pt-16"
    >
      <div className="mx-auto max-w-[780px]">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#141412]/50 tnum">
          Contact
        </p>

        <h2
          id="contact-heading"
          className="mt-3 text-[28px] font-semibold leading-[1.16] tracking-[-0.03em] text-[#141412] sm:text-[34px]"
        >
          Have a product role or project in mind?
        </h2>

        <p className="mt-3 max-w-[600px] text-[15px] leading-[1.65] tracking-[-0.01em] text-[#141412]/75">
          Open to Product Design and UI opportunities in Bangladesh, including remote, hybrid, and
          on-site roles, and select web design collaborations.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${site.email}`}
            className="inline-flex items-center gap-2.5 rounded-[7px] border border-[#141412]/15 bg-[#FAF8F2] px-3.5 py-2 text-[13px] font-medium text-[#141412] transition-colors duration-150 hover:border-[#141412]/35 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            <span>Copy email</span>
            <span className="border-l border-[#141412]/12 pl-2.5 font-normal text-[#141412]/60">
              {site.email}
            </span>
          </button>

          <a
            href={`mailto:${site.email}`}
            className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#E84133] px-4 py-2 text-[13px] font-medium text-[#FAF8F2] transition-colors duration-150 hover:bg-[#d1372a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141412]"
          >
            <span>Send email</span>
            <span aria-hidden="true">↗</span>
          </a>

          <span
            role="status"
            aria-live="polite"
            className="min-h-[20px] pl-1 text-[12.5px] font-medium text-[#E84133]"
          >
            {copied ? 'Copied' : ''}
          </span>
        </div>

        <nav
          aria-label="Contact and profile links"
          className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-[#141412]/70"
        >
          <a
            href={BEHANCE_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-[#141412] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            Behance
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-[#141412] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            GitHub
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-[#141412] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            LinkedIn
          </a>
          <a
            href="/resume.pdf"
            download
            className="underline-offset-4 hover:text-[#141412] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            Download CV
          </a>
        </nav>

        <footer className="mt-8 border-t border-[#141412]/[0.08] pt-4 text-[12px] text-[#141412]/50 tnum">
          © 2026 Robin · Bangladesh · UTC+6
        </footer>
      </div>
    </section>
  )
}
