import { lazy, Suspense, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
const Scene = lazy(() => import('./scene/Scene.jsx'))
import Preloader from './ui/Preloader.jsx'
import ProgressRail from './ui/ProgressRail.jsx'
import LeaderLabels from './ui/LeaderLabels.jsx'
import GlassPanel from './ui/GlassPanel.jsx'
import Configurator from './ui/Configurator.jsx'
import { HeroOverlay, ActOneCopy, MacroCopy, ActThreeCopy, ManifestStatement, ManifestClosing } from './ui/Overlays.jsx'
import { setState, useStore, intro, wm } from './state/store.js'
import { buildMasterTimeline } from './lib/timeline.js'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export default function App() {
  const loaded = useStore((s) => s.loaded)
  const reduced = useStore((s) => s.reducedMotion)
  const liveMessage = useStore((s) => s.liveMessage)
  const lenisRef = useRef(null)

  /* ---------- prefers-reduced-motion: fallback STATIC integral ---------- */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      setState({ reducedMotion: mq.matches })
      document.body.classList.toggle('reduced', mq.matches)
    }
    apply()
    mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply)
    return () =>
      mq.removeEventListener ? mq.removeEventListener('change', apply) : mq.removeListener(apply)
  }, [])

  /* ---------- lock scroll cât timp rulează preloader-ul ---------- */
  useEffect(() => {
    // override manual de tier pentru testare: ?tier=high|mid|low
    const t = new URLSearchParams(window.location.search).get('tier')
    if (t && ['high', 'mid', 'low'].includes(t)) setState({ quality: t })
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('locked')
    }
  }, [])

  /* ---------- unlock scroll la load ---------- */
  useEffect(() => {
    if (!loaded) return
    document.body.classList.remove('locked')
    setState({ entered: true })
  }, [loaded])

  /* ---------- Lenis + MASTER TIMELINE + intro (doar motion OK) ---------- */
  useEffect(() => {
    if (!loaded || reduced) return undefined

    // Lenis smooth-scroll sincron cu GSAP ticker
    const lenis = new Lenis({ smoothWheel: true })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // SINGURUL timeline de scroll — continuu pe toată pagina
    const tl = buildMasterTimeline()

    // INTRO CINEMATIC: pornim macro pe cadran, defocalizat, luminile stinse
    // -> dolly-out fluid spre hero + rack-focus + aprinderea progresivă
    const it = gsap.timeline()
    it.to(intro, { z: 0, dof: 0, light: 1, duration: 2.6, ease: 'power3.inOut' }, 0.1)
    it.to(wm, { rise: 0, rot: 0, duration: 1.4, ease: 'power3.out' }, 1.2)
    it.fromTo(
      '[data-ov="hero"]',
      { autoAlpha: 0, y: 26 },
      { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      1.5
    )
    it.fromTo(
      '[data-hero-line]',
      { yPercent: 112 },
      { yPercent: 0, stagger: 0.09, duration: 0.9, ease: 'power4.out' },
      1.55
    )
    it.to('.scroll-cue', { autoAlpha: 1, duration: 0.4 }, 2.5)

    ScrollTrigger.refresh()

    return () => {
      it.kill()
      if (tl.scrollTrigger) tl.scrollTrigger.kill()
      tl.kill()
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(0)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [loaded, reduced])

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <h1 className="sr-only">
        ANDREI Swiss Watches — MERI 01, flying tourbillon in grade-5 titanium, edition of 88.
        200 EURO incl. VAT, allocation Q3 2026. Victor Andrei Paraschiv, owner and founder.
      </h1>

      {/* scena fixed sub conținut; decorative pentru tehnologii asistive */}
      <div className="stage" aria-hidden="true">
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </div>

      {/* track-ul de scroll: ~1100vh (100+200+300+150+120+120+110) */}
      {!reduced && <div id="scroll-track" aria-hidden="true" />}

      <main id="main-content">
        <ProgressRail visible={!reduced} />
        <HeroOverlay />
        <ActOneCopy />
        <LeaderLabels />
        <MacroCopy />
        <ActThreeCopy />
        <GlassPanel />
        <Configurator />
        <ManifestStatement />
        <ManifestClosing />
      </main>

      <Preloader />

      <div className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </div>

      <p className="loupe-hint body-s" aria-hidden="true">
        HOLD CLICK · LOUPE ×1.8
      </p>
    </>
  )
}
