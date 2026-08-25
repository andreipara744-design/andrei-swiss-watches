import * as THREE from 'three'
import { INITIAL_QUALITY } from '../state/store.js'

/* Texturi 100% procedurale la rezoluția maximă practică (spec: „texturi
   generate procedural la rezoluție maximă suportată") — zero asseturi externe,
   zero upscalare vizibilă. Anisotropy 16 peste tot pentru claritate la unghiuri.
   Mediul de studio e generat în scene/Environment.jsx cu Lightformers;
   pentru HDRI-ul "Blackbox Studio": înlocuiește <Environment> acolo cu
   <Environment files="/hdri/blackbox_studio_1k.hdr" /> — restul nu se schimbă. */

const make = (size, draw) => {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  draw(ctx, size)
  return c
}

const toTex = (canvas, { srgb = false, repeat = null } = {}) => {
  const t = new THREE.CanvasTexture(canvas)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  t.anisotropy = 16
  return t
}

/* Perie liniară — roughnessMap pt. titan brushed (512², striatii fine) */
export const brushedTexture = (() => {
  let tex = null
  return () => {
    if (tex) return tex
    const c = make(512, (ctx, S) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S)
      for (let i = 0; i < 2600; i++) {
        const y = Math.random() * S
        const v = 235 + Math.random() * 20
        ctx.strokeStyle = `rgba(${v | 0},${v | 0},${v | 0},0.5)`
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(S, y + (Math.random() - 0.5) * 1.5); ctx.stroke()
      }
      for (let i = 0; i < 110; i++) {
        const y = Math.random() * S
        ctx.fillStyle = 'rgba(190,190,195,0.35)'
        ctx.fillRect(0, y, S, 0.7)
      }
    })
    tex = toTex(c, { repeat: [3, 1] })
    return tex
  }
})()

/* Granulație sablată — roughnessMap pt. ceramic (512²) */
export const grainTexture = (() => {
  let tex = null
  return () => {
    if (tex) return tex
    const c = make(512, (ctx, S) => {
      const img = ctx.createImageData(S, S)
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 215 + Math.random() * 40
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v
        img.data[i + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
    })
    tex = toTex(c, { repeat: [4, 4] })
    return tex
  }
})()

/* Perlage — roți de ceasornicar suprapuse, 1024² (roughness+bump pe plată) */
export const perlageTexture = (() => {
  let tex = null
  return () => {
    if (tex) return tex
    const c = make(1024, (ctx, S) => {
      ctx.fillStyle = '#c9c9c9'; ctx.fillRect(0, 0, S, S)
      const step = 92
      for (let row = -1; row * step < S + step; row++) {
        for (let col = -1; col * step < S + step; col++) {
          const x = col * step + (row % 2 ? step / 2 : 0)
          const y = row * step
          for (let r = 52; r > 8; r -= 10) {
            ctx.beginPath()
            ctx.arc(x, y, r, 0, Math.PI * 2)
            ctx.strokeStyle = r % 20 === 12 ? 'rgba(150,150,155,0.35)' : 'rgba(225,225,230,0.30)'
            ctx.lineWidth = 4
            ctx.stroke()
          }
        }
      }
    })
    tex = toTex(c, { repeat: [2, 2] })
    return tex
  }
})()

/* Cadran 2048² — sunburst, track minute, brand ANDREI / MERIDIAN 01,
   apertură tourbillon la 6h. Randat crisp la orice zoom (anisotropy 16). */
/* Cadran 4096² (tier-3) / 2048² (restul) — glyph-uri mari, crisp la zoom.
   Toate coordonatele scalate cu k = S/2048. */
export const dialTexture = (() => {
  let tex = null
  return () => {
    if (tex) return tex
    // rezoluție adaptivă: close-up-ul din Act Calibre cere ~2x densitate
    // pixeli vs. ecran la zoom maxim; pe tier-1 păstrăm 2048 pentru memorie
    const S = INITIAL_QUALITY === 'high' ? 4096 : 2048
    const k = S / 2048
    const c = make(S, (ctx) => {
      const cx = S / 2
      const g = ctx.createRadialGradient(cx, cx, 120 * k, cx, cx, cx)
      g.addColorStop(0, '#101216'); g.addColorStop(0.75, '#0a0b0d'); g.addColorStop(1, '#07080a')
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S)
      for (let i = 0; i < 520; i++) {
        const a = (i / 520) * Math.PI * 2
        ctx.strokeStyle = `rgba(200,214,235,${0.012 + Math.random() * 0.02})`
        ctx.lineWidth = 2 * k
        ctx.beginPath(); ctx.moveTo(cx, cx); ctx.lineTo(cx + Math.cos(a) * cx, cx + Math.sin(a) * cx); ctx.stroke()
      }
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2
        const long = i % 5 === 0
        const r1 = (long ? 904 : 924) * k
        const r2 = 952 * k
        ctx.strokeStyle = long ? 'rgba(212,218,228,0.9)' : 'rgba(150,156,166,0.65)'
        ctx.lineWidth = (long ? 10 : 5) * k
        ctx.beginPath()
        ctx.moveTo(cx + Math.sin(a) * r1, cx - Math.cos(a) * r1)
        ctx.lineTo(cx + Math.sin(a) * r2, cx - Math.cos(a) * r2)
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(224,228,236,0.96)'
      ctx.textAlign = 'center'
      try { ctx.letterSpacing = `${34 * k}px` } catch { /* Safari vechi */ }
      ctx.font = `700 ${Math.round(150 * k)}px "Space Grotesk", sans-serif`
      ctx.fillText('A N D R E I', cx, 660 * k)
      try { ctx.letterSpacing = `${14 * k}px` } catch { /* noop */ }
      ctx.font = `500 ${Math.round(64 * k)}px "Inter", sans-serif`
      ctx.fillStyle = 'rgba(176,182,194,0.9)'
      ctx.fillText('MERI 01', cx, 760 * k)
      ctx.beginPath(); ctx.arc(cx, cx + 600 * k, 256 * k, 0, Math.PI * 2)
      ctx.fillStyle = '#050506'; ctx.fill()
      ctx.lineWidth = 8 * k; ctx.strokeStyle = 'rgba(200,206,216,0.35)'; ctx.stroke()
    })
    tex = toTex(c, { srgb: true })
    return tex
  }
})()
