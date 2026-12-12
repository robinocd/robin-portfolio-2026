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
  { id: 0, code: '01', targetRatio: 0.04 },
  { id: 1, code: '02', targetRatio: 0.35 },
  { id: 2, code: '03', targetRatio: 0.65 },
  { id: 3, code: '04', targetRatio: 0.94 },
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

  const act1WrapRef = useRef<HTMLDivElement>(null)
  const act1TopWordRef = useRef<HTMLDivElement>(null)
  const act1BottomWordRef = useRef<HTMLDivElement>(null)

  const act2WrapRef = useRef<HTMLDivElement>(null)
  const act2NotesRef = useRef<HTMLDivElement>(null)

  const act3WrapRef = useRef<HTMLDivElement>(null)
  const act3NotesRef = useRef<HTMLDivElement>(null)

  const act4WrapRef = useRef<HTMLDivElement>(null)
  const act4TypeRef = useRef<HTMLDivElement>(null)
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

      const smooth = (v: number) => v * v * (3 - 2 * v)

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

        // ACT 1 (0.00 -> 0.19): Split monumental display type framing the centered 3D Puck
        if (act1WrapRef.current) {
          const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.1) / 0.1))
          gsap.set(act1WrapRef.current, {
            opacity: 1 - exit,
            force3D: true,
          })
          if (act1TopWordRef.current) {
            gsap.set(act1TopWordRef.current, {
              x: -exit * 52,
              y: -exit * 20,
              force3D: true,
            })
          }
          if (act1BottomWordRef.current) {
            gsap.set(act1BottomWordRef.current, {
              x: exit * 52,
              y: exit * 20,
              force3D: true,
            })
          }
        }

        // ACT 2 (0.20 -> 0.48): Left Borderless Editorial Copy · Right 3D Puck
        if (act2WrapRef.current) {
          const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.2) / 0.08))
          const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.42) / 0.065))
          const vis = enter * (1 - exit)

          gsap.set(act2WrapRef.current, {
            opacity: vis,
            y: (1 - enter) * 28 - exit * 22,
            force3D: true,
          })

          const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.23) / 0.13)
          const total = manifestoWordRefs.current.length
          manifestoWordRefs.current.forEach((span, idx) => {
            if (!span) return
            const threshold = total > 1 ? idx / total : 0
            const local = gsap.utils.clamp(
              0,
              1,
              (wordProgress - threshold * 0.72) / 0.28
            )
            span.style.opacity = String(0.18 + local * 0.82)
          })

          if (act2NotesRef.current) {
            const notesEnter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.26) / 0.09))
            gsap.set(act2NotesRef.current, {
              opacity: notesEnter,
              y: (1 - notesEnter) * 16,
              force3D: true,
            })
          }
        }

        // ACT 3 (0.51 -> 0.78): Left 3D Puck · Right Borderless Editorial Copy
        if (act3WrapRef.current) {
          const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.51) / 0.08))
          const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.72) / 0.065))
          const vis = enter * (1 - exit)

          gsap.set(act3WrapRef.current, {
            opacity: vis,
            y: (1 - enter) * 28 - exit * 22,
            force3D: true,
          })

          const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.54) / 0.13)
          const total = journeyWordRefs.current.length
          journeyWordRefs.current.forEach((span, idx) => {
            if (!span) return
            const threshold = total > 1 ? idx / total : 0
            const local = gsap.utils.clamp(
              0,
              1,
              (wordProgress - threshold * 0.72) / 0.28
            )
            span.style.opacity = String(0.18 + local * 0.82)
          })

          if (act3NotesRef.current) {
            const notesEnter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.57) / 0.09))
            gsap.set(act3NotesRef.current, {
              opacity: notesEnter,
              y: (1 - notesEnter) * 16,
              force3D: true,
            })
          }
        }

        // ACT 4 (0.80 -> 1.00): Pure Minimal Closing Lockup Below Upper-Center 3D Puck
        if (act4WrapRef.current) {
          const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.8) / 0.11))
          gsap.set(act4WrapRef.current, {
            opacity: enter,
            force3D: true,
          })
          if (act4TypeRef.current) {
            gsap.set(act4TypeRef.current, {
              y: (1 - enter) * 32,
              scale: 0.96 + enter * 0.04,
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
      {/* DESKTOP (lg+): 4-Act Sticky Stage with Hero 3D Companion Puck */}
      <div ref={desktopTrackRef} className="relative hidden h-[420vh] lg:block">
        <div className="sticky top-[84px] flex h-[calc(100vh-84px)] w-full items-center justify-center overflow-hidden">
          {/* ACT 1: Clean Split Monumental Display Type Framing the Centered 3D Puck */}
          <div
            ref={act1WrapRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-[56px] pb-[44px] will-change-transform xl:px-[96px]"
          >
            <div className="flex flex-col items-center justify-center select-none">
              <div
                ref={act1TopWordRef}
                className="text-[clamp(78px,9.4vw,138px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform"
              >
                robin
              </div>

              <div
                className="h-[clamp(225px,34vh,325px)] w-full shrink-0"
                aria-hidden="true"
              />

              <div
                ref={act1BottomWordRef}
                className="text-[clamp(78px,9.4vw,138px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform"
              >
                hosen
              </div>
            </div>
          </div>

          {/* ACT 2: Left Borderless Video-Style Editorial Typography · Right 3D Puck */}
          <div
            ref={act2WrapRef}
            className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-[54%] items-center pl-[56px] pr-[24px] pb-[44px] opacity-0 will-change-transform xl:pl-[104px] xl:pr-[32px]"
          >
            <div className="w-full max-w-[540px]">
              {isJa ? (
                <p className="text-[clamp(26px,2.75vw,38px)] font-medium leading-[1.24] tracking-[-0.025em] text-[#141412]">
                  独学でUIデザインを学び、Figmaのトークン設計と{' '}
                  <span className="font-editorial italic text-[#E84133]">Webアプリ</span>{' '}
                  の画面作りに集中し、静かで{' '}
                  <span className="font-editorial italic text-[#E84133]">ムダのない</span>{' '}
                  体験を形にしています。
                </p>
              ) : (
                <p className="text-[clamp(26px,2.75vw,38px)] font-medium leading-[1.18] tracking-[-0.032em] text-[#141412]">
                  {MANIFESTO_EN.map((token, idx) => (
                    <span
                      key={`${token.text}-${idx}`}
                      ref={(el) => {
                        manifestoWordRefs.current[idx] = el
                      }}
                      className={token.accent ? 'font-editorial italic font-normal' : undefined}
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
                ref={act2NotesRef}
                className="mt-[40px] grid grid-cols-2 gap-[36px] opacity-0 will-change-transform"
              >
                <div>
                  <div className="mb-[8px] text-[11px] font-medium tracking-[-0.005em] text-[#141412]/42">
                    Workflow
                  </div>
                  <p className="text-[12.5px] leading-[1.6] tracking-[-0.005em] text-[#141412]/72">
                    Figma Auto Layout, design tokens, and AI-assisted
                    prototyping (Antigravity, Cursor, Claude Code) to turn
                    concepts into live builds.
                  </p>
                </div>

                <div>
                  <div className="mb-[8px] text-[11px] font-medium tracking-[-0.005em] text-[#141412]/42">
                    Setup
                  </div>
                  <p className="text-[12.5px] leading-[1.6] tracking-[-0.005em] text-[#141412]/72">
                    Mac mini M1, monochrome & alabaster UIs, SF Pro Display &
                    IBM Plex Mono, and Arch/Hyprland VMs on the side.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ACT 3: Left 3D Puck · Right Borderless Video-Style Editorial Typography */}
          <div
            ref={act3WrapRef}
            className="pointer-events-none absolute inset-y-0 right-0 z-10 flex w-[54%] items-center justify-end pl-[24px] pr-[56px] pb-[44px] opacity-0 will-change-transform xl:pl-[32px] xl:pr-[104px]"
          >
            <div className="w-full max-w-[540px]">
              {isJa ? (
                <p className="text-[clamp(24px,2.55vw,35px)] font-medium leading-[1.28] tracking-[-0.024em] text-[#141412]">
                  構造的な{' '}
                  <span className="font-editorial italic text-[#E84133]">Figma設計</span>{' '}
                  とAI活用プロトタイピングを組み合わせ、バングラデシュからリモートで制作しながら日本を目指して日本語を学んでいます。
                </p>
              ) : (
                <p className="text-[clamp(24px,2.55vw,35px)] font-medium leading-[1.2] tracking-[-0.03em] text-[#141412]">
                  {JOURNEY_EN.map((token, idx) => (
                    <span
                      key={`${token.text}-${idx}`}
                      ref={(el) => {
                        journeyWordRefs.current[idx] = el
                      }}
                      className={token.accent ? 'font-editorial italic font-normal' : undefined}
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
                ref={act3NotesRef}
                className="mt-[40px] grid grid-cols-2 gap-[36px] opacity-0 will-change-transform"
              >
                <div>
                  <div className="mb-[8px] text-[11px] font-medium tracking-[-0.005em] text-[#141412]/42">
                    Experience
                  </div>
                  <p className="text-[12.5px] leading-[1.6] tracking-[-0.005em] text-[#141412]/72">
                    Worked remotely as a UI Designer at TarunSoft Pvt. Limited
                    (Oct 2025 – Apr 2026) on product UI, reusable components,
                    and web pages.
                  </p>
                </div>

                <div>
                  <div className="mb-[8px] text-[11px] font-medium tracking-[-0.005em] text-[#141412]/42">
                    Outside work
                  </div>
                  <p className="text-[12.5px] leading-[1.6] tracking-[-0.005em] text-[#141412]/72">
                    Studying Japanese daily with Anki, WaniKani, BunPro &
                    Pimsleur toward Japan, home cooking, and story-driven games.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ACT 4: Pure Minimal Closing Lockup Below Upper-Center 3D Puck */}
          <div
            ref={act4WrapRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-end px-[56px] pb-[92px] opacity-0 will-change-transform xl:px-[96px]"
          >
            <div
              ref={act4TypeRef}
              className="select-none text-center will-change-transform"
            >
              <div className="text-[clamp(64px,8vw,118px)] font-semibold leading-[0.94] tracking-[-0.055em] text-[#141412]">
                still{' '}
                <span className="font-editorial font-normal tracking-[-0.02em]">
                  learning
                </span>
              </div>
            </div>
          </div>

          {/* HERO 3D COMPANION PUCK STAGE */}
          <AboutPuck3D choreographyRef={puckStateRef} />

          {/* Bottom Minimal Progress Rail */}
          <div className="absolute inset-x-0 bottom-[18px] z-30 flex items-center justify-between gap-[20px] px-[56px] xl:px-[96px]">
            <div className="relative h-[2px] w-[140px] overflow-hidden rounded-full bg-[#141412]/[0.1]">
              <div
                ref={progressBarFillRef}
                className="h-full w-full origin-left bg-[#E84133] will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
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

      {/* MOBILE / TABLET (< lg): Matching Borderless Editorial Flow */}
      <div className="flex flex-col gap-[32px] px-[24px] py-[56px] md:px-[48px] lg:hidden">
        <AboutPuck3D compact />

        <p className="text-[24px] font-medium leading-[1.24] tracking-[-0.028em] text-[#141412]">
          Self-taught UI designer focused on{' '}
          <span className="font-editorial italic font-normal text-[#E84133]">
            web applications
          </span>
          , dashboards, and design systems—preferring{' '}
          <span className="font-editorial italic font-normal text-[#E84133]">
            quiet focus
          </span>{' '}
          over noise.
        </p>

        <div className="grid grid-cols-1 gap-[24px] pt-[4px] sm:grid-cols-2">
          <div>
            <div className="mb-[6px] text-[11px] font-medium text-[#141412]/42">
              Workflow & Setup
            </div>
            <p className="text-[13px] leading-[1.6] text-[#141412]/72">
              Figma Auto Layout, design tokens, and AI-assisted 3D/web
              prototyping on a Mac mini M1.
            </p>
          </div>
          <div>
            <div className="mb-[6px] text-[11px] font-medium text-[#141412]/42">
              Experience & Outside work
            </div>
            <p className="text-[13px] leading-[1.6] text-[#141412]/72">
              Former UI Designer at TarunSoft Pvt. Limited (Oct 2025 – Apr
              2026). Studying Japanese daily toward Japan.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
