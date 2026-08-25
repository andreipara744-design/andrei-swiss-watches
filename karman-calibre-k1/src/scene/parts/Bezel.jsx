import { useMemo } from 'react'
import * as THREE from 'three'
import { SEGS, useStore } from '../../state/store.js'
import { MAT } from './materials.js'

/* Bezal ceramic sablat — profil lathe cu chanfrein. Segmente pe tier. */
export default function Bezel() {
  const quality = useStore((s) => s.quality)

  const geo = useMemo(() => {
    const pts = [
      [0.150, 0.0],
      [0.204, 0.004],
      [0.208, 0.017],
      [0.195, 0.031],
      [0.150, 0.031],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, SEGS[quality].lathe)
  }, [quality])

  return <mesh geometry={geo} material={MAT.bezelCeramic} castShadow receiveShadow />
}
