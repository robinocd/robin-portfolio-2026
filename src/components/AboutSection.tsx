import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../context/LanguageContext'
import { scrollState } from '../lib/scroll'
import { AboutPuck3D, type AboutPuckChoreography } from './AboutPuck3D'

gsap.registerPlugin(ScrollTrigger)

interface RevealToken {
  text: string
  accent?: boolean
}

const MANIFESTO_EN: RevealToken[] = [
  { text: 'Self-taught' },
  { text: 'UI' },
  { text: 'designer' },
  { text: 'focused' },
  { text: 'on' },
  { text: 'web', accent: true },
  { text: 'applications,', accent: true },
  { text: 'dashboards,' },
  { text: 'and' },
  { text: 'design' },
  { text: 'systems—preferring' },
  { text: 'quiet', accent: true },
  { text: 'focus', accent: true },
  { text: 'over' },
  { text: 'noise.' },
]

const JOURNEY_EN: RevealToken[] = [
  { text: 'I' },
  { text: 'pair' },
  { text: 'structured' },
  { text: 'Figma', accent: true },
  { text: 'systems', accent: true },
  { text: 'with' },
  { text: 'AI-assisted' },
  { text: '3D' },
  { text: 'and' },
  { text: 'web' },
  { text: 'prototypes—working' },
  { text: 'remotely' },
  { text: 'from' },
  { text: 'Bangladesh,', accent: true },
  { text: 'learning' },
  { text: 'Japanese' },
  { text: 'daily' },
  { text: 'toward' },
  { text: 'Japan.', accent: true },
]

const ACTS = [
  { id: 0, code: '01', label: 'Intro', targetRatio: 0.04 },
  { id: 1, code: '02', label: 'Approach', targetRatio: 0.35 },
  { id: 2, code: '03', label: 'Craft', targetRatio: 0.65 },
  { id: 3, code: '04', label: 'Now', targetRatio: 0.94 },
]

export function AboutSection() {
  const { lang } = useLanguage()
  const isJa = lang === 'ja'

  const desktopTrackRef = useRef<HTMLDivElement>(null)
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null)
  const puckStateRef = useRef<AboutPuckChoreography>({
    progress: 0,
    act: 0,
    inView: true,
  })

  // Act DOM refs (all animated directly via GSAP — zero React re-render jank on scroll)
  const act1WrapRef = useRef<HTMLDivElement>(null)
  const act1TopWordRef = useRef<HTMLDivElement>(null)
  const act1BottomWordRef = useRef<HTMLDivElement>(null)
  const act2WrapRef = useRef<HTMLDivElement>(null)
  const act2SpecsRef = useRef<HTMLDivElement>(null)
  const act3WrapRef = useRef<HTMLDivElement>(null)
  const act3SpecsRef = useRef<HTMLDivElement>(null)
  const act4WrapRef = useRef<HTMLDivElement>(null)
  const act4TypeRef = useRef<HTMLDivElement>(null)
  const bgRibbonRef = useRef<HTMLDivElement>(null)
  const progressBarFillRef = useRef<HTMLDivElement>(null)

  const manifestoWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const journeyWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const lastActRef = useRef<number>(0)
  const [activeAct, setActiveAct] = useState<number>(0)

  useEffect(() => {
    const trackEl = desktopTrackRef.current
    if (!trackEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px)', () => {
      if (prefersReducedMotion) {
        manifestoWordRefs.current.forEach((el) => {
          if (el) el.style.opacity = '1'
        })
        journeyWordRefs.current.forEach((el) => {
          if (el) el.style.opacity = '1'
        })
        return
      }

      const paintChoreography = (p: number) => {
        const clamped = Math.min(1, Math.max(0, p))
        const currentAct =
          clamped < 0.22 ? 0 : clamped < 0.5 ? 1 : clamped < 0.8 ? 2 : 3

        puckStateRef.current.progress = clamped
        puckStateRef.current.act = currentAct

        if (currentAct !== lastActRef.current) {
          lastActRef.current = currentAct
          setActiveAct(currentAct)
        }

        if (progressBarFillRef.current) {
          progressBarFillRef.current.style.transform = `scaleX(${clamped})`
        }

        // Subtle atmospheric background kinetic drift
        if (bgRibbonRef.current) {
          const ribbonAlpha =
            gsap.utils.clamp(0, 1, (clamped - 0.16) / 0.1) *
            (1 - gsap.utils.clamp(0, 1, (clamped - 0.78) / 0.1))
          gsap.set(bgRibbonRef.current, {
            xPercent: -clamped * 22,
            opacity: ribbonAlpha * 0.042,
            force3D: true,
          })
        }

        // ACT 1 (0.00 -> 0.20): Split monumental display type around centered 3D Puck
        if (act1WrapRef.current) {
          const exit = gsap.utils.clamp(0, 1, (clamped - 0.1) / 0.11)
          const easedExit = exit * exit * (3 - 2 * exit)
          gsap.set(act1WrapRef.current, {
            opacity: 1 - easedExit,
            pointerEvents: easedExit > 0.9 ? 'none' : 'auto',
            force3D: true,
          })
          if (act1TopWordRef.current) {
            gsap.set(act1TopWordRef.current, {
              x: -easedExit * 54,
              y: -easedExit * 22,
              force3D: true,
            })
          }
          if (act1BottomWordRef.current) {
            gsap.set(act1BottomWordRef.current, {
              x: easedExit * 54,
              y: easedExit * 22,
              force3D: true,
            })
          }
        }

        // ACT 2 (0.20 -> 0.49): Left Manifesto + Specs (Puck sits cleanly on Right)
        if (act2WrapRef.current) {
          const enter = gsap.utils.clamp(0, 1, (clamped - 0.19) / 0.08)
          const exit = gsap.utils.clamp(0, 1, (clamped - 0.42) / 0.07)
          const easedEnter = enter * enter * (3 - 2 * enter)
          const easedExit = exit * exit * (3 - 2 * exit)
          const vis = easedEnter * (1 - easedExit)

          gsap.set(act2WrapRef.current, {
            opacity: vis,
            y: (1 - easedEnter) * 32 - easedExit * 26,
            force3D: true,
          })

          // Per-word progressive scrub reveal (DOM-only, 60fps)
          const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.22) / 0.14)
          const total = manifestoWordRefs.current.length
          manifestoWordRefs.current.forEach((span, idx) => {
            if (!span) return
            const threshold = total > 1 ? idx / total : 0
            const local = gsap.utils.clamp(0, 1, (wordProgress - threshold * 0.72) / 0.28)
            span.style.opacity = String(0.18 + local * 0.82)
          })

          if (act2SpecsRef.current) {
            const specEnter = gsap.utils.clamp(0, 1, (clamped - 0.28) / 0.09)
            gsap.set(act2SpecsRef.current, {
              opacity: specEnter,
              y: (1 - specEnter) * 16,
              force3D: true,
            })
          }
        }

        // ACT 3 (0.50 -> 0.79): Right Craft & Journey Story (Puck sits cleanly on Left)
        if (act3WrapRef.current) {
          const enter = gsap.utils.clamp(0, 1, (clamped - 0.5) / 0.08)
          const exit = gsap.utils.clamp(0, 1, (clamped - 0.72) / 0.07)
          const easedEnter = enter * enter * (3 - 2 * enter)
          const easedExit = exit * exit * (3 - 2 * exit)
          const vis = easedEnter * (1 - easedExit)

          gsap.set(act3WrapRef.current, {
            opacity: vis,
            y: (1 - easedEnter) * 32 - easedExit * 26,
            force3D: true,
          })

          const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.53) / 0.14)
          const total = journeyWordRefs.current.length
          journeyWordRefs.current.forEach((span, idx) => {
            if (!span) return
            const threshold = total > 1 ? idx / total : 0
            const local = gsap.utils.clamp(0, 1, (wordProgress - threshold * 0.72) / 0.28)
            span.style.opacity = String(0.18 + local * 0.82)
          })

          if (act3SpecsRef.current) {
            const specEnter = gsap.utils.clamp(0, 1, (clamped - 0.59) / 0.09)
            gsap.set(act3SpecsRef.current, {
              opacity: specEnter,
              y: (1 - specEnter) * 16,
              force3D: true,
            })
          }
        }

        // ACT 4 (0.79 -> 1.00): Closing Lockup cleanly below the centered 3D Puck
        if (act4WrapRef.current) {
          const enter = gsap.utils.clamp(0, 1, (clamped - 0.8) / 0.11)
          const easedEnter = enter * enter * (3 - 2 * enter)
          gsap.set(act4WrapRef.current, {
            opacity: easedEnter,
            force3D: true,
          })
          if (act4TypeRef.current) {
            gsap.set(act4TypeRef.current, {
              y: (1 - easedEnter) * 34,
              scale: 0.96 + easedEnter * 0.04,
              force3D: true,
            })
          }
        }
      }

      paintChoreography(0)

      const st = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        onUpdate: (self) => {
          scrollTriggerRef.current = self
          puckStateRef.current.inView = self.isActive
          paintChoreography(self.progress)
        },
        onRefresh: (self) => {
          scrollTriggerRef.current = self
          paintChoreography(self.progress)
        },
      })

      scrollTriggerRef.current = st

      return () => {
        scrollTriggerRef.current = null
        st.kill()
      }
    })

    return () => mm.revert()
  }, [])

  const scrollToAct = useCallback((ratio: number) => {
    const st = scrollTriggerRef.current
    if (!st) return
    const targetY = st.start + (st.end - st.start) * ratio
    if (scrollState.lenis && typeof scrollState.lenis.scrollTo === 'function') {
      scrollState.lenis.scrollTo(targetY, { duration: 1.1 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  return (
    <section
      id="about"
      aria-label="About Robin"
      className="relative -mx-[24px] overflow-x-clip md:-mx-[48px] lg:-mx-[112px]"
    >
      {/* DESKTOP (lg+): 4-Act Cinematic Sticky Stage with Hero 3D Companion Puck */}
      <div ref={desktopTrackRef} className="relative hidden h-[420vh] lg:block">
        <div className="sticky top-[84px] flex h-[calc(100vh-84px)] w-full items-center justify-center overflow-hidden">
          {/* Ultra-Subtle Atmospheric Background Typography Drift */}
          <div
            ref={bgRibbonRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 overflow-hidden opacity-0 select-none will-change-transform"
          >
            <div className="whitespace-nowrap text-[clamp(110px,13vw,180px)] font-semibold tracking-[-0.055em] text-[#141412]">
              figma to live code · bangladesh to japan · quiet craft · tactile systems ·
            </div>
          </div>

          {/* ACT 1: Split Monumental Display Type Framing the Centered 3D Puck (Zero Overlap) */}
          <div
            ref={act1WrapRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-[56px] pt-[24px] pb-[64px] will-change-transform xl:px-[96px]"
          >
            <div className="flex items-start justify-between text-[12px] font-medium tracking-[-0.01em] text-[#141412]/50">
              <span>{isJa ? 'ロビン・ホセン' : 'Robin Hosen'}</span>
              <span className="max-w-[240px] text-right leading-[1.45]">
                {isJa
                  ? 'バングラデシュ発、セルフメイドUIデザイナー。'
                  : 'Self-taught UI designer in Bangladesh.'}
              </span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-between py-[12px] select-none">
              <div
                ref={act1TopWordRef}
                className="text-[clamp(76px,9.2vw,136px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform"
              >
                robin
              </div>

              {/* Dedicated clear focal window for the 3D Companion Puck */}
              <div className="h-[clamp(210px,32vh,310px)] w-full shrink-0" aria-hidden="true" />

              <div
                ref={act1BottomWordRef}
                className="text-[clamp(76px,9.2vw,136px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform"
              >
                hosen
              </div>
            </div>
          </div>

          {/* ACT 2: Left Editorial Manifesto · Right 3D Puck Pedestal */}
          <div
            ref={act2WrapRef}
            className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-[54%] flex-col justify-center pl-[56px] pr-[24px] pb-[44px] opacity-0 will-change-transform xl:pl-[96px] xl:pr-[40px]"
          >
            <div className="mb-[18px] flex items-center gap-[9px] font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#141412]/52">
              <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#E84133]" />
              <span>{isJa ? '01 / アプローチ' : '01 / Approach'}</span>
            </div>

            {isJa ? (
              <p className="text-[clamp(26px,2.75vw,38px)] font-medium leading-[1.24] tracking-[-0.025em] text-[#141412]">
                独学でUIデザインを学び、Figmaのトークン設計と{' '}
                <span className="text-[#E84133]">Webアプリ</span>{' '}
                の画面作りに集中し、静かで{' '}
                <span className="text-[#E84133]">ムダのない</span>{' '}
                体験を形にしています。
              </p>
            ) : (
              <p className="text-[clamp(26px,2.75vw,38px)] font-medium leading-[1.2] tracking-[-0.032em] text-[#141412]">
                {MANIFESTO_EN.map((token, idx) => (
                  <span
                    key={`${token.text}-${idx}`}
                    ref={(el) => {
                      manifestoWordRefs.current[idx] = el
                    }}
                    style={{
                      opacity: 0.18,
                      color: token.accent ? '#E84133' : '#141412',
                      transition: 'opacity 110ms linear',
                    }}
                  >
                    {token.text}{' '}
                  </span>
                ))}
              </p>
            )}

            <div
              ref={act2SpecsRef}
              className="mt-[32px] grid grid-cols-2 gap-[28px] border-t border-[#141412]/[0.09] pt-[20px] text-[12.5px] leading-[1.6] text-[#141412]/62 opacity-0 will-change-transform"
            >
              <div>
                <div className="mb-[6px] font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#141412]/40">
                  Workflow
                </div>
                Figma Auto Layout, design tokens, and AI-assisted prototyping
                (Antigravity, Cursor, Claude Code) to ship real builds.
              </div>
              <div>
                <div className="mb-[6px] font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#141412]/40">
                  Setup
                </div>
                Mac mini M1, monochrome & alabaster UIs, SF Pro Display & IBM
                Plex Mono, and Arch/Hyprland VMs on the side.
              </div>
            </div>
          </div>

          {/* ACT 3: Left 3D Puck Pedestal · Right Craft & Journey Story */}
          <div
            ref={act3WrapRef}
            className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[54%] flex-col justify-center pl-[24px] pr-[56px] pb-[44px] opacity-0 will-change-transform xl:pl-[40px] xl:pr-[96px]"
          >
            <div className="mb-[18px] flex items-center gap-[9px] font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-[#141412]/52">
              <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#E84133]" />
              <span>{isJa ? '02 / クラフトと方向性' : '02 / Craft & Direction'}</span>
            </div>

            {isJa ? (
              <p className="text-[clamp(24px,2.55vw,35px)] font-medium leading-[1.28] tracking-[-0.024em] text-[#141412]">
                構造的な <span className="text-[#E84133]">Figma設計</span> とAI活用プロトタイピングを組み合わせ、バングラデシュからリモートで制作しながら日本を目指して日本語を学んでいます。
              </p>
            ) : (
              <p className="text-[clamp(24px,2.55vw,35px)] font-medium leading-[1.22] tracking-[-0.03em] text-[#141412]">
                {JOURNEY_EN.map((token, idx) => (
                  <span
                    key={`${token.text}-${idx}`}
                    ref={(el) => {
                      journeyWordRefs.current[idx] = el
                    }}
                    style={{
                      opacity: 0.18,
                      color: token.accent ? '#E84133' : '#141412',
                      transition: 'opacity 110ms linear',
                    }}
                  >
                    {token.text}{' '}
                  </span>
                ))}
              </p>
            )}

            <div
              ref={act3SpecsRef}
              className="mt-[32px] grid grid-cols-2 gap-[28px] border-t border-[#141412]/[0.09] pt-[20px] text-[12.5px] leading-[1.6] text-[#141412]/62 opacity-0 will-change-transform"
            >
              <div>
                <div className="mb-[6px] font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#141412]/40">
                  Experience
                </div>
                Worked remotely as a UI Designer at TarunSoft Pvt. Limited (Oct
                2025 – Apr 2026) on product UI, components, and web pages.
              </div>
              <div>
                <div className="mb-[6px] font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#141412]/40">
                  Outside work
                </div>
                Studying Japanese daily with Anki, WaniKani, BunPro & Pimsleur
                toward Japan, cooking at home, and story-driven games.
              </div>
            </div>
          </div>

          {/* ACT 4: Closing Lockup Cleanly Framed Below the Centered 3D Puck */}
          <div
            ref={act4WrapRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-[56px] pt-[24px] pb-[64px] opacity-0 will-change-transform xl:px-[96px]"
          >
            <div className="flex items-start justify-between text-[12px] font-medium tracking-[-0.01em] text-[#141412]/50">
              <span>{isJa ? 'UIデザイナー' : 'UI Designer'}</span>
              <span>{isJa ? 'リモート勤務希望' : 'Open to remote UI roles'}</span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-end pb-[24px]">
              <div
                ref={act4TypeRef}
                className="select-none text-center will-change-transform"
              >
                <div className="text-[clamp(62px,7.8vw,116px)] font-semibold leading-[0.94] tracking-[-0.055em] text-[#141412]">
                  still <span className="font-editorial font-normal tracking-[-0.02em]">learning</span>
                </div>
                <div className="mt-[14px] font-mono text-[11px] uppercase tracking-[0.1em] text-[#141412]/46">
                  one screen at a time · Pabna, Bangladesh
                </div>
              </div>
            </div>
          </div>

          {/* HERO 3D COMPANION PUCK STAGE (Full-Viewport, Zero Clipping, Clickable) */}
          <AboutPuck3D choreographyRef={puckStateRef} />

          {/* Bottom Precision 4-Act Progress Rail */}
          <div className="absolute inset-x-0 bottom-[18px] z-30 flex items-center justify-between gap-[20px] px-[56px] xl:px-[96px]">
            <div className="flex items-center gap-[12px]">
              <div className="relative h-[2px] w-[140px] overflow-hidden rounded-full bg-[#141412]/[0.1]">
                <div
                  ref={progressBarFillRef}
                  className="h-full w-full origin-left bg-[#E84133] will-change-transform"
                  style={{ transform: 'scaleX(0)' }}
                />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#141412]/42">
                Click puck to interact
              </span>
            </div>

            <div
              className="inline-flex items-center gap-[4px] rounded-[10px] border border-[#141412]/[0.08] bg-[#FAF9F6]/85 p-[3px] backdrop-blur-sm"
              role="tablist"
              aria-label="About chapters"
            >
              {ACTS.map((item) => {
                const selected = item.id === activeAct
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => scrollToAct(item.targetRatio)}
                    className={`cursor-pointer rounded-[7px] px-[9px] py-[4px] font-mono text-[10px] font-medium tracking-[0.04em] transition-all duration-150 tnum ${
                      selected
                        ? 'bg-[#141412] text-[#FAF8F2]'
                        : 'text-[#141412]/48 hover:bg-[#141412]/[0.06] hover:text-[#141412]'
                    }`}
                  >
                    {item.code}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET (< lg): Clean Editorial Flow with Interactive 3D Puck (No Section Title) */}
      <div className="flex flex-col gap-[28px] px-[24px] py-[64px] md:px-[48px] lg:hidden">
        <AboutPuck3D compact />

        <h2 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#141412]">
          Self-taught UI designer in Bangladesh.
        </h2>

        <p className="text-[20px] font-medium leading-[1.32] tracking-[-0.022em] text-[#141412]">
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
