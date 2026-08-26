import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { setState, getState, DPR_CAP, INITIAL_QUALITY } from '../state/store.js'

/* =====================================================================
   PERF: hysteresis pe tier — cooldown 4s între schimbări, ca remount-ul
   reflectorului (key={quality}) să nu se întâmple în buclă.
   ===================================================================== */

const WINDOW_FRAMES = 75
const DOWNGRADE_FPS = 47
const RECOVERY_FPS = 56
const RECOVERY_MS = 8000
const COOLDOWN_S = 4

const RANK = { low: 0, mid: 1, high: 2 }
const NEXT_TIER_DOWN = { high: 'mid', mid: 'low', low: null }
const NEXT_TIER_UP = { low: 'mid', mid: 'high', high: null }

function applyTier(tier, setDpr) {
  setState({ quality: tier })
  setDpr(Math.min(window.devicePixelRatio || 1, DPR_CAP[tier]))
}

export default function Governor() {
  const setDpr = useThree((s) => s.setDpr)
  const acc = useRef({ n: 0, t: 0, strikes: 0, goodMs: 0, cooldown: 0 })

  useFrame((_, dt) => {
    const a = acc.current
    const d = Math.max(dt, 1e-4)
    a.n += 1
    a.t += d
    if (a.cooldown > 0) a.cooldown = Math.max(0, a.cooldown - d)

    if (fpsWindowDone(a)) return
    const fps = a.n / a.t
    a.n = 0
    a.t = 0

    if (fps < DOWNGRADE_FPS) {
      a.strikes += 1
      a.goodMs = 0
    } else {
      a.strikes = Math.max(0, a.strikes - 1)
      if (fps >= RECOVERY_FPS) a.goodMs += (WINDOW_FRAMES / fps) * 1000
    }

    if (a.cooldown > 0) return

    if (a.strikes >= 2) {
      a.strikes = 0
      a.goodMs = 0
      const next = NEXT_TIER_DOWN[getState().quality]
      if (next) {
        applyTier(next, setDpr)
        a.cooldown = COOLDOWN_S
      }
      return
    }

    if (a.goodMs >= RECOVERY_MS) {
      a.goodMs = 0
      const next = NEXT_TIER_UP[getState().quality]
      if (next && RANK[next] <= RANK[INITIAL_QUALITY]) {
        applyTier(next, setDpr)
        a.cooldown = COOLDOWN_S
      }
    }
  })

  return null
}

function fpsWindowDone(a) {
  if (a.n < WINDOW_FRAMES) return true
  return false
}
