import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { VUMeter } from './VUMeter'
import { RotaryDial } from './RotaryDial'
import { NAV_TABS, type NavTab } from '../data/projects'
import { PAPER_PATTERNS, type PaperPattern } from '../lib/paper'
import { playClick } from '../lib/sfx'
import { useLanguage } from '../context/LanguageContext'

interface TelemetryStripProps {
  activeTab: NavTab | null
  onTabChange: (next: NavTab) => void
  paperPattern: PaperPattern
  onCyclePaperPattern: () => void
  sfxOn: boolean
  onToggleSfx: () => void
}

function PatternIcon({ pattern }: { pattern: PaperPattern }) {
  if (pattern === 'grid') {
    return (
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
        <path d="M1 4.75h12M1 9.25h12M4.75 1v12M9.25 1v12" />
      </svg>
    )
  }
  if (pattern === 'dots') {
    return (
      <svg width="12" height="12" viewBox="0 0 14 14" fill="currentColor" aria-hidden>
        {[2.5, 7, 11.5].map((cx) =>
          [2.5, 7, 11.5].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1" />)
        )}
      </svg>
    )
  }
  return (
    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
      <rect x="2" y="2" width="10" height="10" rx="2" />
    </svg>
  )
}

function SfxIcon({ active }: { active: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 6.2H5.2L8.6 3.5V12.5L5.2 9.8H2.5V6.2Z" />
      {active ? (
        <>
          <path d="M11 6.1C11.8 6.9 11.8 9.1 11 9.9" />
          <path d="M12.9 4.5C14.4 6.2 14.4 9.8 12.9 11.5" />
        </>
      ) : (
        <path d="M11 6.5L13.8 9.5M13.8 6.5L11 9.5" />
      )}
    </svg>
  )
}

export function TelemetryStrip({
  activeTab,
  onTabChange,
  paperPattern,
  onCyclePaperPattern,
  sfxOn,
  onToggleSfx,
}: TelemetryStripProps) {
  const { lang, setLang, t } = useLanguage()
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const hadActiveRef = useRef(false)

  const activeIdx = activeTab === null ? -1 : NAV_TABS.findIndex((t) => t.id === activeTab)
  const patternMeta = PAPER_PATTERNS.find((p) => p.id === paperPattern) || PAPER_PATTERNS[0]

  useLayoutEffect(() => {
    const pill = indicatorRef.current
    if (!pill) return

    if (activeIdx < 0) {
      hadActiveRef.current = false
      gsap.to(pill, {
        opacity: 0,
        duration: 0.14,
        ease: 'power2.out',
        overwrite: true,
      })
      return
    }

    let cancelled = false
    let activeTween: gsap.core.Tween | null = null

    const placeIndicator = (snap: boolean) => {
      if (cancelled) return
      const btn = tabRefs.current[activeIdx]
      if (!btn) return

      const targetX = btn.offsetLeft
      const targetW = btn.offsetWidth

      if (!hadActiveRef.current || snap) {
        hadActiveRef.current = true
        gsap.set(pill, {
          x: targetX,
          width: targetW,
          scaleX: 1,
          opacity: 1,
          force3D: true,
          overwrite: true,
        })
        return
      }

      activeTween = gsap.to(pill, {
        x: targetX,
        width: targetW,
        scaleX: 1,
        opacity: 1,
        duration: 0.24,
        ease: 'power3.out',
        force3D: true,
        overwrite: true,
      })
    }

    placeIndicator(false)

    const onResize = () => placeIndicator(true)
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      cancelled = true
      if (activeTween) activeTween.kill()
      window.removeEventListener('resize', onResize)
    }
  }, [activeIdx, lang])

  return (
    <header
      className="sticky top-[20px] z-[500] flex min-h-[64px] items-center bg-[#FBFBF9]/92 backdrop-blur-md"
      style={{
        borderBottom: '1px solid rgba(20, 20, 18, 0.08)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.9)',
      }}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-x-[12px] gap-y-[8px] px-[16px] py-[12px] sm:gap-[16px] sm:px-[24px] sm:py-[12px] lg:flex-nowrap lg:px-[48px]">
        {/* Left: VU-Meter + Rotary Selector + Recessed Tactile Nav Console */}
        <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[8px] sm:gap-[14px]">
          <VUMeter />
          <div className="hidden h-[18px] w-px bg-[#141412]/[0.09] sm:block" />
          <RotaryDial value={activeTab} onChange={onTabChange} />

          {/* Recessed Segmented Nav Track */}
          <nav
            role="tablist"
            aria-label="Primary navigation"
            className="relative inline-flex h-[36px] items-center rounded-[11px] border border-[#141412]/[0.09] bg-[#F2F1ED]/95 p-[3px]"
            style={{
              boxShadow:
                'inset 0 1px 2px rgba(20, 20, 18, 0.055), 0 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            {/* Alabaster Keycap matching active SFX switch (#FAF8F2) */}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 rounded-[8px] bg-[#FAF8F2]"
              style={{
                opacity: 0,
                willChange: 'transform, width, opacity',
                boxShadow:
                  '0 1px 3px rgba(20, 20, 18, 0.1), inset 0 1px 0 rgba(255, 255, 255, 1)',
              }}
            />

            {NAV_TABS.map((tab, idx) => {
              const navLabels = [t.nav.work, t.nav.about, t.nav.playground, t.nav.contact]
              const displayTabLabel = navLabels[idx] ?? tab.label
              const isActive = tab.id === activeTab
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    playClick('detent')
                    onTabChange(tab.id)
                  }}
                  className={`relative z-10 inline-flex h-[28px] cursor-pointer items-center gap-[6px] whitespace-nowrap rounded-[8px] px-[10px] text-[12px] leading-none tracking-[-0.012em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133] sm:px-[13px] ${
                    isActive
                      ? 'font-semibold text-[#141412]'
                      : 'font-normal text-[#141412]/54 hover:text-[#141412]'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="size-[4.5px] shrink-0 rounded-full bg-[#E84133] shadow-[0_0_6px_rgba(232,65,51,0.9)]"
                    />
                  )}
                  <span>{displayTabLabel}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Right: Unified Hardware Utility Switch Bank + Matching SFX-Style Download CV Keycap */}
        <div className="flex shrink-0 items-center gap-[10px]">
          {/* Recessed Utility Bank: Language | Surface Pattern | SFX Toggle */}
          <div
            className="inline-flex h-[36px] items-center gap-[2px] rounded-[11px] border border-[#141412]/[0.09] bg-[#F2F1ED]/95 p-[3px]"
            style={{
              boxShadow:
                'inset 0 1px 2px rgba(20, 20, 18, 0.055), 0 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            {/* Language Slot-Roll Switch (EN <-> JP) */}
            <button
              type="button"
              onClick={() => {
                playClick('tick')
                setLang(lang === 'en' ? 'ja' : 'en')
              }}
              title={lang === 'en' ? 'Switch language to Japanese (日本語)' : 'Switch language to English'}
              aria-label={`Language: ${lang === 'en' ? 'English' : 'Japanese'}. Click to toggle.`}
              className="group/lang inline-flex h-[28px] cursor-pointer items-center gap-[6px] rounded-[8px] px-[9px] font-mono text-[11px] font-semibold tracking-[0.02em] text-[#141412]/78 transition-all duration-150 hover:bg-[#FAF8F2] hover:text-[#141412] hover:shadow-[0_1px_2px_rgba(20,20,18,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] active:translate-y-[0.5px]"
            >
              <span
                aria-hidden="true"
                className={`size-[4.5px] shrink-0 rounded-full transition-all duration-200 ${
                  lang === 'ja'
                    ? 'bg-[#E84133] shadow-[0_0_5px_rgba(232,65,51,0.8)]'
                    : 'bg-[#141412]/24'
                }`}
              />

              <span className="relative inline-block h-[14px] w-[18px] overflow-hidden tnum">
                <span
                  className="flex flex-col transition-transform duration-300"
                  style={{
                    transform: lang === 'en' ? 'translate3d(0, 0, 0)' : 'translate3d(0, -14px, 0)',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1.25, 0.36, 1)',
                    willChange: 'transform',
                  }}
                >
                  <span className="flex h-[14px] w-[18px] items-center justify-center leading-none text-[#141412]">
                    EN
                  </span>
                  <span className="flex h-[14px] w-[18px] items-center justify-center leading-none text-[#E84133]">
                    JP
                  </span>
                </span>
              </span>
            </button>

            <span aria-hidden="true" className="h-[14px] w-px bg-[#141412]/[0.08]" />

            {/* Paper Surface Pattern Switch */}
            <button
              type="button"
              onClick={() => {
                playClick('tick')
                onCyclePaperPattern()
              }}
              title="Switch paper background pattern"
              aria-label={`Paper pattern: ${lang === 'ja' ? (paperPattern === 'dots' ? 'ドット' : paperPattern === 'grid' ? '方眼' : '無地') : patternMeta.label}. Click to cycle.`}
              className="inline-flex h-[28px] cursor-pointer items-center gap-[6px] rounded-[8px] px-[9px] text-[11.5px] font-medium tracking-[-0.01em] text-[#141412]/72 transition-all duration-150 hover:bg-[#FAF8F2] hover:text-[#141412] hover:shadow-[0_1px_2px_rgba(20,20,18,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] active:translate-y-[0.5px]"
            >
              <PatternIcon pattern={paperPattern} />
              <span className="hidden sm:inline">
                {lang === 'ja'
                  ? paperPattern === 'dots'
                    ? 'ドット'
                    : paperPattern === 'grid'
                      ? '方眼'
                      : '無地'
                  : patternMeta.label}
              </span>
            </button>

            <span aria-hidden="true" className="h-[14px] w-px bg-[#141412]/[0.08]" />

            {/* Tactile SFX Micro-Switch with Live Signal LED */}
            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxOn}
              title={sfxOn ? 'Disable tactile click SFX' : 'Enable subtle mechanical click SFX'}
              className={`inline-flex h-[28px] cursor-pointer items-center gap-[6px] rounded-[8px] px-[9px] font-mono text-[11px] font-semibold tracking-[0.03em] transition-all duration-150 active:translate-y-[0.5px] ${
                sfxOn
                  ? 'bg-[#FAF8F2] text-[#141412] shadow-[0_1px_3px_rgba(20,20,18,0.1),inset_0_1px_0_rgba(255,255,255,1)]'
                  : 'text-[#141412]/48 hover:bg-[#FAF8F2]/60 hover:text-[#141412]/75'
              }`}
            >
              <span
                aria-hidden="true"
                className={`size-[4.5px] shrink-0 rounded-full transition-all duration-200 ${
                  sfxOn
                    ? 'bg-[#E84133] shadow-[0_0_6px_rgba(232,65,51,0.9)]'
                    : 'bg-[#141412]/22'
                }`}
              />
              <SfxIcon active={sfxOn} />
              <span className="hidden md:inline">SFX</span>
            </button>
          </div>

          {/* Matching Alabaster Keycap Download CV CTA (#FAF8F2) */}
          <a
            href="/resume.pdf"
            download="Robin-Rana-CV.pdf"
            onClick={() => playClick('tick')}
            className="group/dl inline-flex h-[36px] items-center gap-[7px] whitespace-nowrap rounded-[11px] border border-[#141412]/[0.1] bg-[#FAF8F2] px-[14px] text-[12px] font-semibold tracking-[-0.01em] text-[#141412] shadow-[0_1px_3px_rgba(20,20,18,0.1),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-150 hover:border-[#141412]/[0.18] hover:bg-white active:translate-y-[0.5px]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0 text-[#E84133]"
            >
              <g className="transition-transform duration-200 ease-out group-hover/dl:translate-y-[1.5px]">
                <path d="M8 2.25V10.25" />
                <path d="M5 7.5L8 10.5L11 7.5" />
              </g>
              <path d="M2.5 11.75V13C2.5 13.4142 2.83579 13.75 3.25 13.75H12.75C13.1642 13.75 13.5 13.4142 13.5 13V11.75" />
            </svg>
            <span>{t.nav.downloadCv}</span>
          </a>
        </div>
      </div>
    </header>
  )
}
