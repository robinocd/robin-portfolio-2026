import { useEffect, useRef, useState } from 'react'
import { site } from '../data/projects'
import { playClick } from '../lib/sfx'
import { useLanguage } from '../context/LanguageContext'

export function ContactSection() {
  const { lang, t } = useLanguage()
  const [copied, setCopied] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [noteText, setNoteText] = useState('')
  const resetTimerRef = useRef<number | null>(null)
  const noteInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (noteOpen) {
      window.requestAnimationFrame(() => {
        noteInputRef.current?.focus()
      })
    }
  }, [noteOpen])

  const triggerCopied = () => {
    setCopied(true)
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
    }
    resetTimerRef.current = window.setTimeout(() => {
      setCopied(false)
    }, 2200)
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
      triggerCopied()
      try {
        playClick('stamp')
      } catch {
        // Respect audio state safely if unavailable
      }
    }
  }

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      playClick('tick')
    } catch {
      // Respect audio state safely if unavailable
    }
    const trimmed = noteText.trim()
    if (!trimmed) {
      window.location.href = `mailto:${site.email}`
      return
    }
    const subject = encodeURIComponent('Product / UI Inquiry — Robin')
    const body = encodeURIComponent(trimmed)
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
  }

  const handleScrollTop = () => {
    try {
      playClick('tick')
    } catch {
      // Respect audio state safely if unavailable
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isJa = lang === 'ja'

  return (
    <section
      id="contact"
      aria-label="Contact"
      className="scroll-mt-24 relative w-full border-t border-[#141412]/[0.14] pt-[64px] pb-[56px] lg:pt-[80px] lg:pb-[72px]"
    >
      <div className="w-full max-w-[1216px]">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Left: Headline & Availability */}
          <div className="max-w-[460px]">
            <h2 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] text-[#141412] sm:text-[40px]">
              {isJa ? t.contact.headline : 'Get in touch.'}
            </h2>

            <p className="mt-3.5 text-[14px] leading-[1.65] text-[#141412]/65">
              {t.contact.availability}
            </p>
          </div>

          {/* Right: Direct Email & Actions without Box Clutter */}
          <div className="flex flex-col items-start md:items-end md:text-right">
            <button
              type="button"
              onClick={() => void handleCopyEmail()}
              aria-label={`Copy email address ${site.email}`}
              className="group inline-flex cursor-pointer flex-col items-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E84133] md:items-end"
            >
              <span className="text-[24px] font-semibold tracking-[-0.03em] text-[#141412] transition-colors duration-150 group-hover:text-[#E84133] sm:text-[32px]">
                {site.email}
              </span>
              <span
                role="status"
                aria-live="polite"
                className={`mt-1.5 font-mono text-[11px] uppercase tracking-[0.09em] ${
                  copied ? 'font-medium text-[#E84133]' : 'text-[#141412]/50'
                }`}
              >
                {copied
                  ? isJa
                    ? 'コピーしました ✓'
                    : 'Copied to clipboard ✓'
                  : isJa
                    ? 'クリックでアドレスをコピー'
                    : 'Click to copy address'}
              </span>
            </button>

            <div className="mt-5 flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.09em] text-[#141412]/70">
              <button
                type="button"
                onClick={() => {
                  try {
                    playClick('tick')
                  } catch {
                    // Respect audio state safely if unavailable
                  }
                  setNoteOpen((prev) => !prev)
                }}
                className="cursor-pointer transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
              >
                {noteOpen
                  ? isJa
                    ? 'メモを閉じる'
                    : 'Close note'
                  : isJa
                    ? 'メモを書く'
                    : 'Write a note'}
              </button>

              <a
                href={`mailto:${site.email}`}
                onClick={() => {
                  try {
                    playClick('tick')
                  } catch {
                    // Respect audio state safely if unavailable
                  }
                }}
                className="inline-flex items-center gap-1 text-[#141412] transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
              >
                <span>{isJa ? 'メールを開く' : 'Open mail'}</span>
                <span aria-hidden="true">↗</span>
              </a>

              <button
                type="button"
                onClick={handleScrollTop}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
              >
                <span>{isJa ? 'トップへ' : 'Top'}</span>
                <span aria-hidden="true">↑</span>
              </button>
            </div>

            {noteOpen && (
              <form
                onSubmit={handleComposeSubmit}
                className="mt-4 flex w-full max-w-[420px] flex-col gap-2 sm:flex-row sm:items-center"
              >
                <input
                  ref={noteInputRef}
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={
                    isJa
                      ? '役割やプロジェクトの概要をひと言...'
                      : 'Role, timeline, or a quick note...'
                  }
                  className="min-w-0 flex-1 rounded-[5px] border border-[#141412]/18 bg-[#FAF8F2] px-3.5 py-2 text-[13.5px] text-[#141412] placeholder:text-[#141412]/40 focus:border-[#E84133] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[5px] bg-[#141412] px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#F5F3EC] transition-colors duration-150 hover:bg-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
                >
                  <span>{isJa ? 'メールで開く' : 'Compose'}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
