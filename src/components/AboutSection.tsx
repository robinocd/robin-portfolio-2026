import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../context/LanguageContext'

gsap.registerPlugin(ScrollTrigger)

interface ConsoleMode {
  id: number
  code: string
  title: string
  subtitle: string
  wave: number[]
}

const CONSOLE_MODES: ConsoleMode[] = [
  {
    id: 0,
    code: '01 / FOUNDATION',
    title: 'SELF-TAUGHT UI DESIGNER',
    subtitle: 'FIGMA · TOKENS · WEB APPS & SAAS',
    wave: [24, 48, 36, 66, 54, 80, 46, 62, 40, 70, 44, 28],
  },
  {
    id: 1,
    code: '02 / HOW I BUILD',
    title: 'DESIGN TO LIVE PROTOTYPES',
    subtitle: 'MAC MINI M1 · REACT · THREE.JS',
    wave: [34, 60, 76, 46, 86, 62, 72, 42, 82, 54, 64, 36],
  },
  {
    id: 2,
    code: '03 / DIRECTION',
    title: 'QUIET WORK & JAPANESE STUDY',
    subtitle: 'BANGLADESH → TOKYO · MINIMAL',
    wave: [20, 38, 56, 72, 88, 74, 56, 68, 50, 38, 44, 26],
  },
]

const REVEAL_STORY_1 = [
  { text: 'I', accent: false },
  { text: 'started', accent: false },
  { text: 'by', accent: false },
  { text: 'taking', accent: false },
  { text: 'interfaces', accent: false },
  { text: 'apart', accent: false },
  { text: 'in', accent: false },
  { text: 'Figma—learning', accent: false },
  { text: 'Auto', accent: false },
  { text: 'Layout,', accent: false },
  { text: 'tokens,', accent: false },
  { text: 'and', accent: false },
  { text: 'real', accent: false },
  { text: 'product', accent: true },
  { text: 'systems.', accent: true },
]

const REVEAL_STORY_2 = [
  { text: 'Now', accent: false },
  { text: 'I', accent: false },
  { text: 'pair', accent: false },
  { text: 'structured', accent: false },
  { text: 'UI', accent: false },
  { text: 'design', accent: false },
  { text: 'with', accent: false },
  { text: 'AI-assisted', accent: false },
  { text: '3D', accent: false },
  { text: 'and', accent: false },
  { text: 'web', accent: false },
  { text: 'prototypes', accent: false },
  { text: 'from', accent: false },
  { text: 'home', accent: false },
  { text: 'in', accent: false },
  { text: 'Bangladesh.', accent: true },
]

function RobinHardwareConsole({
  activeMode,
  isScrollActive,
  onSelectMode,
  compact = false,
}: {
  activeMode: number
  isScrollActive: boolean
  onSelectMode: (idx: number) => void
  compact?: boolean
}) {
  const mode = CONSOLE_MODES[activeMode] ?? CONSOLE_MODES[0]
  const [pressedKey, setPressedKey] = useState<number | null>(null)

  const handleKeyPress = (idx: number) => {
    setPressedKey(idx)
    if (idx < CONSOLE_MODES.length) {
      onSelectMode(idx)
    }
    window.setTimeout(() => setPressedKey(null), 160)
  }

  return (
    <div
      className={`relative select-none rounded-[20px] border border-white/[0.08] bg-[#161614] text-[#FAF8F2] ${
        compact ? 'w-full p-[12px]' : 'w-[760px] max-w-[92vw] p-[16px]'
      }`}
      style={{
        backgroundImage:
          'linear-gradient(175deg, #21211E 0%, #151513 48%, #10100E 100%)',
        boxShadow:
          '0 42px 84px -26px rgba(20, 20, 18, 0.48), 0 12px 26px -12px rgba(20, 20, 18, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 0 -2px 0 rgba(0, 0, 0, 0.55)',
      }}
    >
      {/* TOP DECK: Speaker Grille · Mode Button · Recessed OLED · 4 Knobs */}
      <div className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-[10px] sm:gap-[14px]">
        <div
          aria-hidden="true"
          className="grid grid-cols-6 gap-[3.5px] rounded-[10px] bg-black/35 p-[9px] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.7)]"
        >
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="h-[3px] w-[3px] rounded-full bg-white/[0.14]"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleKeyPress((activeMode + 1) % CONSOLE_MODES.length)}
          aria-label="Cycle console chapter"
          className="hidden h-[46px] w-[58px] cursor-pointer flex-col items-center justify-center gap-[4px] rounded-[8px] border border-white/[0.08] bg-[#1F1F1C] font-mono text-[8.5px] uppercase tracking-[0.08em] text-[#FAF8F2]/68 transition-all duration-150 hover:border-white/[0.18] hover:text-[#FAF8F2] active:translate-y-[1px] sm:flex"
          style={{
            boxShadow:
              'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 4px rgba(0,0,0,0.45)',
          }}
        >
          <span className="h-[5px] w-[5px] rounded-full bg-[#E84133]" />
          <span>MODE</span>
        </button>

        <div
          className="relative flex h-[54px] min-w-0 flex-col justify-between overflow-hidden rounded-[8px] border border-white/[0.07] bg-[#090908] px-[12px] py-[8px] font-mono sm:h-[60px]"
          style={{
            boxShadow:
              'inset 0 3px 10px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          <div className="flex items-center justify-between gap-[8px] text-[8.5px] uppercase tracking-[0.08em]">
            <span className="inline-flex items-center gap-[5px] truncate text-[#FAF8F2]/85">
              <span
                className={`h-[4.5px] w-[4.5px] shrink-0 rounded-full ${
                  isScrollActive ? 'bg-[#E84133]' : 'bg-[#FAF8F2]/60'
                }`}
              />
              {mode.code}
            </span>
            <span className="hidden shrink-0 text-[#FAF8F2]/36 sm:inline">
              ROBIN-01
            </span>
          </div>

          <div className="flex items-end justify-between gap-[10px]">
            <div className="min-w-0">
              <div className="truncate text-[10px] font-medium tracking-[0.04em] text-[#FAF8F2]">
                {mode.title}
              </div>
              <div className="hidden truncate text-[8px] tracking-[0.06em] text-[#FAF8F2]/42 sm:block">
                {mode.subtitle}
              </div>
            </div>

            <div className="flex h-[18px] shrink-0 items-end gap-[2.5px]">
              {mode.wave.map((h, i) => (
                <span
                  key={i}
                  className="w-[2.5px] rounded-t-[1px] transition-all duration-300"
                  style={{
                    height: `${Math.max(20, h)}%`,
                    backgroundColor:
                      i === 4 || i === 5 ? '#E84133' : 'rgba(250, 248, 242, 0.45)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-[10px] md:flex">
          {[0, 1, 2, 3].map((knob) => {
            const angle = -45 + knob * 34 + activeMode * 24
            return (
              <div
                key={knob}
                className="relative flex h-[40px] w-[40px] items-center justify-center rounded-full border border-white/[0.09] bg-[#1F1F1D]"
                style={{
                  boxShadow:
                    '0 6px 12px rgba(0,0,0,0.55), inset 0 1px 1px rgba(255,255,255,0.14)',
                }}
              >
                <div
                  className="relative h-[28px] w-[28px] rounded-full bg-[#292926] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <span
                    className={`absolute top-[3px] left-1/2 h-[6px] w-[2px] -translate-x-1/2 rounded-full ${
                      knob === 0 ? 'bg-[#E84133]' : 'bg-[#FAF8F2]/70'
                    }`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ROW 2: Function Strip + 6 Numbered Selector Keys */}
      <div className="mt-[10px] grid grid-cols-[1.6fr_repeat(6,1fr)] gap-[6px]">
        <div className="flex items-center justify-between rounded-[7px] border border-white/[0.06] bg-[#1D1D1A] px-[10px] py-[8px] font-mono text-[9px] uppercase tracking-[0.06em] text-[#FAF8F2]/65">
          <span className="inline-flex items-center gap-[6px] truncate">
            <span className="inline-flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full bg-[#FAF8F2] text-[8.5px] font-bold text-[#141412]">
              R
            </span>
            <span className="truncate">RANA HOSEN</span>
          </span>
          <span className="hidden text-[#FAF8F2]/35 sm:inline">2026</span>
        </div>

        {[1, 2, 3, 4, 5, 6].map((num, idx) => {
          const isCurrent = idx === activeMode
          const isInteractive = idx < CONSOLE_MODES.length
          return (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(idx)}
              aria-label={isInteractive ? `Select ${CONSOLE_MODES[idx].code}` : `Key ${num}`}
              className={`relative flex h-[34px] cursor-pointer items-center justify-center rounded-[7px] border font-mono text-[10px] transition-all duration-200 tnum ${
                isCurrent
                  ? 'border-[#E84133]/75 bg-[#261B1A] text-[#FAF8F2]'
                  : 'border-white/[0.06] bg-[#1E1E1B] text-[#FAF8F2]/55 hover:border-white/[0.16] hover:text-[#FAF8F2]'
              } ${pressedKey === idx ? 'translate-y-[1px] scale-[0.97]' : ''}`}
              style={{
                boxShadow: isCurrent
                  ? '0 0 0 1px rgba(232,65,51,0.35), inset 0 1px 0 rgba(255,255,255,0.1)'
                  : 'inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 3px rgba(0,0,0,0.4)',
              }}
            >
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[4px] -right-[4px] h-[9px] w-[9px] rounded-full bg-[#E84133] shadow-[0_0_12px_rgba(232,65,51,0.9)]"
                />
              )}
              {num}
            </button>
          )
        })}
      </div>

      {/* ROW 3: Tactile Circular Synth Keybed */}
      <div className="mt-[8px] grid grid-cols-12 gap-[5px] sm:gap-[6px]">
        {Array.from({ length: 12 }).map((_, i) => {
          const isLightKey = i >= 8
          const isLit = i === activeMode * 3 + 1
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleKeyPress(i % CONSOLE_MODES.length)}
              aria-label={`Synth key ${i + 1}`}
              className="group relative flex h-[32px] cursor-pointer items-center justify-center rounded-[7px] border border-white/[0.06] bg-[#1C1C19] transition-transform duration-150 active:translate-y-[1px] sm:h-[38px]"
            >
              <span
                className={`flex h-[20px] w-[20px] items-center justify-center rounded-full transition-all duration-300 sm:h-[24px] sm:w-[24px] ${
                  isLit
                    ? 'bg-[#E84133] shadow-[0_0_16px_rgba(232,65,51,0.75)]'
                    : isLightKey
                      ? 'bg-[#E5E5E0] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] group-hover:bg-[#FFFFFF]'
                      : 'bg-[#5B5B56] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] group-hover:bg-[#70706A]'
                }`}
              />
            </button>
          )
        })}
      </div>

      {/* ROW 4: Bottom Control Strip */}
      <div className="mt-[6px] grid grid-cols-[1.6fr_repeat(8,1fr)_auto] items-center gap-[5px] sm:gap-[6px]">
        <div className="flex h-[28px] items-center gap-[6px] rounded-[6px] border border-white/[0.05] bg-[#1A1A18] px-[9px] font-mono text-[8.5px] uppercase tracking-[0.06em] text-[#FAF8F2]/48">
          <span className="h-[5px] w-[5px] rounded-full bg-[#E84133]" />
          <span className="truncate">STUDIO NOTE</span>
        </div>

        {['1', '2', '3', '4', '5', '6', '7', '8'].map((label) => (
          <div
            key={label}
            className="flex h-[28px] items-center justify-center rounded-[6px] border border-white/[0.05] bg-[#1B1B18] font-mono text-[9px] text-[#FAF8F2]/40 tnum"
          >
            {label}
          </div>
        ))}

        <div className="flex h-[28px] w-[28px] items-center justify-center rounded-[6px] border border-white/[0.05] bg-[#1B1B18]">
          <span className="h-[8px] w-[8px] rounded-full bg-[#E84133]" />
        </div>
      </div>
    </div>
  )
}

function MarqueeOrnament({ variant }: { variant: 'cube' | 'spiral' }) {
  if (variant === 'cube') {
    return (
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        stroke="#E84133"
        strokeWidth="1.75"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mx-[22px] inline-block shrink-0"
      >
        <polygon points="16,3 28,9.5 28,22.5 16,29 4,22.5 4,9.5" />
        <polyline points="4,9.5 16,16 28,9.5" />
        <line x1="16" y1="16" x2="16" y2="29" />
      </svg>
    )
  }

  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      stroke="#E84133"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
      className="mx-[22px] inline-block shrink-0"
    >
      <circle cx="16" cy="16" r="12" />
      <circle cx="16" cy="16" r="7.5" />
      <circle cx="16" cy="16" r="3" />
    </svg>
  )
}

function ScrollRevealWords({
  words,
  progress,
}: {
  words: { text: string; accent: boolean }[]
  progress: number
}) {
  return (
    <p className="mx-auto max-w-[780px] text-center text-[24px] font-medium leading-[1.32] tracking-[-0.028em] sm:text-[32px] lg:text-[36px]">
      {words.map((word, idx) => {
        const threshold = idx / Math.max(1, words.length - 1)
        const local = Math.min(1, Math.max(0, (progress - threshold * 0.72) / 0.28))
        const opacity = 0.16 + local * 0.84
        return (
          <span
            key={`${word.text}-${idx}`}
            style={{
              opacity,
              color: word.accent ? '#E84133' : '#141412',
              transition: 'opacity 120ms linear',
            }}
          >
            {word.text}{' '}
          </span>
        )
      })}
    </p>
  )
}

export function AboutSection() {
  const { lang } = useLanguage()
  const isJa = lang === 'ja'

  const desktopTrackRef = useRef<HTMLDivElement>(null)
  const consoleRigRef = useRef<HTMLDivElement>(null)
  const introTypeRef = useRef<HTMLDivElement>(null)
  const manifestoRef = useRef<HTMLDivElement>(null)
  const chapterDockRef = useRef<HTMLDivElement>(null)
  const marqueeARef = useRef<HTMLDivElement>(null)
  const marqueeBRef = useRef<HTMLDivElement>(null)
  const closingTypeRef = useRef<HTMLDivElement>(null)

  const [activeMode, setActiveMode] = useState(0)
  const [isScrollActive, setIsScrollActive] = useState(false)
  const [revealProgress1, setRevealProgress1] = useState(0)
  const [revealProgress2, setRevealProgress2] = useState(0)

  const manualModeLockRef = useRef<number>(0)

  const handleManualMode = (idx: number) => {
    manualModeLockRef.current = performance.now() + 2600
    setActiveMode(idx)
  }

  useEffect(() => {
    const trackEl = desktopTrackRef.current
    if (!trackEl) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRevealProgress1(1)
      setRevealProgress2(1)
      return
    }

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        onUpdate: (self) => {
          const p = self.progress
          setIsScrollActive(self.isActive)

          if (performance.now() > manualModeLockRef.current) {
            if (p < 0.34) setActiveMode(0)
            else if (p < 0.45) setActiveMode(1)
            else if (p < 0.85) setActiveMode(2)
            else setActiveMode(0)
          }

          const rig = consoleRigRef.current
          if (rig) {
            let xPercent = 0
            let yPercent = 0
            let scale = 1

            if (p < 0.14) {
              xPercent = 0
              yPercent = 0
              scale = 1
            } else if (p < 0.28) {
              const t = gsap.parseEase('power2.inOut')((p - 0.14) / 0.14)
              xPercent = t * 56
              yPercent = t * 4
              scale = 1 - t * 0.06
            } else if (p < 0.38) {
              xPercent = 56
              yPercent = 4
              scale = 0.94
            } else if (p < 0.5) {
              const t = gsap.parseEase('power2.inOut')((p - 0.38) / 0.12)
              xPercent = 56 * (1 - t)
              yPercent = 4 * (1 - t)
              scale = 0.94 + t * 0.06
            } else if (p < 0.58) {
              const t = gsap.parseEase('power2.inOut')((p - 0.5) / 0.08)
              xPercent = 0
              yPercent = -t * 145
              scale = 1 - t * 0.2
            } else if (p < 0.86) {
              xPercent = 0
              yPercent = -145
              scale = 0.8
            } else {
              const t = gsap.parseEase('power2.inOut')((p - 0.86) / 0.14)
              xPercent = 0
              yPercent = -145 * (1 - t)
              scale = 0.8 + t * 0.2
            }

            gsap.set(rig, { xPercent, yPercent, scale, force3D: true })
          }

          if (introTypeRef.current) {
            const fade = Math.max(0, 1 - p / 0.16)
            gsap.set(introTypeRef.current, {
              y: -p * 520,
              opacity: fade,
              force3D: true,
            })
          }

          if (manifestoRef.current) {
            const enter = gsap.utils.clamp(0, 1, (p - 0.18) / 0.09)
            const exit = gsap.utils.clamp(0, 1, (p - 0.36) / 0.08)
            const vis = enter * (1 - exit)
            gsap.set(manifestoRef.current, {
              opacity: vis,
              y: (1 - enter) * 32 - exit * 28,
              force3D: true,
            })
          }

          if (chapterDockRef.current) {
            const enter = gsap.utils.clamp(0, 1, (p - 0.54) / 0.06)
            const exit = gsap.utils.clamp(0, 1, (p - 0.84) / 0.06)
            const vis = enter * (1 - exit)
            const scrollTravel = gsap.utils.clamp(0, 1, (p - 0.55) / 0.31)
            gsap.set(chapterDockRef.current, {
              opacity: vis,
              y: 120 - scrollTravel * 560,
              force3D: true,
            })

            if (marqueeARef.current) {
              gsap.set(marqueeARef.current, {
                xPercent: -scrollTravel * 18,
                force3D: true,
              })
            }
            if (marqueeBRef.current) {
              gsap.set(marqueeBRef.current, {
                xPercent: -14 + scrollTravel * 18,
                force3D: true,
              })
            }
          }

          setRevealProgress1(gsap.utils.clamp(0, 1, (p - 0.58) / 0.11))
          setRevealProgress2(gsap.utils.clamp(0, 1, (p - 0.71) / 0.11))

          if (closingTypeRef.current) {
            const enter = gsap.utils.clamp(0, 1, (p - 0.87) / 0.1)
            gsap.set(closingTypeRef.current, {
              opacity: enter,
              y: (1 - enter) * 44,
              force3D: true,
            })
          }
        },
      })

      return () => st.kill()
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      id="about"
      aria-label="About Robin"
      className="relative -mx-[24px] overflow-x-clip md:-mx-[48px] lg:-mx-[112px]"
    >
      {/* DESKTOP (lg+): Full-Viewport Sticky Hardware Choreography */}
      <div ref={desktopTrackRef} className="relative hidden h-[520vh] lg:block">
        <div className="sticky top-[84px] flex h-[calc(100vh-84px)] w-full items-center justify-center overflow-hidden">
          {/* STAGE 1: Monumental Background Display Type */}
          <div
            ref={introTypeRef}
            className="pointer-events-none absolute inset-0 flex flex-col justify-between px-[56px] py-[28px] will-change-transform"
          >
            <div className="flex items-start justify-between text-[12px] font-medium tracking-[-0.01em] text-[#141412]/55">
              <span>{isJa ? 'ロビン・ホセン' : 'Robin Hosen'}</span>
              <span className="max-w-[220px] text-right leading-[1.45]">
                {isJa
                  ? 'バングラデシュ発、セルフメイドUIデザイナー。'
                  : 'Self-taught UI designer in Bangladesh.'}
              </span>
            </div>

            <div className="select-none text-center font-semibold leading-[0.84] tracking-[-0.06em] text-[#141412]">
              <div className="text-[clamp(110px,13.5vw,196px)]">robin</div>
              <div className="text-[clamp(110px,13.5vw,196px)]">hosen</div>
            </div>

            <div className="flex items-center justify-between text-[11.5px] font-medium tracking-[-0.01em] text-[#141412]/48">
              <span>web apps & design systems</span>
              <span>Figma · React · Three.js</span>
            </div>
          </div>

          {/* STAGE 2: Left Editorial Manifesto */}
          <div
            ref={manifestoRef}
            className="pointer-events-none absolute inset-y-0 left-0 flex w-[56%] flex-col justify-center pl-[72px] pr-[32px] opacity-0 will-change-transform xl:pl-[112px]"
          >
            <p className="text-[clamp(28px,3.1vw,42px)] font-medium leading-[1.18] tracking-[-0.03em] text-[#141412]">
              {isJa ? (
                <>
                  独学でUIデザインを学び、Figmaのトークン設計と{' '}
                  <span className="text-[#E84133]">Webアプリ</span>{' '}
                  の画面作りに集中し、静かで{' '}
                  <span className="text-[#E84133]">ムダのない</span>{' '}
                  体験を形にしています。
                </>
              ) : (
                <>
                  Self-taught UI designer focused on{' '}
                  <span className="text-[#E84133]">web applications</span>,
                  dashboards, and design systems—preferring{' '}
                  <span className="text-[#E84133]">quiet focus</span> over noise.
                </>
              )}
            </p>
          </div>

          {/* STAGE 4: Docked Editorial Chapter */}
          <div
            ref={chapterDockRef}
            className="pointer-events-none absolute inset-x-0 top-[26%] flex flex-col gap-[56px] opacity-0 will-change-transform"
          >
            <div className="w-full overflow-hidden">
              <div
                ref={marqueeARef}
                className="flex w-max items-center whitespace-nowrap text-[clamp(44px,5.2vw,68px)] font-semibold tracking-[-0.04em] text-[#141412] will-change-transform"
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  <span key={i} className="inline-flex items-center">
                    <span>figma to live code</span>
                    <MarqueeOrnament variant="cube" />
                  </span>
                ))}
              </div>
            </div>

            <div className="px-[72px] xl:px-[112px]">
              <ScrollRevealWords words={REVEAL_STORY_1} progress={revealProgress1} />

              <div className="mx-auto mt-[34px] grid max-w-[760px] grid-cols-2 gap-[40px] border-t border-[#141412]/[0.09] pt-[20px] text-[12.5px] leading-[1.6] text-[#141412]/62">
                <div>
                  <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
                    Workflow
                  </div>
                  Figma Auto Layout, design tokens, and AI-assisted prototyping
                  (Antigravity, Cursor, Claude Code) to turn ideas into real builds.
                </div>
                <div>
                  <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
                    Setup
                  </div>
                  Mac mini M1, monochrome and alabaster UIs, SF Pro Display &
                  IBM Plex Mono, and Arch/Hyprland VMs on the side.
                </div>
              </div>
            </div>

            <div className="w-full overflow-hidden">
              <div
                ref={marqueeBRef}
                className="flex w-max items-center whitespace-nowrap text-[clamp(44px,5.2vw,68px)] font-semibold tracking-[-0.04em] text-[#141412] will-change-transform"
              >
                {Array.from({ length: 4 }).map((_, i) => (
                  <span key={i} className="inline-flex items-center">
                    <span>bangladesh to japan</span>
                    <MarqueeOrnament variant="spiral" />
                  </span>
                ))}
              </div>
            </div>

            <div className="px-[72px] xl:px-[112px]">
              <ScrollRevealWords words={REVEAL_STORY_2} progress={revealProgress2} />

              <div className="mx-auto mt-[34px] grid max-w-[760px] grid-cols-2 gap-[40px] border-t border-[#141412]/[0.09] pt-[20px] text-[12.5px] leading-[1.6] text-[#141412]/62">
                <div>
                  <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
                    Experience
                  </div>
                  Worked remotely as a UI Designer at TarunSoft Pvt. Limited (Oct
                  2025 – Apr 2026) on product UI, components, and web pages.
                </div>
                <div>
                  <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
                    Outside work
                  </div>
                  Studying Japanese daily with Anki, WaniKani, BunPro &
                  Pimsleur toward Japan, cooking at home, and story-driven games.
                </div>
              </div>
            </div>
          </div>

          {/* STAGE 5: Closing Monumental Type */}
          <div
            ref={closingTypeRef}
            className="pointer-events-none absolute inset-0 flex flex-col justify-between px-[56px] py-[28px] opacity-0 will-change-transform"
          >
            <div className="flex items-start justify-between text-[12px] font-medium tracking-[-0.01em] text-[#141412]/55">
              <span>{isJa ? 'UIデザイナー' : 'UI Designer'}</span>
              <span>{isJa ? 'リモート勤務希望' : 'Open to remote UI roles'}</span>
            </div>

            <div className="select-none text-center font-semibold leading-[0.84] tracking-[-0.06em] text-[#141412]">
              <div className="text-[clamp(110px,13.5vw,196px)]">still</div>
              <div className="text-[clamp(110px,13.5vw,196px)]">learning</div>
            </div>

            <div className="flex items-center justify-between text-[11.5px] font-medium tracking-[-0.01em] text-[#141412]/48">
              <span>one screen at a time</span>
              <span>Pabna · Bangladesh</span>
            </div>
          </div>

          {/* HERO HARDWARE RIG */}
          <div
            ref={consoleRigRef}
            className="relative z-20 will-change-transform"
          >
            <RobinHardwareConsole
              activeMode={activeMode}
              isScrollActive={isScrollActive}
              onSelectMode={handleManualMode}
            />
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg) */}
      <div className="flex flex-col gap-[36px] px-[24px] py-[64px] md:px-[48px] lg:hidden">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#141412]/48">
            About · Robin Hosen
          </div>
          <h2 className="mt-[10px] text-[34px] font-semibold leading-[1.06] tracking-[-0.035em] text-[#141412]">
            Self-taught UI designer in Bangladesh.
          </h2>
        </div>

        <RobinHardwareConsole
          activeMode={activeMode}
          isScrollActive={false}
          onSelectMode={handleManualMode}
          compact
        />

        <p className="text-[22px] font-medium leading-[1.28] tracking-[-0.024em] text-[#141412]">
          Focused on <span className="text-[#E84133]">web applications</span>,
          dashboards, and design systems—preferring{' '}
          <span className="text-[#E84133]">quiet focus</span> over noise.
        </p>

        <div className="grid grid-cols-1 gap-[20px] border-t border-[#141412]/[0.09] pt-[20px] text-[13px] leading-[1.6] text-[#141412]/65 sm:grid-cols-2">
          <div>
            <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
              Workflow & Tools
            </div>
            Figma Auto Layout, design tokens, and AI-assisted 3D/web prototyping
            from a Mac mini M1.
          </div>
          <div>
            <div className="mb-[6px] font-mono text-[10px] uppercase tracking-[0.08em] text-[#141412]/42">
              Experience & Next Step
            </div>
            Former UI Designer at TarunSoft Pvt. Limited (Oct 2025 – Apr 2026).
            Studying Japanese daily toward relocating to Japan.
          </div>
        </div>
      </div>
    </section>
  )
}
