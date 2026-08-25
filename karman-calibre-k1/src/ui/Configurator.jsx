import { useEffect, useState } from 'react'
import gsap from 'gsap'
import * as THREE from 'three'
import { MAT } from '../scene/parts/materials.js'
import { channels, refs, setState, useStore, announce } from '../state/store.js'
import { playCascade } from '../lib/tick.js'

/* =====================================================================
   Act 07 — FINISH: „alege-ți ceasul". Configurator REAL:
     - materiale: culoare/roughness/metalness/env pe case+bezel+dial+crystal
     - Wow#4: RELIGHT atmosferic — fiecare execuție reilluminează studioul
       (key intensity/culoare, rim, fill, fog, exposure), 900ms
   Accentul amber al brandului NU se schimbă niciodată.
   ===================================================================== */

const COLORWAYS = {
  sidereal: {
    label: 'Sidereal',
    swatch: '#74787f',
    case: '#6f7278', caseRough: 0.32, metal: 1.0, env: 1.1,
    bezel: '#16171b', bezelRough: 0.68,
    dial: '#ffffff', dialEnv: 1.25,
    crystalTint: '#f4f7fb',
    light: { key: 1.0, rim: 0.8, fill: 0.6, fog: 0.02, expo: 1.0, keyColor: '#dfe9ff' },
    blurb: 'Graphite grade-5 titanium, bead-blasted',
  },
  cobalt: {
    label: 'Cobalt Vacuum',
    swatch: '#232c3b',
    case: '#232c3b', caseRough: 0.16, metal: 1.0, env: 1.5,
    bezel: '#10151c', bezelRough: 0.55,
    dial: '#9db8ff', dialEnv: 1.55,
    crystalTint: '#cdd9f2',
    light: { key: 0.85, rim: 1.05, fill: 0.45, fog: 0.028, expo: 0.95, keyColor: '#cdd8ee' },
    blurb: 'Deep-vacuum anodizing, mirror-polished flanks',
  },
  lunar: {
    label: 'Lunar Frost',
    swatch: '#c7ccd3',
    case: '#c7ccd3', caseRough: 0.30, metal: 1.0, env: 1.25,
    bezel: '#d8dce1', bezelRough: 0.62,
    dial: '#e6eef8', dialEnv: 1.45,
    crystalTint: '#eaf1f8',
    light: { key: 1.2, rim: 0.7, fill: 0.72, fog: 0.016, expo: 1.05, keyColor: '#e6f0ff' },
    blurb: 'Frosted silver titanium with white ceramic bezel',
  },
}

export default function Configurator() {
  const colorway = useStore((s) => s.colorway)
  const [rough, setRough] = useState(COLORWAYS.sidereal.caseRough)

  /* tranziția live 450ms pe TOATE canalele de material (Bug 7: case + bezel
     + dial + crystal, toate actualizate din același loc) */
  useEffect(() => {
    const cw = COLORWAYS[colorway]
    if (!cw || !MAT.caseTi) return
    const c = new THREE.Color(cw.case)
    const b = new THREE.Color(cw.bezel)
    const d = new THREE.Color(cw.dial)
    const t = new THREE.Color(cw.crystalTint)
    gsap.to(MAT.caseTi.color, { r: c.r, g: c.g, b: c.b, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.caseTi, { roughness: cw.caseRough, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.caseTi, { metalness: cw.metal, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.caseTi, { envMapIntensity: cw.env, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.bezelCeramic.color, { r: b.r, g: b.g, b: b.b, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.bezelCeramic, { roughness: cw.bezelRough, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.dial.color, { r: d.r, g: d.g, b: d.b, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.dial, { envMapIntensity: cw.dialEnv, duration: 0.45, ease: 'quint.out' })
    gsap.to(MAT.crystal.color, { r: t.r, g: t.g, b: t.b, duration: 0.45, ease: 'quint.out' })

    // Wow#4 — RELIGHT atmosferic per execuție (900ms, fizic motivat)
    const L = cw.light
    gsap.to(channels, { key: L.key, rim: L.rim, fill: L.fill, fog: L.fog, exposure: L.expo, duration: 0.9, ease: 'power2.out' })
    if (refs.keyLight) {
      const kc = new THREE.Color(L.keyColor)
      gsap.to(refs.keyLight.color, { r: kc.r, g: kc.g, b: kc.b, duration: 0.9, ease: 'power2.out' })
    }


    // Wow#6 — cascadă de clicuri mecanice (dacă TICK e activ)
    playCascade()

    // puls emissive — confirmarea tactilă a alegerii
    gsap.fromTo(channels, { pulse: 1 }, { pulse: 0, duration: 0.9, ease: 'power2.out' })
    setRough(cw.caseRough)
  }, [colorway])

  return (
    <section className="ov" data-ov="config" aria-label="Act 06 — Finish">
      <div className="glass config col-config">
        <p className="kicker">FINISH — CHOOSE YOUR EXECUTION</p>
        <div className="chips" role="group" aria-label="Case execution colorway">
          {Object.entries(COLORWAYS).map(([id, cw]) => (
            <button
              key={id}
              type="button"
              className={`chip${colorway === id ? ' is-active' : ''}`}
              aria-pressed={colorway === id}
              onClick={() => {
                if (colorway !== id) {
                  setState({ colorway: id })
                  announce(`Execution selected: ${cw.label}. ${cw.blurb}.`)
                }
              }}
            >
              <span className="chip-dot" style={{ background: cw.swatch }} aria-hidden="true" />
              {cw.label}
            </button>
          ))}
        </div>

        <label className="slider-row">
          <span className="body-s">Brush roughness</span>
          {/* slider roughness metallică — modelul PBR expus onest */}
          <input
            type="range"
            min="0.10"
            max="0.60"
            step="0.01"
            value={rough}
            aria-valuetext={rough.toFixed(2)}
            onChange={(e) => {
              const v = parseFloat(e.target.value)
              setRough(v)
              if (MAT.caseTi) gsap.to(MAT.caseTi, { roughness: v, duration: 0.3, ease: 'power2.out' })
            }}
          />
        </label>
      </div>
    </section>
  )
}

