import { useMemo } from 'react'
import * as THREE from 'three'
import { SEGS, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Cristal safir box ușor bombat — transmission 1.0, IOR 1.77, dispersion 0.15
   (parametri fizici completi din spec). Roughness animat pe scroll de master
   timeline (channels.crystalRough 0.18 -> 0.04, Act Crystal). */
export default function Crystal() {
  const quality = useStore((s) => s.quality)

  const geo = useMemo(() => {
    const pts = [
      [0.001, 0.019],
      [0.072, 0.017],
      [0.132, 0.012],
      [0.168, 0.004],
      [0.178, 0.0],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, SEGS[quality].sphere)
  }, [quality])

  return <mesh geometry={geo} material={MAT.crystal} />
}
