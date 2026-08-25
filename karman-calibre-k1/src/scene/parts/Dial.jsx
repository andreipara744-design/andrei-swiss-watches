import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { SEGS, useStore, horology, scrollVelocity } from '../../state/store.js'
import { MAT } from './materials.js'
import { deg } from '../../lib/utils.js'

/* Cadran lac negru (textură canvas 2048²: sunburst + track minute +
   ANDREI / MERIDIAN 01 + apertură tourbillon la 6h), index-aplicați. */
export default function Dial() {
  const quality = useStore((s) => s.quality)
  const R = 0.168
  const reserveHand = useRef()

  /* Wow#1 — rezervă de mers live: se epuizează lent în timp real și se
     „armează" din scroll (scroll-ul = armarea coroanei). */
  useFrame((_, dt) => {
    const h = horology
    h.reserve = Math.min(1, Math.max(0.04, h.reserve - dt / 600 + Math.min(scrollVelocity.v * 0.0016, dt * 0.5)))
    if (reserveHand.current) {
      const a = -1.05 + h.reserve * 2.1 // -60°..+60°
      reserveHand.current.rotation.y += (a - reserveHand.current.rotation.y) * Math.min(1, dt * 8)
    }
  })

  const indices = useMemo(() => {
    const arr = []
    for (let i = 0; i < 12; i++) {
      if (i === 6) continue // apertură tourbillon
      const a = deg(i * 30)
      arr.push({ key: `i${i}`, x: Math.sin(a) * 0.142, z: -Math.cos(a) * 0.142, rotY: a, double: i === 0 })
    }
    return arr
  }, [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={MAT.dial} receiveShadow>
        <circleGeometry args={[R, SEGS[quality].sphere]} />
      </mesh>

      {/* capacul aperturei (cerc vopsit în textură + disc fizic sub cage) */}
      <mesh position={[0, 0.0008, 0.098]} material={MAT.apertureDark} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.057, 40]} />
      </mesh>
      {/* inel-cadru polișat în jurul aperturei — conturează cerculețul */}
      <mesh position={[0, 0.0025, 0.098]} rotation={[Math.PI / 2, 0, 0]} material={MAT.steel}>
        <torusGeometry args={[0.059, 0.0035, 10, 64]} />
      </mesh>

      {/* Wow#1 — complicație rezervă de mers la ora 9 */}
      <group position={[-0.095, 0.0045, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={MAT.bridge}>
          <ringGeometry args={[0.026, 0.034, 24, 1, deg(-60), deg(120)]} />
        </mesh>
        <group ref={reserveHand}>
          <mesh position={[0.013, 0, 0]} material={MAT.handSteel}>
            <boxGeometry args={[0.026, 0.0022, 0.0022]} />
          </mesh>
          <mesh position={[0.024, 0, 0]} material={MAT.amberEmissive}>
            <boxGeometry args={[0.006, 0.0026, 0.0026]} />
          </mesh>
        </group>
        <mesh material={MAT.steel}>
          <cylinderGeometry args={[0.0032, 0.0032, 0.004, 12]} />
        </mesh>
      </group>

      {indices.map((idx) =>
        idx.double ? (
          <group key={idx.key}>
            <mesh position={[idx.x - 0.0095, 0.004, idx.z]} rotation={[0, idx.rotY, 0]} material={MAT.handSteel} castShadow>
              <boxGeometry args={[0.007, 0.005, 0.026]} />
            </mesh>
            <mesh position={[idx.x + 0.0095, 0.004, idx.z]} rotation={[0, idx.rotY, 0]} material={MAT.handSteel} castShadow>
              <boxGeometry args={[0.007, 0.005, 0.026]} />
            </mesh>
          </group>
        ) : (
          <mesh key={idx.key} position={[idx.x, 0.004, idx.z]} rotation={[0, idx.rotY, 0]} material={MAT.handSteel} castShadow>
            <boxGeometry args={[0.007, 0.005, 0.026]} />
          </mesh>
        )
      )}
    </group>
  )
}
