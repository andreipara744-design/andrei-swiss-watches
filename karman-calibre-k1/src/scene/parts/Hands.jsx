import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState } from '../../state/store.js'
import { MAT } from './materials.js'

/* Ace dauphine (Extrude din profil romboidal). Ora statică editorială 10:09.
   Geometria construită în plan XY cu vârful spre -Z (ora 12 local). */

function handGeometry(length, width, tail) {
  const s = new THREE.Shape()
  s.moveTo(-width / 2, 0)
  s.lineTo(0, length)
  s.lineTo(width / 2, 0)
  s.lineTo(0, -tail)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 1 })
  g.rotateX(-Math.PI / 2) // +Y(shape) -> -Z(local, adică ora 12)
  return g
}

const HOUR_ANGLE = -(10 + 9.6 / 60) / 12 * Math.PI * 2   // sens orar privit din față = rot.y negativ
const MIN_ANGLE = -(9.6 / 60) * Math.PI * 2

export default function Hands() {
  const hourGeo = useMemo(() => handGeometry(0.088, 0.017, 0.02), [])
  const minGeo = useMemo(() => handGeometry(0.132, 0.013, 0.022), [])

  // micro-sway la beat-ul balance-ului viață mecanică fără a distrage
  const g = useRef()
  useFrame((state) => {
    if (getState().reducedMotion || !g.current) return
    const t = state.clock.elapsedTime
    g.current.position.z = Math.sin(t * Math.PI * 2 * 4) * 0.0004
  })

  return (
    <group ref={g}>
      <mesh geometry={hourGeo} position={[0, 0.010, 0]} rotation={[0, HOUR_ANGLE, 0]} material={MAT.handSteel} castShadow />
      <mesh geometry={minGeo} position={[0, 0.015, 0]} rotation={[0, MIN_ANGLE, 0]} material={MAT.handSteel} castShadow />
      <mesh position={[0, 0.013, 0]} material={MAT.steel}>
        <cylinderGeometry args={[0.0115, 0.013, 0.014, 24]} />
      </mesh>
    </group>
  )
}
