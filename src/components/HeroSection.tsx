import { playClick } from '../lib/sfx'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
import { useLanguage } from '../context/LanguageContext'
import { Hero3DObjects } from './Hero3DObjects'
import { site } from '../data/projects'

function HeroDotMatrixCat() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[26px] w-[30px] shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 28 24"
        className="h-[24px] w-[30px] overflow-visible transition-colors duration-150"
      >
        <g
          className="dot-cat-tail-wag"
          style={{
            transformOrigin: '18px 16px',
            animationDuration: '1.4s',
          }}
        >
          <path
            d="M17.8 16.4 C21.8 16.2, 23.8 13.3, 22.8 10.1 C22.2 8.2, 20.6 8.5, 20.5 10.1 C20.4 11.5, 21.8 12.1, 23.4 11.2"
            fill="none"
            stroke="#E84133"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        <path
          d="M7.6 9.6 L6.5 5.4 L10.1 7.6 C11.3 7.1, 12.7 7.1, 13.9 7.6 L17.5 5.4 L16.4 9.6 C18.3 11.0, 19.2 13.5, 18.8 16.2 C18.5 18.4, 16.5 19.6, 12.8 19.6 C8.8 19.6, 7.0 18.3, 6.8 16.0 C6.6 13.3, 7.0 11.0, 7.6 9.6 Z"
          fill="#E84133"
        />

        <circle cx="10.4" cy="11.9" r="1.45" fill="#F7F5EE" />
        <circle cx="14.2" cy="11.9" r="1.45" fill="#F7F5EE" />
        <circle cx="10.5" cy="12.0" r="0.68" fill="#E84133" />
        <circle cx="14.3" cy="12.0" r="0.68" fill="#E84133" />

        <circle cx="12.3" cy="13.3" r="0.6" fill="#F7F5EE" />
        <path
          d="M7.2 13.2 L4.5 12.7 M7.2 14.2 L4.6 14.6 M17.4 13.2 L20.1 12.7 M17.4 14.2 L20.0 14.6"
          stroke="#E84133"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function HeroSection() {
  const [copied, setCopied] = useState(false)

  const handleHeroCopyEmail = async () => {
    try {
      playClick('tick')
    } catch {
      // Respect audio state safely if unavailable
    }

    const email = site.email
    if (!email) return

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = email
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard permission errors safely
    }
  }

  const { lang, t } = useLanguage()
  const heroRef = useRef<HTMLElement>(null)
  const leftColRef = useRef<HTMLDivElement>(null)
  const right3DRef = useRef<HTMLDivElement>(null)
  const ctaHoverAudioRef = useRef<HTMLAudioElement | null>(null)

  const handleHeroCtaHover = () => {
    try {
      if (!ctaHoverAudioRef.current) {
        const audio = new Audio('/sfx/hero-cta-hover.mp3')
        audio.preload = 'auto'
        audio.volume = 0.65
        ctaHoverAudioRef.current = audio
      }
      const audio = ctaHoverAudioRef.current
      audio.currentTime = 0
      void audio.play().catch(() => {
        // Ignore browser autoplay blocks until user interaction
      })
    } catch {
      // Ignore audio errors safely
    }
  }

  const handleHeroCtaLeave = () => {
    try {
      const audio = ctaHoverAudioRef.current
      if (!audio) return
      audio.pause()
      audio.currentTime = 0
    } catch {
      // Ignore audio errors safely
    }
  }

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      const lines = heroEl.querySelectorAll<HTMLElement>('[data-hero-line]')
      const leftCol = leftColRef.current
      const right3D = right3DRef.current

      if (prefersReducedMotion) {
        gsap.set(lines, { yPercent: 0, opacity: 1, clearProps: 'transform,opacity' })
        if (leftCol) gsap.set(leftCol, { y: 0, opacity: 1, clearProps: 'transform,opacity' })
        if (right3D) gsap.set(right3D, { y: 0, scale: 1, opacity: 1, clearProps: 'transform,opacity' })
        return
      }

      gsap.fromTo(
        lines,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.05,
          ease: 'power4.out',
          force3D: true,
          clearProps: 'transform,opacity',
        }
      )

      if (right3D) {
        gsap.fromTo(
          right3D,
          { y: 10, scale: 0.98, opacity: 0.7 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.7,
            delay: 0.08,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform,opacity',
          }
        )
      }
    }, heroRef)

    return () => {
      ctx.revert()
    }
  }, [])

  return (
    <section
      id="top"
      ref={heroRef}
      aria-label="Introduction"
      className="relative w-full overflow-visible pt-[40px] pb-[48px] md:pt-[48px] md:pb-[64px] lg:pt-[64px] lg:pb-[80px]"
    >
      <div className="relative flex w-full max-w-[1216px] flex-col lg:flex-row lg:items-start lg:gap-[64px] xl:gap-[88px]">
        {/* Left Column: Editorial Headline Lockup + 2-Line Summary */}
        <div ref={leftColRef} className="flex min-w-0 shrink-0 flex-col" style={{ willChange: 'transform' }}>
          {/* Upper 3-Line Editorial Statement */}
          <div
            className="relative z-10 font-medium text-[#1F2224]"
            style={{
              fontSize: 'clamp(1.75rem, 3.6vw, 3.25rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            <div className="overflow-x-visible overflow-y-clip pb-[4px]">
              <div data-hero-line className="pr-[8px]">{t.hero.line1}</div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-[4px]">
              <div data-hero-line className="pr-[8px]">
                <span className="font-editorial font-medium tracking-[-0.01em] text-[#141412]">
                  {t.hero.line2Italic}
                </span>
                {t.hero.line2Rest}
              </div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-[4px]">
              <div data-hero-line className="pr-[8px]">{t.hero.line3}</div>
            </div>
          </div>

          {/* Monumental Anchor Word (overflow-x-visible + pr-[12px] prevents right-edge "s" clipping) */}
          <div className="relative overflow-x-visible overflow-y-clip pb-[8px]">
            <h1
              data-hero-line
              className="pr-[12px] font-semibold text-[#141412]"
              style={{
                fontSize: lang === 'en' ? 'clamp(3.15rem, 10.6vw, 9.4rem)' : 'clamp(2.4rem, 6.2vw, 5.2rem)',
                lineHeight: lang === 'ja' ? 1.04 : 0.96,
                letterSpacing: lang === 'en' ? '-0.055em' : '0em',
              }}
            >
              {t.hero.anchorWord}
            </h1>
          </div>

          {/* Supporting Statement Distinct from Left Console */}
          <p className="mt-[24px] max-w-[540px] text-[14.5px] leading-[1.68] tracking-[-0.01em] text-[#4A4843]">
            {t.hero.summary}
          </p>

          {/* Subtle Editorial Actions */}
          <div className="mt-[24px] flex flex-wrap items-center gap-[24px]">
            <button
              type="button"
              onMouseEnter={handleHeroCtaHover}
              onMouseLeave={handleHeroCtaLeave}
              onClick={handleHeroCopyEmail}
              aria-label={lang === 'ja' ? `${site.email} をコピー` : `Copy ${site.email}`}
              title={lang === 'ja' ? `${site.email} をコピー` : `Copy ${site.email}`}
              className="group inline-flex cursor-pointer select-none rounded-[16px] p-[4px] transition-all duration-150 [background:linear-gradient(180deg,#E2E0D8_0%,#ECEAE3_100%)] [box-shadow:inset_0_1.5px_3px_rgba(20,20,18,0.12),0_1px_0_rgba(255,255,255,0.92)] group-hover:[background:linear-gradient(180deg,#D6D3C9_0%,#E4E1D8_100%)] group-hover:[box-shadow:inset_0_2.5px_5px_rgba(20,20,18,0.18),0_1px_0_rgba(255,255,255,0.95)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
            >
              <span
                className="inline-flex items-center gap-[8px] rounded-[12px] border border-[#141412]/[0.16] px-[24px] py-[12px] text-[14.5px] font-semibold tracking-[-0.02em] text-[#1D1D1B] transition-all duration-150 ease-out [background:linear-gradient(180deg,#F1F0EB_0%,#FAF9F6_46%,#FFFFFF_100%)] [box-shadow:inset_0_0_0_1.5px_rgba(255,255,255,0.96),inset_0_1px_2px_rgba(255,255,255,1),0_2px_3px_rgba(20,20,18,0.14),0_5px_10px_rgba(20,20,18,0.07)] group-hover:scale-[0.982] group-hover:border-[#141412]/[0.24] group-hover:[background:linear-gradient(180deg,#E8E5DC_0%,#F4F1EA_48%,#FAF9F6_100%)] group-hover:[box-shadow:inset_0_2.5px_5px_rgba(20,20,18,0.15),inset_0_0_0_1.5px_rgba(255,255,255,0.85),0_1px_2px_rgba(20,20,18,0.10)] group-active:scale-[0.972] group-active:[box-shadow:inset_0_3px_6px_rgba(20,20,18,0.20),inset_0_0_0_1.5px_rgba(255,255,255,0.68)]"
              >
                <HeroDotMatrixCat />
                <span className="inline-flex items-center justify-start">
                  {copied ? (
                    <span
                      role="status"
                      aria-live="polite"
                      className="whitespace-nowrap text-[#E84133]"
                    >
                      {lang === 'ja' ? 'コピー済' : 'Copied'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-[8px]">
                      <span className="whitespace-nowrap">{t.hero.secondaryCta}</span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-[12.5px] text-[#141412]/60 transition-transform duration-150 group-hover:translate-x-[2px]"
                      >
                        →
                      </span>
                    </span>
                  )}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Right Interactive 3D Hardware Stage */}
        <div ref={right3DRef} className="mb-2 w-full sm:mb-4 lg:mb-0 lg:w-auto" style={{ willChange: 'transform' }}><Hero3DObjects /></div>
      </div>
    </section>
  )
}
