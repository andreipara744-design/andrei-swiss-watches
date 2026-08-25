import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { buildWordmark } from '../../lib/glyphs.js'
import { MAT } from './materials.js'
import { wm, getState } from '../../state/store.js'

/* Wordmark „ANDREI" în spațiul 3D — litere modulare extrudate PBR (titan
   periat), în spatele obiectului la z=-1.5, cu yaw constant ca fețele să
   prindă rim light-ul. Rise intro din wm.rise; scale responsive. */
export default function Wordmark() {
  const holder = useRef()

  const built = useMemo(() => buildWordmark('ANDREI', MAT.wordmark), [])

  useFrame((state) => {
    if (!holder.current) return
    const reduced = getState().reducedMotion
    holder.current.position.y = reduced ? 0.02 : 0.02 + wm.rise
    if (!reduced) holder.current.rotation.y = wm.rot * 0.35

    // fit pe lățimea vizibilă la z=-1.5 + yaw constant ca fețele literelor
    // să prindă rim light-ul (nu monolit plat)
    const cam = state.camera
    const dist = cam.position.z - (-1.5)
    const visH = 2 * Math.tan(((cam.fov || 32) * Math.PI) / 360) * dist
    const visW = visH * (state.size.width / state.size.height)
    const s = Math.min(1.28, (visW * 0.78) / Math.max(built.width, 0.001))
    holder.current.scale.setScalar(s)
    holder.current.position.x = -(built.width * s) / 2 - visW * 0.05
    holder.current.rotation.y = wm.rot * 0.35 - 0.3
  })

  return (
    <group ref={holder} position={[0, 0.02, -1.5]}>
      <primitive object={built.group} />
    </group>
  )
}
