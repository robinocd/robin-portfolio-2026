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
    <footer
      id="contact"
      aria-label="Contact and studio footer"
      className="scroll-mt-24 relative w-full border-t border-[#141412]/[0.14] pt-[64px] pb-[32px] lg:pt-[88px] lg:pb-[40px]"
    >
      {/* Top-edge precision tick marks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 flex justify-between px-1"
      >
        <span className="h-[7px] w-px bg-[#141412]/25" />
        <span className="h-[4px] w-px bg-[#141412]/15" />
        <span className="h-[7px] w-px bg-[#141412]/25" />
        <span className="h-[4px] w-px bg-[#141412]/15" />
        <span className="h-[7px] w-px bg-[#141412]/25" />
      </div>

      <div className="w-full max-w-[1216px]">
        {/* Editorial Lead Line */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
          <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.032em] text-[#141412] sm:text-[36px]">
            {isJa ? (
              t.contact.headline
            ) : (
              <>
                Let's build something{' '}
                <span className="font-editorial font-normal italic tracking-[-0.01em]">
                  tactile
                </span>
                .
              </>
            )}
          </h2>

          <p className="max-w-[380px] text-[13.5px] leading-[1.6] text-[#141412]/60">
            {t.contact.availability}
          </p>
        </div>

        {/* Patchbay Contact Lines */}
        <div className="mt-[40px] border-t border-[#141412]/[0.12]">
          {/* Line 01: Copy Email Address */}
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            aria-label={`Copy email address ${site.email}`}
            className="group relative flex w-full cursor-pointer flex-col justify-between gap-2 border-b border-[#141412]/[0.12] py-[20px] text-left transition-colors duration-200 hover:bg-[#141412]/[0.02] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E84133] sm:flex-row sm:items-center sm:py-[22px]"
          >
            {/* Sliding signal-red patch line */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-1px] left-0 h-[1.5px] w-0 bg-[#E84133] transition-all duration-300 ease-out group-hover:w-full"
            />

            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#141412]/45 tnum">
              <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#141412]/25 transition-colors duration-200 group-hover:bg-[#E84133]" />
              <span>{isJa ? 'メールコピー' : 'Copy Address'}</span>
            </div>

            <div className="text-[20px] font-medium tracking-[-0.025em] text-[#141412] transition-transform duration-200 group-hover:translate-x-1 sm:text-[24px]">
              {site.email}
            </div>

            <div
              role="status"
              aria-live="polite"
              className={`font-mono text-[11px] font-medium uppercase tracking-[0.09em] transition-colors duration-150 ${
                copied
                  ? 'text-[#E84133]'
                  : 'text-[#141412]/50 group-hover:text-[#141412]'
              }`}
            >
              {copied ? (isJa ? 'コピー完了 ✓' : 'Copied ✓') : isJa ? 'クリックでコピー' : 'Click to copy'}
            </div>
          </button>

          {/* Line 02: Direct Mail / Quick Note Dispatch */}
          <div className="group relative border-b border-[#141412]/[0.12] py-[20px] transition-colors duration-200 hover:bg-[#141412]/[0.02] sm:py-[22px]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-1px] left-0 h-[1.5px] w-0 bg-[#E84133] transition-all duration-300 ease-out group-hover:w-full"
            />

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.1em] text-[#141412]/45 tnum">
                <span className="inline-block h-[6px] w-[6px] rounded-full bg-[#141412]/25 transition-colors duration-200 group-hover:bg-[#E84133]" />
                <span>{isJa ? 'ダイレクト送信' : 'Direct Dispatch'}</span>
              </div>

              <div className="text-[18px] font-medium tracking-[-0.02em] text-[#141412] sm:text-[21px]">
                {isJa ? '採用・案件について連絡する' : 'Write a quick note or open mail'}
              </div>

              <div className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.09em]">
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
                  className="cursor-pointer font-medium text-[#141412]/60 transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
                >
                  {noteOpen
                    ? isJa
                      ? '閉じる'
                      : 'Close note'
                    : isJa
                      ? 'メモを書く'
                      : 'Quick note'}
                </button>

                <span className="text-[#141412]/20" aria-hidden="true">
                  /
                </span>

                <a
                  href={`mailto:${site.email}`}
                  onClick={() => {
                    try {
                      playClick('tick')
                    } catch {
                      // Respect audio state safely if unavailable
                    }
                  }}
                  className="inline-flex items-center gap-1 font-medium text-[#141412] transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
                >
                  <span>{isJa ? 'メール起動' : 'Mail app'}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </a>
              </div>
            </div>

            {noteOpen && (
              <form
                onSubmit={handleComposeSubmit}
                className="mt-4 flex flex-col gap-2.5 border-t border-dashed border-[#141412]/15 pt-4 sm:flex-row sm:items-center"
              >
                <input
                  ref={noteInputRef}
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder={
                    isJa
                      ? '役割やプロジェクトの概要をひと言...'
                      : 'Role, timeline, or project note...'
                  }
                  className="min-w-0 flex-1 rounded-[5px] border border-[#141412]/15 bg-[#FAF8F2] px-3.5 py-2 text-[13.5px] text-[#141412] placeholder:text-[#141412]/38 focus:border-[#E84133] focus:outline-none"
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

        {/* Minimal Drafted Colophon Base */}
        <div className="mt-[28px] flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.05em] text-[#141412]/45 tnum">
          <span>{t.contact.footer}</span>

          <button
            type="button"
            onClick={handleScrollTop}
            className="group inline-flex cursor-pointer items-center gap-1.5 uppercase text-[#141412]/60 transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
          >
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-150 group-hover:-translate-y-0.5"
            >
              ↑
            </span>
            <span>{isJa ? 'トップへ戻る' : 'Return to top'}</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
