import { useMemo } from 'react'
import * as THREE from 'three'
import { SEGS, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Fond de carcasă: inel titan (Shape cu gaură, extrudat) + geam safir. */
export default function Caseback() {
  const quality = useStore((s) => s.quality)

  const ringGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.absarc(0, 0, 0.205, 0, Math.PI * 2, false)
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.158, 0, Math.PI * 2, true)
    s.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false })
    g.rotateX(-Math.PI / 2)
    return g
  }, [])

  return (
    <group>
      <mesh geometry={ringGeo} position={[0, -0.02, 0]} material={MAT.caseTi} castShadow receiveShadow />
      <mesh position={[0, -0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MAT.backGlass}>
        <circleGeometry args={[0.157, SEGS[quality].sphere]} />
      </mesh>
    </group>
  )
}
