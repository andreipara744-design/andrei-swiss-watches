import { useEffect, useRef, useState } from 'react'
import { setState, useStore, refs } from '../state/store.js'

/* =====================================================================
   PRELOADER (Act 00) — progres REAL pe milestone-uri de inițializare:
     12%  -> GL context creat
     34%  -> document.fonts.ready (fonturile display/body)
     88%  -> compilarea shaderelor scenei (gl.compileAsync din Scene)
     100% -> dwell minim 800ms + fade + reveal
   Proiectul are ZERO asseturi binare (geometrie + texturi 100% procedurale,
   fonturi bundle-uite local), deci progres pe bytes nu poate exista fizic —
   milestone-urile de mai sus sunt exact evenimentele care blochează primul
   frame corect randat.
   ===================================================================== */

export default function Preloader() {
  const loaded = useStore((s) => s.loaded)
  const reduced = useStore((s) => s.reducedMotion)
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)
  const circleRef = useRef()
  const C = 2 * Math.PI * 30

  useEffect(() => {
    let alive = true
    const set = (v) => alive && setPct((p) => Math.max(p, v))

    const fontsReady =
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()
    const t0 = performance.now()

    // PERF (code-splitting): canvas-ul e în chunk lazy — așteptăm ca Scene să
    // se monteze și să înregistreze compilePromise (poll, max ~8s), altfel
    // preloader-ul s-ar închide înainte ca scena să fie gata
    async function waitForCompile() {
      const t = performance.now()
      while (!refs.compilePromise && performance.now() - t < 8000) {
        await new Promise((r) => setTimeout(r, 60))
      }
      return refs.compilePromise || Promise.resolve()
    }

    async function run() {
      set(12)
      await fontsReady.catch(() => {})
      set(34)
      const compile = await waitForCompile()
      await Promise.race([compile, new Promise((r) => setTimeout(r, 6000))])
      set(88)
      const elapsed = performance.now() - t0
      if (elapsed < 800) await new Promise((r) => setTimeout(r, 800 - elapsed))
      set(100)
      setTimeout(() => {
        if (!alive) return
        setState({ loaded: true })
      }, 250)
    }
    run()
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    const t = setTimeout(() => setGone(true), reduced ? 120 : 620)
    return () => clearTimeout(t)
  }, [loaded, reduced])

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = `${C * (1 - pct / 100)}`
    }
  }, [pct, C])

  if (gone) return null

  return (
    <div className={`preloader${loaded ? ' is-done' : ''}`} role="status" aria-label={`Loading, ${Math.round(pct)} percent`}>
      <svg width="96" height="96" viewBox="0 0 72 72" fill="none" aria-hidden="true">
        <circle cx="36" cy="36" r="30" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
        <circle
          ref={circleRef}
          cx="36"
          cy="36"
          r="30"
          stroke="#FFAB2E"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C}
          transform="rotate(-90 36 36)"
        />
        <g stroke="rgba(232,234,237,0.55)" strokeWidth="1.2">
          <line x1="36" y1="14" x2="36" y2="26" />
          <line x1="54.2" y1="47" x2="43.8" y2="41" />
          <line x1="17.8" y1="47" x2="28.2" y2="41" />
        </g>
        <circle cx="36" cy="36" r="9" stroke="rgba(232,234,237,0.75)" strokeWidth="1.2" />
      </svg>

      <div className="preloader-name">ANDREI</div>
      <div className="preloader-row">
        <span>MERI 01</span>
        <span className="preloader-pct">{Math.round(pct).toString().padStart(3, '0')}%</span>
      </div>
    </div>
  )
}
