import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLanguage } from '../context/LanguageContext'
import type { AboutPuckChoreography } from './AboutPuck3D'
const AboutPuck3D = lazy(() => import('./AboutPuck3D').then((m) => ({ default: m.AboutPuck3D })))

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

export function AboutSection() {
  const [mountPuck, setMountPuck] = useState(false)

  useEffect(() => {
    const el = document.getElementById('about')
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMountPuck(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMountPuck(true)
          io.disconnect()
        }
      },
      { rootMargin: '900px 0px', threshold: 0 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const { lang } = useLanguage()
  const isJa = lang === 'ja'

  const trackRef = useRef<HTMLDivElement>(null)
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

  const manifestoWordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const journeyWordRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const trackEl = trackRef.current
    if (!trackEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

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

      const isMobile = window.innerWidth < 1024
      const driftX = isMobile ? 28 : 52

      if (act1WrapRef.current) {
        const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.1) / 0.1))
        gsap.set(act1WrapRef.current, {
          opacity: 1 - exit,
          force3D: true,
        })
        if (act1TopWordRef.current) {
          gsap.set(act1TopWordRef.current, {
            x: -exit * driftX,
            y: -exit * 18,
            force3D: true,
          })
        }
        if (act1BottomWordRef.current) {
          gsap.set(act1BottomWordRef.current, {
            x: exit * driftX,
            y: exit * 18,
            force3D: true,
          })
        }
      }

      if (act2WrapRef.current) {
        const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.2) / 0.08))
        const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.42) / 0.065))
        const vis = enter * (1 - exit)

        gsap.set(act2WrapRef.current, {
          opacity: vis,
          y: (1 - enter) * 24 - exit * 20,
          force3D: true,
        })

        const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.21) / 0.10)
        const total = manifestoWordRefs.current.length
        manifestoWordRefs.current.forEach((span, idx) => {
          if (!span) return
          const threshold = total > 1 ? idx / total : 0
          const local = gsap.utils.clamp(
            0,
            1,
            (wordProgress - threshold * 0.72) / 0.28
          )
          span.style.opacity = String(0.42 + local * 0.58)
        })

        if (act2NotesRef.current) {
          const notesEnter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.26) / 0.09))
          gsap.set(act2NotesRef.current, {
            opacity: notesEnter,
            y: (1 - notesEnter) * 14,
            force3D: true,
          })
        }
      }

      if (act3WrapRef.current) {
        const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.51) / 0.08))
        const exit = smooth(gsap.utils.clamp(0, 1, (clamped - 0.72) / 0.065))
        const vis = enter * (1 - exit)

        gsap.set(act3WrapRef.current, {
          opacity: vis,
          y: (1 - enter) * 24 - exit * 20,
          force3D: true,
        })

        const wordProgress = gsap.utils.clamp(0, 1, (clamped - 0.52) / 0.10)
        const total = journeyWordRefs.current.length
        journeyWordRefs.current.forEach((span, idx) => {
          if (!span) return
          const threshold = total > 1 ? idx / total : 0
          const local = gsap.utils.clamp(
            0,
            1,
            (wordProgress - threshold * 0.72) / 0.28
          )
          span.style.opacity = String(0.42 + local * 0.58)
        })

        if (act3NotesRef.current) {
          const notesEnter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.57) / 0.09))
          gsap.set(act3NotesRef.current, {
            opacity: notesEnter,
            y: (1 - notesEnter) * 14,
            force3D: true,
          })
        }
      }

      if (act4WrapRef.current) {
        const enter = smooth(gsap.utils.clamp(0, 1, (clamped - 0.8) / 0.11))
        gsap.set(act4WrapRef.current, {
          opacity: enter,
          force3D: true,
        })
        if (act4TypeRef.current) {
          gsap.set(act4TypeRef.current, {
            y: (1 - enter) * 28,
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
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        puckStateRef.current.inView = self.isActive
        paintChoreography(self.progress)
      },
      onRefresh: (self) => {
        paintChoreography(self.progress)
      },
    })

    return () => {
      st.kill()
    }
  }, [])

  return (
    <section
      id="about"
      aria-label="About Robin"
      className="relative -mx-[24px] overflow-x-clip md:-mx-[48px] lg:-mx-[112px]"
    >
      <h2 className="sr-only">About Robin Rana</h2>
      {/* Unified Responsive 4-Act Sticky Stage (Mobile + Desktop) */}
      <div ref={trackRef} className="relative h-[250vh] lg:h-[420vh]">
        <div className="sticky top-[132px] flex h-[calc(100svh-132px)] w-full items-center justify-center overflow-hidden lg:top-[84px] lg:h-[calc(100vh-84px)]">
          {/* ACT 1: Clean Split Monumental Display Type Framing the Centered 3D Puck */}
          <div
            ref={act1WrapRef}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-[24px] will-change-transform md:px-[48px] lg:px-[56px] xl:px-[96px]"
          >
            <div className="flex flex-col items-center justify-center select-none">
              <div
                ref={act1TopWordRef}
                className="text-[clamp(56px,15vw,92px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform lg:text-[clamp(78px,9.4vw,138px)]"
              >
                robin
              </div>

              <div
                className="h-[clamp(196px,28svh,245px)] w-full shrink-0 lg:h-[clamp(225px,34vh,325px)]"
                aria-hidden="true"
              />

              <div
                ref={act1BottomWordRef}
                className="text-[clamp(56px,15vw,92px)] font-semibold leading-[0.88] tracking-[-0.058em] text-[#141412] will-change-transform lg:text-[clamp(78px,9.4vw,138px)]"
              >
                rana
              </div>
            </div>
          </div>

          {/* ACT 2: Borderless Editorial Copy (Lower Stage on Mobile, Left on Desktop) */}
          <div
            ref={act2WrapRef}
            className="pointer-events-none absolute inset-x-0 top-[28%] bottom-0 z-10 flex items-center justify-center px-[24px] opacity-0 will-change-transform md:px-[48px] lg:inset-y-0 lg:right-auto lg:left-0 lg:top-0 lg:w-[54%] lg:justify-start lg:pl-[56px] lg:pr-[24px] xl:pl-[104px] xl:pr-[32px]"
          >
            <div className="w-full max-w-[540px]">
              {isJa ? (
                <p className="text-[20px] font-medium leading-[1.28] tracking-[-0.024em] text-[#141412] sm:text-[26px] lg:text-[clamp(26px,2.75vw,38px)] lg:leading-[1.24]">
                  独学でUIデザインを学び、Figmaのトークン設計と{' '}
                  <span className="font-editorial italic text-[#E84133]">Webアプリ</span>{' '}
                  の画面作りに集中し、静かで{' '}
                  <span className="font-editorial italic text-[#E84133]">ムダのない</span>{' '}
                  体験を形にしています。
                </p>
              ) : (
                <p className="text-[21px] font-medium leading-[1.22] tracking-[-0.03em] text-[#141412] sm:text-[26px] lg:text-[clamp(26px,2.75vw,38px)] lg:leading-[1.18] lg:tracking-[-0.032em]">
                  {MANIFESTO_EN.map((token, idx) => (
                    <span
                      key={`${token.text}-${idx}`}
                      ref={(el) => {
                        manifestoWordRefs.current[idx] = el
                      }}
                      className={token.accent ? 'font-editorial italic font-normal' : undefined}
                      style={{
                        opacity: 0.42,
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
                className="mt-[14px] grid grid-cols-2 gap-[14px] opacity-0 will-change-transform sm:mt-[24px] sm:gap-[24px] lg:mt-[40px] lg:gap-[36px]"
              >
                <div>
                  <div className="mb-[6px] text-[10.5px] font-medium tracking-[-0.005em] text-[#141412]/68 lg:mb-[8px] lg:text-[11px]">
                    Workflow
                  </div>
                  <p className="text-[11.5px] leading-[1.52] tracking-[-0.005em] text-[#141412]/88 sm:text-[12.5px] sm:leading-[1.6]">
                    Figma Auto Layout, design tokens, and AI-assisted
                    prototyping (Antigravity, Cursor, Claude Code) to turn
                    concepts into live builds.
                  </p>
                </div>

                <div>
                  <div className="mb-[6px] text-[10.5px] font-medium tracking-[-0.005em] text-[#141412]/68 lg:mb-[8px] lg:text-[11px]">
                    Setup
                  </div>
                  <p className="text-[11.5px] leading-[1.52] tracking-[-0.005em] text-[#141412]/88 sm:text-[12.5px] sm:leading-[1.6]">
                    Mac mini M1, monochrome & alabaster UIs, SF Pro Display &
                    IBM Plex Mono, and Arch/Hyprland VMs on the side.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ACT 3: Borderless Editorial Copy (Lower Stage on Mobile, Right on Desktop) */}
          <div
            ref={act3WrapRef}
            className="pointer-events-none absolute inset-x-0 top-[28%] bottom-0 z-10 flex items-center justify-center px-[24px] opacity-0 will-change-transform md:px-[48px] lg:inset-y-0 lg:left-auto lg:right-0 lg:top-0 lg:w-[54%] lg:justify-end lg:pl-[24px] lg:pr-[56px] xl:pl-[32px] xl:pr-[104px]"
          >
            <div className="w-full max-w-[540px]">
              {isJa ? (
                <p className="text-[19.5px] font-medium leading-[1.3] tracking-[-0.022em] text-[#141412] sm:text-[24px] lg:text-[clamp(24px,2.55vw,35px)] lg:leading-[1.28]">
                  構造的な{' '}
                  <span className="font-editorial italic text-[#E84133]">Figma設計</span>{' '}
                  とAI活用プロトタイピングを組み合わせ、バングラデシュからリモートで制作しながら日本を目指して日本語を学んでいます。
                </p>
              ) : (
                <p className="text-[20px] font-medium leading-[1.24] tracking-[-0.028em] text-[#141412] sm:text-[24px] lg:text-[clamp(24px,2.55vw,35px)] lg:leading-[1.2] lg:tracking-[-0.03em]">
                  {JOURNEY_EN.map((token, idx) => (
                    <span
                      key={`${token.text}-${idx}`}
                      ref={(el) => {
                        journeyWordRefs.current[idx] = el
                      }}
                      className={token.accent ? 'font-editorial italic font-normal' : undefined}
                      style={{
                        opacity: 0.42,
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
                className="mt-[14px] grid grid-cols-2 gap-[14px] opacity-0 will-change-transform sm:mt-[24px] sm:gap-[24px] lg:mt-[40px] lg:gap-[36px]"
              >
                <div>
                  <div className="mb-[6px] text-[10.5px] font-medium tracking-[-0.005em] text-[#141412]/68 lg:mb-[8px] lg:text-[11px]">
                    Experience
                  </div>
                  <p className="text-[11.5px] leading-[1.52] tracking-[-0.005em] text-[#141412]/88 sm:text-[12.5px] sm:leading-[1.6]">
                    Worked remotely as a UI Designer at TarunSoft Pvt. Limited
                    (Oct 2025 – Sep 2026) on product UI, reusable components,
                    and web pages.
                  </p>
                </div>

                <div>
                  <div className="mb-[6px] text-[10.5px] font-medium tracking-[-0.005em] text-[#141412]/68 lg:mb-[8px] lg:text-[11px]">
                    Outside work
                  </div>
                  <p className="text-[11.5px] leading-[1.52] tracking-[-0.005em] text-[#141412]/88 sm:text-[12.5px] sm:leading-[1.6]">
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
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-end px-[24px] pb-[32px] opacity-0 will-change-transform md:px-[48px] lg:px-[56px] lg:pb-[76px] xl:px-[96px]"
          >
            <div
              ref={act4TypeRef}
              className="select-none text-center will-change-transform"
            >
              <div className="text-[clamp(44px,12vw,76px)] font-semibold leading-[0.94] tracking-[-0.055em] text-[#141412] lg:text-[clamp(64px,8vw,118px)]">
                still{' '}
                <span className="font-editorial font-normal tracking-[-0.02em]">
                  learning
                </span>
              </div>
            </div>
          </div>

          {/* HERO 3D COMPANION PUCK STAGE */}
          {mountPuck && <Suspense fallback={null}><AboutPuck3D choreographyRef={puckStateRef} /></Suspense>}
        </div>
      </div>
    </section>
  )
}
