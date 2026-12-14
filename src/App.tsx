import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { NavTab } from './data/projects'
import { getHeaderScrollOffset, scrollState, scrollToTarget } from './lib/scroll'
import {
  getPaperBackgroundStyle,
  getPaperGrainDataUrl,
  PAPER_PATTERNS,
  type PaperPattern,
} from './lib/paper'
import { setSfxEnabled } from './lib/sfx'
import { LeftConsole } from './components/LeftConsole'
import { DraftingRulers } from './components/DraftingRulers'
import { TelemetryStrip } from './components/TelemetryStrip'
import { HeroSection } from './components/HeroSection'
import { WorksSection } from './components/WorksSection'
const AboutSection = lazy(() => import('./components/AboutSection').then((m) => ({ default: m.AboutSection })))
const PlaygroundGallerySection = lazy(() => import('./components/PlaygroundGallerySection').then((m) => ({ default: m.PlaygroundGallerySection })))
const ContactSection = lazy(() => import('./components/ContactSection').then((m) => ({ default: m.ContactSection })))
import { CustomCursor } from './components/CustomCursor'
import { ConsoleBootIntro } from './components/ConsoleBootIntro'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const galleryRef = useRef<HTMLDivElement>(null)
  // Neutral on initial Hero load — activates cleanly when scrolling into #work or clicking a tab
  const [activeTab, setActiveTab] = useState<NavTab | null>(null)
  const activeTabRef = useRef<NavTab | null>(null)
  const navScrollLockUntilRef = useRef<number>(0)
  const [paperPattern, setPaperPattern] = useState<PaperPattern>('dots')
  const [grainUrl, setGrainUrl] = useState<string>('')
  const [sfxOn, setSfxOn] = useState(true)

  const setActiveTabSafe = (next: NavTab | null) => {
    if (activeTabRef.current !== next) {
      activeTabRef.current = next
      setActiveTab(next)
    }
  }

  const effectivePaperPattern: PaperPattern =
    activeTab === 'playground' ? 'plain' : paperPattern

  const paperStyle = useMemo(
    () => getPaperBackgroundStyle(effectivePaperPattern, grainUrl),
    [effectivePaperPattern, grainUrl]
  )

  useEffect(() => {
    setGrainUrl(getPaperGrainDataUrl())
  }, [])

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.22,
      wheelMultiplier: 1.45,
      touchMultiplier: 1.5,
      smoothWheel: true,
    })
    scrollState.lenis = lenis

    const onScroll = (e: { velocity: number }) => {
      scrollState.velocity = e.velocity
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      scrollState.lenis = null
      scrollState.velocity = 0
    }
  }, [])

  // Lightweight IntersectionObserver: neutral on Hero, syncs Work / About / Playground cleanly on scroll
  useEffect(() => {
    const workEl = document.getElementById('work')
    const aboutEl = document.getElementById('about')
    const playgroundEl = document.getElementById('playground')
    const contactEl = document.getElementById('contact')
    if ((!workEl && !aboutEl && !playgroundEl && !contactEl) || typeof IntersectionObserver === 'undefined') return

    const visibleMap: Record<'work' | 'about' | 'playground' | 'contact', boolean> = {
      work: false,
      about: false,
      playground: false,
      contact: false,
    }

    const syncActive = () => {
      if (performance.now() < navScrollLockUntilRef.current) return
      if (window.scrollY <= 80) {
        if (
          activeTabRef.current === 'work' ||
          activeTabRef.current === 'about' ||
          activeTabRef.current === 'playground' ||
          activeTabRef.current === 'contact'
        ) {
          setActiveTabSafe(null)
        }
        return
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (visibleMap.contact || (atBottom && contactEl)) {
        setActiveTabSafe('contact')
      } else if (visibleMap.playground) {
        setActiveTabSafe('playground')
      } else if (visibleMap.about) {
        setActiveTabSafe('about')
      } else if (visibleMap.work) {
        setActiveTabSafe('work')
      } else if (workEl && workEl.getBoundingClientRect().top > 120) {
        if (
          activeTabRef.current === 'work' ||
          activeTabRef.current === 'about' ||
          activeTabRef.current === 'playground'
        ) {
          setActiveTabSafe(null)
        }
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id
          if (id === 'work' || id === 'about' || id === 'playground' || id === 'contact') {
            visibleMap[id] = entry.isIntersecting
          }
        })
        syncActive()
      },
      { rootMargin: '-24% 0px -45% 0px', threshold: 0 }
    )

    if (workEl) observer.observe(workEl)
    if (aboutEl) observer.observe(aboutEl)
    if (playgroundEl) observer.observe(playgroundEl)
    if (contactEl) observer.observe(contactEl)
    const unlockOnManualScroll = () => {
      navScrollLockUntilRef.current = 0
    }
    window.addEventListener('scroll', syncActive, { passive: true })
    window.addEventListener('wheel', unlockOnManualScroll, { passive: true })
    window.addEventListener('touchstart', unlockOnManualScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', syncActive)
      window.removeEventListener('wheel', unlockOnManualScroll)
      window.removeEventListener('touchstart', unlockOnManualScroll)
    }
  }, [])

  // Always start at top (Hero section) on page load/refresh unless visiting /playground directly
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }

    const cleanPath = window.location.pathname.replace(/\/+$/, '')
    if (cleanPath === '/playground') {
      const targetEl = document.getElementById('playground')
      if (targetEl) {
        navScrollLockUntilRef.current = performance.now() + 1200
        setActiveTabSafe('playground')
        window.requestAnimationFrame(() => {
          scrollToTarget(targetEl, getHeaderScrollOffset())
        })
      }
      return
    }

    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }

    const forceTop = () => {
      if (window.location.pathname.replace(/\/+$/, '') === '/playground') return
      setActiveTabSafe(null)
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
      scrollState.lenis?.scrollTo(0, { immediate: true })
    }

    forceTop()
    const rafId = window.requestAnimationFrame(() => {
      forceTop()
      ScrollTrigger.refresh()
    })
    const timerId = window.setTimeout(forceTop, 120)

    window.addEventListener('load', forceTop)
    window.addEventListener('pageshow', forceTop)
    window.addEventListener('beforeunload', forceTop)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(timerId)
      window.removeEventListener('load', forceTop)
      window.removeEventListener('pageshow', forceTop)
      window.removeEventListener('beforeunload', forceTop)
    }
  }, [])

  const handleTabChange = (next: NavTab) => {
    navScrollLockUntilRef.current = performance.now() + 700
    setActiveTabSafe(next)
    const sectionEl = document.getElementById(next) || document.getElementById(`section-${next}`)
    if (sectionEl) {
      scrollToTarget(sectionEl, getHeaderScrollOffset(), { mode: 'fade' })
    }
  }

  const handleCyclePaperPattern = () => {
    setPaperPattern((prev) => {
      const idx = PAPER_PATTERNS.findIndex((p) => p.id === prev)
      return PAPER_PATTERNS[(idx + 1) % PAPER_PATTERNS.length].id
    })
  }

  const handleToggleSfx = () => {
    setSfxOn((prev) => {
      const next = !prev
      setSfxEnabled(next)
      return next
    })
  }

  return (
    <div id="top" className="min-h-screen bg-[#FBFBF9] text-[#141412]">
      <CustomCursor />
      <ConsoleBootIntro />

      {/* Narrow Fixed Left Signal-Red Panel (300px lg / 340px xl) with Snowfall + Tonal Red Apple Clock */}
      <LeftConsole onGoHome={() => { navScrollLockUntilRef.current = performance.now() + 800; setActiveTabSafe(null) }} />

      {/* Right Drafting Paper Canvas with Live 20px Precision Rulers */}
      <div
        ref={galleryRef}
        style={paperStyle}
        className="relative min-h-screen overflow-visible pl-[20px] lg:ml-[304px] lg:w-[calc(100%-304px)] lg:pt-[20px] lg:pl-[20px] xl:ml-[336px] xl:w-[calc(100%-336px)]"
      >
        <DraftingRulers panelRef={galleryRef} />

        <div className="flex min-h-[calc(100vh-20px)] flex-col overflow-visible">
          {/* Precision Studio Topbar (64px, solid #FBFBF9, below 20px top ruler) */}
          <TelemetryStrip
            activeTab={activeTab}
            onTabChange={handleTabChange}
            paperPattern={paperPattern}
            onCyclePaperPattern={handleCyclePaperPattern}
            sfxOn={sfxOn}
            onToggleSfx={handleToggleSfx}
          />

          {/* Unified 112px Horizontal Main Content Container (8px spatial rhythm) */}
          <main className="flex-1 overflow-visible px-[24px] md:px-[48px] lg:px-[112px]">
            <HeroSection />
            <WorksSection />
            <Suspense fallback={<div className="min-h-[40vh]" aria-hidden="true" />}>
              <AboutSection />
              <PlaygroundGallerySection />
              <ContactSection />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  )
}
