import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SEGS, getState, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Train de roți procedural: Shape dinți trapezoidali -> Extrude.
   Vitezele roților sunt cuplate la cage speed (boost ∝ scroll velocity,
   integral reversibil prin scrub). Segmente cilindri pe tier. */

function gearGeometry(teeth, rOut, toothH, depth, holeR) {
  const s = new THREE.Shape()
  const N = teeth
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2
    const a1 = ((i + 0.3) / N) * Math.PI * 2
    const a2 = ((i + 0.5) / N) * Math.PI * 2
    const a3 = ((i + 0.8) / N) * Math.PI * 2
    const rr = rOut - toothH
    if (i === 0) s.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr)
    else s.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr)
    s.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut)
    s.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut)
    s.lineTo(Math.cos(a3) * rr, Math.sin(a3) * rr)
  }
  s.closePath()
  const hole = new THREE.Path()
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true)
  s.holes.push(hole)
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false })
  geo.rotateX(-Math.PI / 2)
  return geo
}

const WHEELS = [
  { id: 'barrel', teeth: 30, r: 0.062, th: 0.010, x: -0.055, z: -0.032, mat: 'brass', speed: 0.35 },
  { id: 'center', teeth: 24, r: 0.046, th: 0.009, x: 0.048, z: -0.012, mat: 'brass', speed: -0.55 },
  { id: 'third', teeth: 20, r: 0.032, th: 0.008, x: 0.004, z: 0.052, mat: 'steel', speed: 0.95 },
  { id: 'escape', teeth: 15, r: 0.026, th: 0.011, x: 0.048, z: 0.074, mat: 'steel', speed: -2.4 }, // roata de evadare
]

export default function GearTrain() {
  const quality = useStore((s) => s.quality)
  const S = SEGS[quality]
  const wheelRefs = useRef([])

  const geos = useMemo(
    () => WHEELS.map((w) => gearGeometry(w.teeth, w.r, w.th, 0.010, w.r * 0.18)),
    []
  )

  useFrame((state, dt) => {
    if (getState().reducedMotion) return
    // cuplare la scroll velocity — parametri domoli (feedback: 30x era exagerat)
        wheelRefs.current.forEach((m, i) => {
      if (!m) return
      // Wow#1 — evadare deadbeat: 8 bătăi/sec la 4 Hz, snap rapid per bătaie
      if (i === 3) {
        const beats = state.clock.elapsedTime * 8
        const idx = Math.floor(beats)
        const frac = beats - idx
        const eased = 1 - Math.pow(1 - Math.min(1, frac * 5), 3)
        const target = -(idx + eased) * (Math.PI / 15) // 15 dinți -> 12°/bătaie
        m.rotation.y += (target - m.rotation.y) * Math.min(1, dt * 26)
        return
      }
      m.rotation.y += WHEELS[i].speed * dt
    })
  })

  return (
    <group>
      {WHEELS.map((w, i) => (
        <group key={w.id} position={[w.x, 0, w.z]}>
          <mesh ref={(el) => (wheelRefs.current[i] = el)} geometry={geos[i]} material={MAT[w.mat]} castShadow />
          {/* pinion la pivot */}
          <mesh position={[0, 0.014, 0]} material={MAT.steel}>
            <cylinderGeometry args={[0.0085, 0.0085, 0.02, S.cyl]} />
          </mesh>
        </group>
      ))}

      {[[-0.098, -0.068], [0.024, -0.068], [-0.098, 0.002], [0.094, 0.038], [0.094, 0.108]].map(([x, z], i) => (
        <group key={`scr${i}`} position={[x, 0.024, z]}>
          <mesh material={MAT.steel}>
            <cylinderGeometry args={[0.0068, 0.0068, 0.004, S.cyl]} />
          </mesh>
          <mesh position={[0, 0.0022, 0]} rotation={[0, i * 0.7, 0]}>
            <boxGeometry args={[0.011, 0.0009, 0.0016]} />
            <meshStandardMaterial color="#14161a" metalness="0.9" roughness="0.35" />
          </mesh>
        </group>
      ))}

      {/* rubine (material autentic de calibru, nu accent UI) */}
      {WHEELS.map((w) => (
        <mesh key={`rb-${w.id}`} position={[w.x, 0.021, w.z]} material={MAT.ruby}>
          <cylinderGeometry args={[0.005, 0.005, 0.003, 12]} />
        </mesh>
      ))}
    </group>
  )
}


