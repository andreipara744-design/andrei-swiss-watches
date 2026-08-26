import { useSyncExternalStore } from 'react'

/* ------------------------------------------------------------------ */
/*  Reactive UI state (low-frequency)                                  */
/* ------------------------------------------------------------------ */

const state = {
  loaded: false,        // preloader finished
  entered: false,       // intro started, scroll unlocked
  reducedMotion: false,
  quality: 'high',      // 'high' (tier-3) | 'mid' (tier-2) | 'low' (tier-1)
  colorway: 'sidereal',
  liveMessage: '',
  reserved: false,
}

const listeners = new Set()

export function setState(patch) {
  Object.assign(state, patch)
  listeners.forEach((l) => l())
}
export const getState = () => state

export function useStore(selector) {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => selector(state),
    () => selector(state),
  )
}

/* ------------------------------------------------------------------ */
/*  Device class + bugete geometrie pe 3 tier-uri                      */
/* ------------------------------------------------------------------ */

export const DEVICE = (() => {
  try {
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const small = Math.min(window.innerWidth, window.innerHeight) < 820
    return { coarse, small, mobile: coarse || small }
  } catch {
    return { coarse: false, small: false, mobile: false }
  }
})()

// Spec §PERFORMANȚĂ: tier-3 desktop / tier-2 mid Android / tier-1 fallback.
// Segmente geometrie per tier — componente reactuale le reconstruiește
// la downgrade/upgrad prin governor (useMemo dep [quality]).
export const SEGS = {
  high: { lathe: 96, sphere: 56, torus: 80, cyl: 56, tube: 200 },
  mid: { lathe: 64, sphere: 40, torus: 56, cyl: 40, tube: 140 },
  low: { lathe: 40, sphere: 26, torus: 36, cyl: 28, tube: 90 },
}

// PERF (prod): DPR cap redus — MSAA + post-procesare la DPR 2 pe ecrane mari
// umfla render target-urile si cauza crash la refresh pe GPU-uri modeste
export const DPR_CAP = { high: 1.75, mid: 1.4, low: 1.1 }
export const INITIAL_QUALITY = DEVICE.mobile ? 'mid' : 'high'

/* ------------------------------------------------------------------ */
/*  Per-frame mutable channels — scrise de master timeline (GSAP),     */
/*  citite in useFrame. Niciodata prin React state.                    */
/* ------------------------------------------------------------------ */

// Camera rig proxy — watch adus în față, clar și dominant (fix „Clear Visuals")
export const rig = { px: 0.55, py: 0.6, pz: 3.2, tx: 0, ty: 1.0, tz: 0, fov: 32 }

// Canale animate pe scroll
export const channels = {
  p: 0,             // progres global 0..1 (din ScrollTrigger)
  key: 1.0,         // cheie 6000K, intensitate relativa
  rim: 0.8,         // rim 3000K amber
  fill: 0.6,        // environment / bounce
  fog: 0.02,        // FogExp2 density — redus pentru claritate maximă
  exposure: 1.0,    // ACES toneMappingExposure
  emissive: 0.4,    // puntea de balans emission (bloom)
  explode: 0,       // 0 -> 1 -> 0.4 (Act Calibre)
  sweep: -999,      // frontul matte->gloss (pozitie world X); -999 = inactiv
  sweepMix: 0,      // amplitudine sweep (settle la final de Act Crystal)
  crystalRough: 0.06, // frost discret; Act Crystal face sweep 0.06 -> 0.03
  dofBokeh: 0,
  dofFocus: 0.05,
  leaderAlpha: 0,   // vizibilitate label-uri Act Calibre
  glitch: 0,        // Wow#2: spike la frontierele dintre acte -> aberație cromatică
  pulse: 0,         // puls emissive la schimbarea execuției (configurator)
}

// Pointer normalizat (-1..1) + varianta neteda
export const pointer = { nx: 0, ny: 0, sx: 0, sy: 0, speed: 0 }

// Intro cinematic (post-preloader): pornim MACRO + defocalizat, luminile stinse,
// apoi dolly-out spre hero cu rack-focus pe cadran + aprindere progresiva.
export const intro = { z: -1.55, dof: 9, focus: 0.006, light: 0 }
export const wm = { rise: -2.4, rot: 0.5 }

// Registru de refs cross-component (fara Context, fara re-render)
let _resolveCompile = null

export const refs = {
  watchTilt: null,
  keyLight: null,
  rimLight: null,
  anchors: {},      // { crystal: Object3D, train, tourbillon, plate }
}

// Promise-ul de compilare e creat upfront ca Preloader sa nu intre in cursa
// cu onCreated din Canvas; Scene-l rezolva cand compileAsync termina.
refs.compilePromise = new Promise((res) => {
  _resolveCompile = res
})

export function resolveCompile() {
  if (_resolveCompile) {
    const r = _resolveCompile
    _resolveCompile = null
    r()
  }
}

// Viteza scroll (px/s normalizat), alimentata de ScrollTrigger.onUpdate
export const scrollVelocity = { v: 0 }

// debug aid (dev): stare pointer accesibila din consola/teste
if (typeof window !== 'undefined') window.__pointer = pointer

// Wow#1 — starea orologica live: rezerva de mers 0..1 (se epuizeaza in timp
// real, se „incarca" din scroll — scroll-ul = armare coroana)
export const horology = { reserve: 0.82 }

// Wow#4 — turntable la selectia executiei (timestamp pana la care roteste)
export const turntable = { until: 0 }

export function announce(msg) {
  setState({ liveMessage: msg })
}

