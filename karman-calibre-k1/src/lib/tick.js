/* Wow#4 — „beat" mecanic sintetizat (WebAudio), implicit OPRIT.
   Pornit doar explicit din butonul SOUND (gestul utilizatorului creează
   contextul audio). Tick de evadare la 4 Hz, gain 0.015 — prezent, discret. */

let ctx = null
let timer = null
let enabled = false
let step = 0

// Wow#6 — spațial: distanța cameră->tourbillon modulează volumul,
// poziția NDC x modulează pan-ul (stereo)
const spatial = { dist: 2.5, pan: 0 }

export function setSpatial(dist, pan) {
  spatial.dist = dist
  spatial.pan = pan
}

function tickOnce() {
  if (!ctx) return
  const t0 = ctx.currentTime
  const osc = ctx.createOscillator()
  const bp = ctx.createBiquadFilter()
  const g = ctx.createGain()
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null

  osc.type = 'square'
  osc.frequency.value = step % 2 === 0 ? 2350 : 1980 // tick / tock
  bp.type = 'bandpass'
  bp.frequency.value = 2100
  bp.Q.value = 9

  const proximity = Math.min(1, Math.max(0.22, 1.8 / Math.max(spatial.dist, 0.4)))
  g.gain.setValueAtTime(0.015 * proximity, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035)
  if (pan) pan.pan.value = Math.min(1, Math.max(-1, spatial.pan))

  osc.connect(bp).connect(g)
  if (pan) {
    g.connect(pan).connect(ctx.destination)
  } else {
    g.connect(ctx.destination)
  }
  osc.start(t0)
  osc.stop(t0 + 0.05)
  step++
}

/** Wow#6 — cascadă scurtă de clicuri mecanice la schimbarea execuției. */
export function playCascade() {
  if (!enabled || !ctx) return
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      if (!ctx) return
      const t0 = ctx.currentTime
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'square'
      osc.frequency.value = 2600 - i * 380
      g.gain.setValueAtTime(0.012, t0)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03)
      osc.connect(g).connect(ctx.destination)
      osc.start(t0)
      osc.stop(t0 + 0.04)
    }, i * 70)
  }
}

export function isTickOn() {
  return enabled
}

/** Returnează noua stare. Necesită un user gesture înainte de primul ON. */
export function toggleTick() {
  enabled = !enabled
  if (enabled && !ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
    } catch {
      enabled = false
      return false
    }
  }
  if (enabled) {
    if (ctx.state === 'suspended') ctx.resume()
    timer = setInterval(tickOnce, 250) // 4 Hz — frecvența balance-ului
  } else if (timer) {
    clearInterval(timer)
    timer = null
  }
  return enabled
}
