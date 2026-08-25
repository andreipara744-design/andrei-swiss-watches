import * as THREE from 'three'

/* Wordmark 3D „ANDREI" — litere modulare autor-draw (stencil grotesk),
   extrudate cu bevel ca să prindă rim light-ul pe chanfreae.
   Zero dependență de font JSON — identitate tipografică proprie casei. */

const TH = 0.125         // grosimea trăsăturii (unități grilă)
const TRACKING = 0.15

const GLYPHS = {
  A: { w: 0.38, strokes: [[0, 0, 0.17, 1], [0.19, 1, 0.38, 0], [0.07, 0.40, 0.31, 0.40]] },
  D: { w: 0.36, strokes: [[0, 0, 0, 1], [0, 1, 0.14, 1], [0.26, 0.86, 0.26, 0.14], [0.14, 0, 0, 0]] },
  E: { w: 0.30, strokes: [[0, 0, 0, 1], [0, 1, 0.28, 1], [0, 0.55, 0.22, 0.55], [0, 0, 0.28, 0]] },
  I: { w: 0.10, strokes: [[0, 0, 0, 1]] },
  R: { w: 0.36, strokes: [[0, 0, 0, 1], [0, 1, 0.26, 1], [0.26, 1, 0.26, 0.56], [0, 0.56, 0.26, 0.56], [0.16, 0.54, 0.34, 0]] },
  M: { w: 0.48, strokes: [[0, 0, 0, 1], [0, 1, 0.22, 0.30], [0.24, 0.30, 0.48, 1], [0.48, 1, 0.48, 0]] },
  N: { w: 0.40, strokes: [[0, 0, 0, 1], [0, 1, 0.38, 0], [0.40, 0, 0.40, 1]] },
}

// Á = A + accent (bară scurtă înclinată deasupra) — păstrat pentru flexibilitate
GLYPHS['Á'] = { ...GLYPHS.A, strokes: [...GLYPHS.A.strokes, [0.13, 1.16, 0.27, 1.34]] }

function roundedRectShape(len, th, r) {
  const s = new THREE.Shape()
  const w = len, h = th
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false)
  s.lineTo(w / 2, h / 2 - r)
  s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false)
  s.lineTo(-w / 2 + r, h / 2)
  s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false)
  s.lineTo(-w / 2, -h / 2 + r)
  s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}

/**
 * Construiește wordmark-ul. Returnează { group, width } în unități grilă
 * (înălțime literă = 1). Componenta apelatoare aplică scale.
 */
export function buildWordmark(word, material) {
  const group = new THREE.Group()
  let cursorX = 0
  let maxTop = 1
  for (const ch of word) {
    const g = GLYPHS[ch] || GLYPHS['A']
    for (const [x1, y1, x2, y2] of g.strokes) {
      const dx = x2 - x1, dy = y2 - y1
      const len = Math.hypot(dx, dy) + TH * 0.9   // overlap la joncțiuni
      const shape = roundedRectShape(len, TH, TH * 0.45)
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.13,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.011,
        bevelSegments: 2,
      })
      geo.translate(0, 0, -0.065)
      const mesh = new THREE.Mesh(geo, material)
      mesh.castShadow = true
      mesh.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0)
      mesh.rotation.z = Math.atan2(dy, dx)
      group.add(mesh)
    }
    maxTop = Math.max(maxTop, ...g.strokes.map((s) => s[3]))
    cursorX += g.w + TRACKING
  }
  return { group, width: cursorX - TRACKING, height: maxTop }
}
