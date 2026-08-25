import { useMemo } from 'react'
import * as THREE from 'three'
import { SEGS, useStore } from '../../state/store.js'
import { MAT } from './materials.js'
import { bridgeGeometry } from './bridge.js'

/* Plată principală sablată-perlată (textură procedurală 1024², roughness+bump)
   + poduri rhodium cu șuruburi înslățite. Segmente pe tier. */
export default function Mainplate({ anchorRef }) {
  const quality = useStore((s) => s.quality)
  const S = SEGS[quality]

  const discGeo = useMemo(() => new THREE.CylinderGeometry(0.163, 0.163, 0.02, S.cyl), [quality])
  const bridgeA = useMemo(
    () =>
      bridgeGeometry(
        [
          [-0.115, -0.08],
          [-0.01, -0.08],
          [0.015, -0.03],
          [0.005, 0.06],
          [-0.115, 0.05],
        ],
        0.007
      ),
    []
  )
  const bridgeB = useMemo(
    () =>
      bridgeGeometry(
        [
          [0.04, 0.045],
          [0.11, 0.055],
          [0.105, 0.12],
          [0.03, 0.115],
        ],
        0.007
      ),
    []
  )

  return (
    <group>
      <mesh geometry={discGeo} material={MAT.plate} castShadow receiveShadow />

      <mesh geometry={bridgeA} material={MAT.bridge} position={[0, 0.014, 0]} castShadow />
      <mesh geometry={bridgeB} material={MAT.bridge} position={[0, 0.014, 0]} castShadow />

      {[[-0.108, -0.072], [-0.108, 0.044], [0.098, 0.062]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.019, z]} material={MAT.steel}>
          <cylinderGeometry args={[0.0068, 0.0068, 0.004, S.cyl]} />
        </mesh>
      ))}

      <object3D ref={anchorRef} position={[-0.05, 0.02, -0.02]} />
    </group>
  )
}
