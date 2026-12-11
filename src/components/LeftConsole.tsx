import { useEffect, useRef, useState } from 'react'
import { MapPin } from '@phosphor-icons/react'
import { site } from '../data/projects'
import { SnowfallCanvas } from './SnowfallCanvas'
import { PortraitRubiksCube } from './PortraitRubiksCube'
import { scrollToTarget } from '../lib/scroll'
import { playClick } from '../lib/sfx'
import { useLanguage } from '../context/LanguageContext'

interface LeftConsoleProps {
  onGoHome?: () => void
}

/** Mathematically balanced Swiss architectural "R" monogram (26x26). */
function Monogram() {
  // Borderless symbolic "R" mark sitting directly on the red console panel
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-[32px] w-[32px] shrink-0 select-none"
    >
      <defs>
        <linearGradient id="leftMarkFillGrad" x1="18" y1="14" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#FAF8F2" />
          <stop offset="100%" stopColor="#ECE7DC" />
        </linearGradient>

        <filter id="leftMarkShadow" x="-20%" y="-20%" width="145%" height="150%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.6" floodColor="#7A160E" floodOpacity="0.38" />
        </filter>
      </defs>

      <g filter="url(#leftMarkShadow)">
        <rect
          x="17.5"
          y="15.5"
          width="4.4"
          height="33"
          rx="2.2"
          fill="url(#leftMarkFillGrad)"
        />

        <circle
          cx="33.5"
          cy="24.5"
          r="8.8"
          stroke="url(#leftMarkFillGrad)"
          strokeWidth="4.2"
        />

        <circle cx="33.5" cy="24.5" r="2.1" fill="#E84133" />

        <path
          d="M 33.5 33.3 L 45.2 48.2"
          stroke="url(#leftMarkFillGrad)"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export function LeftConsole({ onGoHome }: LeftConsoleProps) {
  const asideRef = useRef<HTMLElement>(null)
  const [emailCopied, setEmailCopied] = useState(false)
  const { t } = useLanguage()

  useEffect(() => {
    if (!emailCopied) return
    const timer = window.setTimeout(() => setEmailCopied(false), 3000)
    return () => window.clearTimeout(timer)
  }, [emailCopied])

  const handleEmailClick = async () => {
    playClick('stamp')
    const email = site.email
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(email)
      } catch {
        // Ignore clipboard errors safely
      }
    }
    setEmailCopied(true)
  }

  return (
    <aside
      ref={asideRef}
      data-red-console-panel
      aria-label="Designer console"
      className="relative overflow-hidden bg-[#E84133] text-[#FAF8F2] lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:w-[304px] xl:w-[336px]"
      style={{ borderRight: '1px solid rgba(20, 20, 18, 0.10)' }}
    >
      {/* Pure 60fps micro-snowfall strictly scoped inside left red panel */}
      <SnowfallCanvas hostRef={asideRef} />

      {/* Panel content cleanly above snowfall canvas (strict 8px spatial rhythm) */}
      <div className="relative z-10 flex min-h-full flex-col px-[24px] py-[32px] lg:h-full lg:px-[32px] lg:py-[32px]">
        {/* Top Group: Brand Monogram + Bio (32px gap) */}
        <div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              playClick('tick')
              onGoHome?.()
              scrollToTarget(0, 0)
            }}
            className="inline-flex items-center gap-[8px] focus-visible:outline-[#FAF8F2]"
            aria-label="Robin — Back to top"
          >
            <Monogram />
            <div className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-white">
                {site.name}
              </span>
              <span className="mt-[4px] text-[11px] font-normal tracking-[-0.005em] text-[#FAF8F2]/75">
                {t.console.craftDescriptor}
              </span>
            </div>
          </a>

          <div className="mt-[32px] space-y-[8px] text-[14.5px] leading-[1.55] tracking-[-0.01em] text-[#FAF8F2]">
            <p className="font-semibold text-white">{t.console.role}</p>
            <p className="text-[#FAF8F2]/92">
              {t.console.summary}
            </p>
            <p className="flex items-center gap-[8px] text-[#FAF8F2]/80">
              <MapPin
                size={14}
                weight="regular"
                aria-hidden="true"
                className="shrink-0 text-[#FAF8F2]/80"
              />
              <span>{t.console.location}</span>
            </p>
          </div>
        </div>

        {/* Middle Open Snowfall Breathing Area */}
        <div className="min-h-[32px] flex-1" aria-hidden="true" />

        {/* Bottom Group: Playful 3D Rubik's Cube docked above hairline + Social Icons */}
        <div className="mt-auto">
          <div className="pointer-events-none mb-[24px] flex items-center justify-center">
            <PortraitRubiksCube />
          </div>

          <div
            className="relative pt-[24px]"
            style={{ borderTop: '1px solid rgba(250, 248, 242, 0.18)' }}
          >
            {/* Subtle non-shifting confirmation pill when email is clicked/copied */}
            <div
              role="status"
              aria-live="polite"
              className={`pointer-events-none absolute -top-[16px] right-0 rounded-full bg-black/[0.28] px-[12px] py-[4px] text-[10.5px] font-medium tracking-[-0.005em] text-[#FAF8F2] transition-all duration-200 ${
                emailCopied
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-[4px] opacity-0'
              }`}
              style={{
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
              }}
            >
              Copied · {site.email}
            </div>

            <div className="flex items-center justify-between gap-[16px]">
              <div className="flex items-center gap-[12px] lg:gap-[16px]">
              <a
                href={site.behance}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Behance"
                title="Behance"
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center text-[#FAF8F2]/82 transition-all duration-200 hover:-translate-y-[1px] hover:text-white active:scale-[0.94] lg:min-h-0 lg:min-w-0"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8.8 11.2c1.1-.4 1.8-1.3 1.8-2.6 0-2.1-1.6-3.1-4.1-3.1H2v13h4.8c2.8 0 4.6-1.3 4.6-3.7 0-1.8-.9-3.1-2.6-3.6ZM4.6 7.6h1.8c1.1 0 1.8.4 1.8 1.4 0 1-.7 1.5-1.8 1.5H4.6V7.6Zm2.1 8.8H4.6v-3.5h2.2c1.3 0 2.1.6 2.1 1.8 0 1.2-.8 1.7-2.2 1.7Zm12.8-9.8h-5.2V8.2h5.2V6.6Zm-2.6 2.7c-2.8 0-4.7 2-4.7 4.9 0 3 1.9 4.8 4.9 4.8 2.1 0 3.7-1 4.4-2.8h-2.3c-.4.7-1.1 1.1-2 1.1-1.4 0-2.3-.9-2.4-2.4h6.8c.1-.3.1-.7.1-1.1 0-2.7-1.8-4.5-4.8-4.5Zm-2.2 3.9c.2-1.3 1-2.1 2.2-2.1 1.3 0 2.1.8 2.2 2.1h-4.4Z" />
                </svg>
              </a>

              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center text-[#FAF8F2]/82 transition-all duration-200 hover:-translate-y-[1px] hover:text-white active:scale-[0.94] lg:min-h-0 lg:min-w-0"
              >
                <svg width="20.5" height="20.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.2-3.37-1.2-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
                </svg>
              </a>

              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center text-[#FAF8F2]/82 transition-all duration-200 hover:-translate-y-[1px] hover:text-white active:scale-[0.94] lg:min-h-0 lg:min-w-0"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M5.4 3.5a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2ZM3.6 9.3h3.6V20.5H3.6V9.3Zm6 0H13v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.6v5.9h-3.6v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7v5.3h-3.6V9.3Z" />
                </svg>
              </a>

              <a
                href={`mailto:${site.email}`}
                onClick={handleEmailClick}
                aria-label={`Email Robin at ${site.email} (also copies email address)`}
                title={emailCopied ? `Copied ${site.email}` : `Email & copy ${site.email}`}
                className="inline-flex min-h-[32px] min-w-[32px] items-center justify-center text-[#FAF8F2]/82 transition-all duration-200 hover:-translate-y-[1px] hover:text-white active:scale-[0.94] lg:min-h-0 lg:min-w-0"
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3.5 6.5 8.5 6.2 8.5-6.2" />
                </svg>
              </a>
            </div>

              <span className="text-[12px] font-normal tracking-[-0.01em] text-[#FAF8F2]/75">
                {emailCopied ? t.contact.copied : '© Robin'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
