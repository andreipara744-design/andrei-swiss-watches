import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { channels, refs, getState } from '../state/store.js'
import { clamp01 } from '../lib/utils.js'

/* =====================================================================
   Ancore 3D -> DOM (Act Calibre): carduri poziționate INTEGRAL din JS
   (transform pe centrul cardului), anti-overlap pe rect-uri reale măsurate
   per frame, linie leader de la dot până la muchia cardului dinspre anchor.
   ===================================================================== */

const IDS = ['crystal', 'train', 'tourbillon', 'plate']
const THRESHOLDS = { crystal: 0.1, train: 0.28, tourbillon: 0.4, plate: 0.28 }

// offset-ul dorit al CENTRULUI cardului față de anchor (px)
const BASE = {
  crystal: [112, -72],
  train: [122, 22],
  tourbillon: [-116, -80],
  plate: [-130, 26],
}
const GAP = 12

const _V = new THREE.Vector3()

export default function AnchorTracker() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const nodes = useRef({})

  useEffect(() => {
    nodes.current = {}
    document.querySelectorAll('[data-leader]').forEach((el) => {
      nodes.current[el.dataset.leader] = el
    })
  }, [])

  useFrame(() => {
    if (getState().reducedMotion) return
    const alpha = channels.leaderAlpha
    const e = channels.explode
    const active = []

    for (const id of IDS) {
      const el = nodes.current[id]
      if (!el) continue
      const obj = refs.anchors && refs.anchors[id]
      if (!obj || alpha <= 0.002) {
        if (el.style.opacity !== '0') el.style.opacity = '0'
        continue
      }
      obj.getWorldPosition(_V)
      _V.project(camera)
      if (_V.z > 1 || _V.z < -1) {
        el.style.opacity = '0'
        continue
      }
      active.push({
        id,
        el,
        x: (_V.x * 0.5 + 0.5) * size.width,
        y: (-_V.y * 0.5 + 0.5) * size.height,
        card: el.querySelector('.leader-card'),
        line: el.querySelector('.leader-line'),
      })
    }

    // dimensiuni reale ale cardurilor (fallback la constante)
    for (const it of active) {
      it.w = it.card ? it.card.offsetWidth || 210 : 210
      it.h = it.card ? it.card.offsetHeight || 42 : 42
    }

    /* ---- anti-overlap: sortare pe y + separare verticală minimă ---- */
    active.sort((a, b) => a.y - b.y)
    const placed = []
    for (const it of active) {
      let [ox, oy] = BASE[it.id]
      let guard = 30
      while (guard-- > 0) {
        const cx = it.x + ox
        const cy = it.y + oy
        const clash = placed.some(
          (p) =>
            cx + it.w / 2 > p.x1 - GAP &&
            cx - it.w / 2 < p.x2 + GAP &&
            cy + it.h / 2 > p.y1 - GAP &&
            cy - it.h / 2 < p.y2 + GAP
        )
        if (!clash) break
        oy += oy >= 0 ? GAP : -GAP // împins în propria direcție
      }
      placed.push({
        x1: it.x + ox - it.w / 2,
        x2: it.x + ox + it.w / 2,
        y1: it.y + oy - it.h / 2,
        y2: it.y + oy + it.h / 2,
      })
      it._ox = ox
      it._oy = oy
    }

    /* ---- scriere DOM ---- */
    for (const it of active) {
      const local = clamp01((e - THRESHOLDS[it.id]) / 0.08)
      it.el.style.opacity = (local * alpha).toFixed(3)
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0)`
      if (it.card) {
        it.card.style.transform = `translate3d(${(it._ox - it.w / 2).toFixed(1)}px, ${(
          it._oy -
          it.h / 2
        ).toFixed(1)}px, 0)`
        it.card.style.textAlign = it._ox < 0 ? 'right' : 'left'
      }
      if (it.line) {
        // linia: dot (0,0 în spațiul containerului) -> punctul cardului cel mai aproape de anchor
        const rx1 = it._ox - it.w / 2
        const rx2 = it._ox + it.w / 2
        const ry1 = it._oy - it.h / 2
        const ry2 = it._oy + it.h / 2
        const ex = Math.min(Math.max(0, rx1), rx2)
        const ey = Math.min(Math.max(0, ry1), ry2)
        const len = Math.hypot(ex, ey)
        if (len > 1) {
          it.line.style.width = `${len.toFixed(1)}px`
          it.line.style.transform = `rotate(${Math.atan2(ey, ex).toFixed(3)}rad)`
        }
      }
    }
  })

  return null
}
