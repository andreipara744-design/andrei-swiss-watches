import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { rig, channels, scrollVelocity } from '../state/store.js'

gsap.registerPlugin(ScrollTrigger)

/* =====================================================================
   MASTER TIMELINE — un singur timeline continuu, scrub 0.9, reversibil.
   Pagină totală: 1310vh (Wow#3: act nou MACRO INSPECTION între Calibre
   și Crystal). Mapare vh -> unități timeline (total 10, fracții din 1310):
     01 HERO        0–100     -> 0.000–0.076
     02 HULL        100–300   -> 0.076–0.229
     03 CALIBRE     300–600   -> 0.229–0.458
     04 MACRO       600–750   -> 0.458–0.573   (nou — dive + rack focus)
     05 CRYSTAL     750–900   -> 0.573–0.687
     06 TELEMETRY   900–1020  -> 0.687–0.779
     07 FINISH      1020–1140 -> 0.779–0.870
     08 MANIFEST    1140–1225 -> 0.870–0.935
     09 ALLOCATION  1225–1310 -> 0.935–1.000
   DOF: ferestre în MACRO (rack focus) și CRYSTAL. Zero scurgeri.
   ===================================================================== */

const RAIL_ACTS = [
  [0.0, '01 · HERO'],
  [0.076, '02 · HULL'],
  [0.229, '03 · CALIBRE'],
  [0.458, '04 · MACRO'],
  [0.573, '05 · CRYSTAL'],
  [0.687, '06 · TELEMETRY'],
  [0.779, '07 · FINISH'],
  [0.870, '08 · MANIFEST'],
  [0.935, '09 · ALLOCATION'],
]

function runCounters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count)
    const dec = parseInt(el.dataset.decimals || '0', 10)
    const o = { v: 0 }
    gsap.to(o, {
      v: end,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent =
          dec === 0 && end >= 1000 ? Math.round(o.v).toLocaleString('en-US') : o.v.toFixed(dec)
      },
    })
  })
}

export function buildMasterTimeline() {
  const q = (sel) => document.querySelector(sel)
  const ov = {
    hero: q('[data-ov="hero"]'),
    a1: q('[data-ov="act1"]'),
    act2: q('[data-ov="act2"]'),
    macro: q('[data-ov="macro"]'),
    a3: q('[data-ov="act3"]'),
    panel: q('[data-ov="panel"]'),
    cfg: q('[data-ov="config"]'),
    man: q('[data-ov="manifest"]'),
    closing: q('[data-ov="closing"]'),
  }
  const rows = q('[data-ov="panel"]')?.querySelectorAll('[data-reveal]') || []
  const cue = q('.scroll-cue')

  gsap.set(Object.values(ov).filter(Boolean), { autoAlpha: 0, y: 26 })
  if (rows.length) gsap.set(rows, { autoAlpha: 0, y: 16 })

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: '#scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.9,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        channels.p = self.progress
        scrollVelocity.v = Math.abs(self.getVelocity()) / 100
        const fill = document.getElementById('rail-fill')
        if (fill) fill.style.transform = `scaleY(${self.progress})`
        const label = document.getElementById('rail-act')
        if (label) {
          let name = RAIL_ACTS[0][1]
          for (const [t, n] of RAIL_ACTS) if (self.progress >= t - 1e-4) name = n
          if (label.textContent !== name) label.textContent = name
        }
      },
    },
  })

  /* ---------------- 01 HERO ---------------- */
  tl.to(cue, { autoAlpha: 0, duration: 0.12 }, 0.42)
  tl.to(ov.hero, { autoAlpha: 0, y: -22, duration: 0.18 }, 0.6)

  /* ---------------- 02 HULL ---------------- */
  tl.to(rig, { px: -0.9, py: 0.92, pz: 2.55, tx: 0, ty: 1.02, tz: 0, fov: 27, duration: 0.95 }, 0.763)
  tl.to(channels, { key: 1.35, fog: 0.015, rim: 0.5, duration: 0.6 }, 0.773)
  tl.to(rig, { px: 0.62, py: 1.12, pz: 1.05, tx: 0.3, ty: 1.06, tz: 0, fov: 24, duration: 0.86 }, 1.7)
  tl.to(ov.a1, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 1.04)
  tl.to(ov.a1, { autoAlpha: 0, y: -18, duration: 0.18 }, 2.16)

  /* ---------------- 03 CALIBRE (exploded view) ---------------- */
  tl.to(rig, { px: -0.51, py: 2.95, pz: 3.15, tx: 0, ty: 1.05, tz: 0, fov: 34, duration: 0.52 }, 2.29)
  tl.to(channels, { key: 0.45, rim: 1.1, emissive: 1.0, duration: 0.45 }, 2.4)
  tl.to(channels, { leaderAlpha: 1, duration: 0.25 }, 2.56)
  tl.to(channels, { explode: 1, duration: 1.35, ease: 'power1.inOut' }, 2.62)
  tl.to(rig, { px: 0.51, duration: 1.65, ease: 'none' }, 2.86)
  tl.to(ov.act2, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 2.65)
  tl.to(channels, { explode: 0.4, duration: 0.5, ease: 'power2.inOut' }, 4.3)
  tl.to(channels, { leaderAlpha: 0, duration: 0.22 }, 4.44)
  tl.to(ov.act2, { autoAlpha: 0, y: -14, duration: 0.2 }, 4.44)

  /* ---------------- 04 MACRO INSPECTION (nou) ----------------
     Dive în mișcare + rack focus: focusDistance alunecă de la evadare
     spre plată; orbit lent; Geneva stripes vizibile pe poduri. */
  tl.to(rig, { px: 0.16, py: 1.16, pz: 1.28, tx: 0, ty: 1.02, tz: 0.06, fov: 24, duration: 0.75 }, 4.58)
  tl.to(channels, { dofBokeh: 4.5, dofFocus: 0.018, duration: 0.35 }, 4.95)
  tl.to(rig, { px: -0.1, duration: 0.45, ease: 'none' }, 5.25)
  tl.to(channels, { dofFocus: 0.045, duration: 0.4 }, 5.3)
  tl.to(ov.macro, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 4.75)
  tl.to(ov.macro, { autoAlpha: 0, y: -16, duration: 0.2 }, 5.55)

  /* ---------------- 05 CRYSTAL (sweep + DOF) ---------------- */
  tl.to(rig, { px: -0.2, py: 1.35, pz: 2.6, tx: 0, ty: 0.9, tz: 0.6, fov: 30, duration: 0.42 }, 5.725)
  tl.to(channels, { key: 0.9, rim: 0.7, fog: 0.02, duration: 0.45 }, 5.735)
  tl.fromTo(channels, { sweep: -1.6 }, { sweep: 1.6, duration: 1.0, ease: 'none', immediateRender: false }, 5.95)
  tl.to(channels, { sweepMix: 1, duration: 0.18 }, 5.95)
  tl.to(channels, { crystalRough: 0.03, duration: 1.0, ease: 'power1.inOut' }, 5.95)
  tl.to(channels, { dofBokeh: 5, dofFocus: 0.042, duration: 0.45 }, 6.05)
  tl.to(rig, { px: 0.05, py: 1.0, pz: 0.55, tx: 0, ty: 1.02, tz: -0.4, fov: 26, duration: 0.92 }, 6.15)
  tl.to(ov.a3, { autoAlpha: 1, y: 0, duration: 0.26, ease: 'power2.out' }, 6.11)
  tl.to(ov.a3, { autoAlpha: 0, y: -16, duration: 0.2 }, 6.62)
  tl.to(channels, { dofBokeh: 0, duration: 0.3 }, 6.8)
  tl.to(channels, { sweepMix: 0, duration: 0.28 }, 6.8)

  /* ---------------- 06 TELEMETRY ---------------- */
  tl.to(rig, { px: -0.6, py: 1.0, pz: 3.0, tx: -0.55, ty: 1.0, tz: 0, fov: 33, duration: 0.6 }, 6.87)
  tl.to(channels, { fill: 0.35, exposure: 0.72, duration: 0.5 }, 6.88)
  tl.to(ov.panel, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 7.02)
  if (rows.length) tl.to(rows, { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.25, ease: 'power2.out' }, 7.08)
  tl.call(() => runCounters(), null, 7.12)
  tl.to(ov.panel, { autoAlpha: 0, y: -20, duration: 0.16 }, 7.58)

  /* ---------------- 07 FINISH ---------------- */
  tl.to(rig, { px: 0, py: 1.05, pz: 2.6, tx: 0, ty: 1.02, tz: 0, fov: 30, duration: 0.55 }, 7.786)
  tl.to(channels, { fill: 0.6, exposure: 1.0, duration: 0.5 }, 7.8)
  tl.to(channels, { explode: 0, duration: 0.5, ease: 'power2.inOut' }, 7.9)
  tl.to(ov.cfg, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 7.96)
  tl.to(ov.cfg, { autoAlpha: 0, y: -16, duration: 0.18 }, 8.54)

  /* ---------------- 08 MANIFEST — statement + citat ---------------- */
  tl.to(rig, { px: 0, py: 1.58, pz: 7.5, tx: 0, ty: 1.0, tz: 0, fov: 36, duration: 0.8 }, 8.702)
  tl.to(channels, { rim: 1.2, key: 0.15, fill: 0.3, fog: 0.035, exposure: 0.95, duration: 0.8 }, 8.71)
  tl.to(ov.man, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }, 8.82)
  tl.to(ov.man, { autoAlpha: 0, y: -18, duration: 0.18 }, 9.28)

  /* ---------------- 09 ALLOCATION — push-in + poster (Wow#5) ------------ */
  tl.to(rig, { px: 0, py: 1.02, pz: 3.4, tx: 0, ty: 1.0, tz: 0, fov: 30, duration: 0.7, ease: 'power2.inOut' }, 9.351)
  tl.to(ov.closing, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 9.45)


  return tl
}

