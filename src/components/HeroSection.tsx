import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useLanguage } from '../context/LanguageContext'
import { Hero3DObjects } from './Hero3DObjects'

export function HeroSection() {
  const { lang, t } = useLanguage()
  const heroRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const heroEl = heroRef.current
    if (!heroEl) return

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      // Crisp GPU-only Hero line entrance
      const lines = heroEl.querySelectorAll<HTMLElement>('[data-hero-line]')
      if (prefersReducedMotion) {
        gsap.set(lines, { yPercent: 0, opacity: 1, clearProps: 'transform' })
      } else {
        gsap.fromTo(
          lines,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.06,
            ease: 'power4.out',
            force3D: true,
            clearProps: 'transform',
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
      className="relative w-full overflow-visible pt-[40px] pb-[48px] md:pt-[48px] md:pb-[48px] lg:pt-[64px] lg:pb-[80px]"
    >
      <div className="relative flex w-full max-w-[1216px] flex-col lg:flex-row lg:items-start lg:gap-[64px] xl:gap-[88px]">
        {/* Left Column: Editorial Headline Lockup + 2-Line Summary */}
        <div className="min-w-0 shrink-0">
          {/* Upper 3-Line Editorial Statement */}
          <div
            className="relative z-10 font-medium text-[#1F2224]"
            style={{
              fontSize: 'clamp(1.75rem, 3.6vw, 3.25rem)',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            <div className="overflow-x-visible overflow-y-clip pb-0.5">
              <div data-hero-line className="pr-[8px]">{t.hero.line1}</div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-0.5">
              <div data-hero-line className="pr-[8px]">
                <span className="font-editorial font-normal tracking-[-0.01em] text-[#141412]">
                  {t.hero.line2Italic}
                </span>
                {t.hero.line2Rest}
              </div>
            </div>
            <div className="overflow-x-visible overflow-y-clip pb-1">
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
          <p className="mt-[32px] max-w-[540px] text-[14.5px] leading-[1.68] tracking-[-0.01em] text-[#4A4843]">
            {t.hero.summary}
          </p>

          {/* Subtle Editorial Actions */}
          <div className="mt-[20px] flex flex-wrap items-center gap-x-6 gap-y-2">
            <a
              href="#work"
              className="group inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#141412] transition-colors duration-150 hover:text-[#E84133] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
            >
              <span>{t.hero.primaryCta}</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-150 group-hover:translate-y-0.5 motion-reduce:transform-none"
              >
                ↓
              </span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#141412]/60 transition-colors duration-150 hover:text-[#141412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E84133]"
            >
              <span>{t.hero.secondaryCta}</span>
            </a>
          </div>
        </div>

        {/* Right Interactive 3D Hardware Stage */}
        <Hero3DObjects />
      </div>
    </section>
  )
}
