import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import CaseBand from './parts/CaseBand.jsx'
import Bezel from './parts/Bezel.jsx'
import Dial from './parts/Dial.jsx'
import Hands from './parts/Hands.jsx'
import GearTrain from './parts/GearTrain.jsx'
import Tourbillon from './parts/Tourbillon.jsx'
import Crystal from './parts/Crystal.jsx'
import Caseback from './parts/Caseback.jsx'
import Wordmark from './parts/Wordmark.jsx'
import Mainplate from './parts/Mainplate.jsx'
import { refs, channels, pointer, DEVICE, getState } from '../state/store.js'
import { damp, staggerEase } from '../lib/utils.js'

/* =====================================================================
   WATCH — asamblarea calibrului K-1.
   Orientare: rotation.x = π/2 - 0.12 -> normala cadranului (+Y local)
   privește spre +Z world (camera), ușor ridicată.

   EXPLODE (Act II): separare pe axa locală Y a calibrului = axa de
   adâncime Z văzută de cameră (cerință: separare pe Z cu stagger).
   Magnitudini exacte din spec: crystal +2.4 / bezel +1.7 / dial(+mâini,
   spec listează 7 straturi) +1.0 / train +0.4 / tourbillon 0 (centru) /
   plată -0.5 / fond -1.1. Fiecare layer are fereastră proprie de progres.
   ===================================================================== */

const TILT_MAX = (7 * Math.PI) / 180 // spec: max 6–8°

// Bug 3 fix (anunțat): factor global 0.55 pe magnitudinile de explode —
// tot stack-ul rămâne în viewport la 1920×1080, 1440×900 și mobil,
// fără a modifica structura straturilor sau ferestrele din timeline.
const EXPLODE_SCALE = 0.55

// Wow#1 — parallax pe mouse per strat: fiecare componentă are propria
// „adâncime" -> mișcarea cursorului devine o fereastră X-ray prin mașinărie
const PARALLAX_DEPTH = {
  crystal: 0.02,
  bezel: 0.035,
  dial: 0.055,
  gear: 0.08,
  plate: 0.105,
  back: 0.13,
}

export default function Watch() {
  const tiltRef = useRef()
  const anchorRefs = {
    crystal: useRef(),
    train: useRef(),
    tourbillon: useRef(),
    plate: useRef(),
  }
  const layerRefs = {
    crystal: useRef(),
    bezel: useRef(),
    dial: useRef(),
    gear: useRef(),
    plate: useRef(),
    back: useRef(),
  }

  // [id, mag, fereastră stagger în explode 0..1, baseY local]
  const LAYERS = [
    { id: 'crystal', ref: layerRefs.crystal, mag: 2.4, w: [0.0, 0.55], base: 0.112 },
    { id: 'bezel', ref: layerRefs.bezel, mag: 1.7, w: [0.06, 0.61], base: 0.104 },
    { id: 'dial', ref: layerRefs.dial, mag: 1.0, w: [0.12, 0.67], base: 0.056 },
    { id: 'gear', ref: layerRefs.gear, mag: 0.4, w: [0.24, 0.79], base: -0.014 },
    { id: 'plate', ref: layerRefs.plate, mag: -0.5, w: [0.3, 0.85], base: -0.045 },
    { id: 'back', ref: layerRefs.back, mag: -1.1, w: [0.36, 0.91], base: -0.096 },
  ]

  useEffect(() => {
    refs.watchTilt = tiltRef.current
    Object.keys(anchorRefs).forEach((k) => {
      if (anchorRefs[k].current) refs.anchors[k] = anchorRefs[k].current
    })
    return () => {
      refs.watchTilt = null
      refs.anchors = {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


  useFrame((_, dt) => {
    const reduced = getState().reducedMotion

    // SINGURA mișcare a corpului ceasului: tilt ±7° urmărește cursorul.
    // Zero rotație autonomă — nici la scroll, nici la selecția execuției.
    if (!reduced && !DEVICE.coarse && tiltRef.current) {
      tiltRef.current.rotation.y = damp(tiltRef.current.rotation.y, pointer.sx * TILT_MAX, 4, dt)
      tiltRef.current.rotation.x = damp(tiltRef.current.rotation.x, pointer.sy * TILT_MAX * 0.8, 4, dt)
    }

    const e = channels.explode
    const parallaxOn = !reduced && !DEVICE.coarse && getState().entered
    // FIX „disintegration": parallaxul diferențiat e activ DOAR pe calibrul
    // explodat (Act Calibre). La starea asamblată obiectul rămâne rigid,
    // unitar — rotirea ca un singur corp o face tilt-rig-ul, nu straturile.
    const explodeGate = Math.min(1, e * 1.4)
    for (const L of LAYERS) {
      const g = L.ref.current
      if (!g) continue
      g.position.y = L.base + L.mag * EXPLODE_SCALE * staggerEase(e, L.w[0], L.w[1] - L.w[0])
      if (parallaxOn && explodeGate > 0.01) {
        const d = (PARALLAX_DEPTH[L.id] || 0) * explodeGate
        g.position.x = pointer.sx * d
        g.position.y += pointer.sy * d * 0.6
      } else if (g.position.x !== 0) {
        g.position.x = 0
      }
    }
  })

  return (
    <group ref={tiltRef}>
      <group position={[0, 1.05, 0]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
        <CaseBand />

        <group ref={layerRefs.back}>
          <Caseback />
        </group>

        <group ref={layerRefs.plate}>
          <Mainplate anchorRef={anchorRefs.plate} />
        </group>

        <group ref={layerRefs.gear}>
          <GearTrain />
          <object3D ref={anchorRefs.train} position={[0.03, 0, 0.02]} />
        </group>

        <Tourbillon anchorRef={anchorRefs.tourbillon} />

        <group ref={layerRefs.dial}>
          <Dial />
          <Hands />
        </group>

        <group ref={layerRefs.bezel}>
          <Bezel />
        </group>

        <group ref={layerRefs.crystal}>
          <Crystal />
          <object3D ref={anchorRefs.crystal} position={[0, 0.016, 0]} />
        </group>
      </group>
    </group>
  )
}


