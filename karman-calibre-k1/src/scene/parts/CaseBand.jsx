import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { SEGS, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Bandă de carcasă titan periat (Lathe), 4 corniere, coroană la ora 3.
   Profil local: raza exterioară ~0.216 (carcasă Ø42mm @ scară dm).
   Segmente geometrie reactive pe tier (governor 3 niveluri). */
export default function CaseBand() {
  const quality = useStore((s) => s.quality)
  const S = SEGS[quality]

  const caseGeo = useMemo(() => {
    const pts = [
      [0.150, -0.104],
      [0.196, -0.100],
      [0.214, -0.052],
      [0.216, 0.010],
      [0.207, 0.060],
      [0.186, 0.102],
      [0.152, 0.110],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, S.lathe)
  }, [quality])

  const crownGeo = useMemo(() => new THREE.CylinderGeometry(0.031, 0.031, 0.036, S.cyl), [quality])

  const LUGS = [
    [-0.062, -0.186],
    [0.062, -0.186],
    [-0.062, 0.186],
    [0.062, 0.186],
  ]

  return (
    <group>
      <mesh geometry={caseGeo} material={MAT.caseTi} castShadow receiveShadow />

      {LUGS.map(([x, z], i) => (
        <RoundedBox
          key={`${i}-${quality}`}
          args={[0.052, 0.048, 0.115]}
          radius={0.014}
          smoothness={quality === 'low' ? 2 : 3}
          position={[x, -0.02, z]}
          rotation={[z > 0 ? 0.12 : -0.12, 0, 0]}
          material={MAT.caseTi}
          castShadow
        />
      ))}

      {/* coroană — axă pe X, caneluri sugerate prin 2 inele */}
      <group position={[0.237, 0.004, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh geometry={crownGeo} material={MAT.steel} castShadow />
        {[0.0105, -0.0105].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel}>
            <torusGeometry args={[0.0315, 0.0032, 8, S.torus]} />
          </mesh>
        ))}
        <mesh position={[0, 0.019, 0]} material={MAT.steel}>
          <cylinderGeometry args={[0.02, 0.026, 0.006, S.cyl]} />
        </mesh>
      </group>
    </group>
  )
}
