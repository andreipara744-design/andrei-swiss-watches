import { useRef } from 'react'
import { PerformanceMonitor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { setState, getState, DPR_CAP, INITIAL_QUALITY } from '../state/store.js'

/* =====================================================================
   PERF (fix lag): PerformanceMonitor din drei guvernează calitatea.
   - onDecline (sub limita inferioară de fps) -> downgrade tier + DPR mai mic
   - onIncline (stabil sus) -> upgrade cu un pas, niciodată peste tier-ul
     inițial al device-ului
   - flipflops=3 + onFallback -> după 3 oscilări se ancorează pe tier-1
   Efecte per tier: DPR 2.0/1.5/1.25 · DOF+SSAO doar tier-3 (SSAO eliminat
   definitiv din chain — contact shadows + key shadow acoperă grounding-ul)
   · volumetrice: eliminate · reflector RT: 512/256/128.
   ===================================================================== */

const RANK = { low: 0, mid: 1, high: 2 }
const NEXT_TIER_DOWN = { high: 'mid', mid: 'low', low: null }
const NEXT_TIER_UP = { low: 'mid', mid: 'high', high: null }

export default function AdaptiveQuality() {
  const setDpr = useThree((s) => s.setDpr)
  const busy = useRef(false)

  const applyTier = (tier) => {
    setState({ quality: tier })
    setDpr(Math.min(window.devicePixelRatio || 1, DPR_CAP[tier]))
  }

  return (
    <PerformanceMonitor
      bounds={(refreshRate) => (refreshRate > 90 ? [50, 92] : [30, 60])}
      flipflops={3}
      onIncline={() => {
        if (busy.current) return
        const cur = getState().quality
        const next = NEXT_TIER_UP[cur]
        if (next && RANK[next] <= RANK[INITIAL_QUALITY]) applyTier(next)
        else setDpr(Math.min(window.devicePixelRatio || 1, DPR_CAP[cur]))
      }}
      onDecline={() => {
        if (busy.current) return
        const next = NEXT_TIER_DOWN[getState().quality]
        if (next) {
          busy.current = true
          applyTier(next)
          setTimeout(() => (busy.current = false), 2500)
        }
      }}
      onFallback={() => applyTier('low')}
    />
  )
}
