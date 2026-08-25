import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SEGS, refs, scrollVelocity, getState, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Tourbillon volant la ora 6 — SINGURUL punct emisiv al scenei:
   puntea de balans amber (#FFAB2E). Intensitate = channels.emissive (scroll)
   × puls (channels.pulse la schimbarea execuției).
   - cage: 60s/rev, boost ∝ scroll velocity (reversibil prin scrub)
   - balance: oscilație ±40° @ 4 Hz vizual
   - hairspring: spirală Arhimede -> TubeGeometry (segmente pe tier) */

function buildHairspring(segments) {
  const pts = []
  const coils = 5.25
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const a = t * coils * Math.PI * 2
    const r = 0.006 + t * (0.030 - 0.006)
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  return new THREE.TubeGeometry(curve, segments, 0.00055, 5, false)
}

export default function Tourbillon({ anchorRef }) {
  const quality = useStore((s) => s.quality)
  const S = SEGS[quality]

  const cage = useRef()
  const balance = useRef()

  const ringLow = useMemo(() => new THREE.TorusGeometry(0.0515, 0.0042, quality === 'low' ? 8 : 10, S.torus), [quality])
  const ringUp = useMemo(() => new THREE.TorusGeometry(0.0495, 0.0038, quality === 'low' ? 8 : 10, S.torus), [quality])
  const springGeo = useMemo(() => buildHairspring(S.tube), [quality])

  useEffect(() => {
    if (anchorRef) refs.anchors.tourbillon = anchorRef.current
    return () => { if (refs.anchors.tourbillon === anchorRef?.current) delete refs.anchors.tourbillon }
  }, [anchorRef])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const reduced = getState().reducedMotion
    if (!reduced && cage.current) {
      const base = (Math.PI * 2) / 60                        // 60s/rev
      const boost = Math.min(30, 1 + scrollVelocity.v * 0.08) // cuplare scroll
      cage.current.rotation.y -= base * boost * dt
    }
    if (!reduced && balance.current) {
      balance.current.rotation.y = Math.sin(t * Math.PI * 2 * 4) * 0.698 // ±40° @ 4Hz
    }
  })

  const pillars = [0, 1, 2].map((i) => (i / 3) * Math.PI * 2)

  return (
    <group position={[0, 0, 0.098]}>
      {/* micro-lumină amber în cage — mecanismul e mereu lizibil pe cadranul închis */}
      <pointLight color="#ffb46b" intensity={0.55} distance={0.22} decay={2} position={[0, 0.05, 0]} />

      {/* platou inferior + rubină centrală */}
      <mesh material={MAT.steel}>
        <cylinderGeometry args={[0.054, 0.057, 0.006, S.cyl]} />
      </mesh>
      <mesh position={[0, 0.006, 0]} material={MAT.ruby}>
        <cylinderGeometry args={[0.005, 0.005, 0.003, 12]} />
      </mesh>

      {/* CAGE (rotativ) */}
      <group ref={cage}>
        <mesh geometry={ringLow} position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel} castShadow />
        <mesh geometry={ringUp} position={[0, 0.046, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel} castShadow />
        {pillars.map((a, i) => (
          <mesh
            key={`${i}-${quality}`}
            position={[Math.sin(a) * 0.0505, 0.029, Math.cos(a) * 0.0505]}
            rotation={[0, a, 0]}
            material={MAT.steel}
          >
            <boxGeometry args={[0.0075, 0.036, 0.0105]} />
          </mesh>
        ))}
        {/* pointer secundar amber pe cage */}
        <mesh position={[0, 0.046, -0.0485]} material={MAT.amberEmissive}>
          <boxGeometry args={[0.0045, 0.0022, 0.02]} />
        </mesh>
      </group>

      {/* BALANCE (oscilant ±40° @ 4Hz) */}
      <group ref={balance} position={[0, 0.028, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={MAT.brass}>
          <torusGeometry args={[0.039, 0.005, quality === 'low' ? 8 : 10, S.torus]} />
        </mesh>
        {[0, Math.PI / 2].map((a, i) => (
          <mesh key={i} rotation={[0, a, 0]} material={MAT.brass}>
            <boxGeometry args={[0.074, 0.0035, 0.007]} />
          </mesh>
        ))}
      </group>

      {/* hairspring */}
      <mesh geometry={springGeo} position={[0, 0.0375, 0]} material={MAT.handSteel} />

      {/* PUNTEA FIXĂ + strip-ul EMISSIV amber (sursa de bloom) */}
      <group position={[0, 0.056, 0]}>
        <mesh material={MAT.bridge}>
          <boxGeometry args={[0.128, 0.006, 0.017]} />
        </mesh>
        {[-0.06, 0.06].map((x, i) => (
          <mesh key={i} position={[x, -0.009, 0]} material={MAT.steel}>
            <cylinderGeometry args={[0.006, 0.006, 0.02, 12]} />
          </mesh>
        ))}
        <mesh position={[0, -0.0055, 0]} material={MAT.amberEmissive}>
          <boxGeometry args={[0.116, 0.0035, 0.011]} />
        </mesh>
      </group>

      <object3D ref={anchorRef} />
    </group>
  )
}
