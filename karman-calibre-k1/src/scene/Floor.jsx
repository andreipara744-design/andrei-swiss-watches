import { useRef } from 'react'
import { MeshReflectorMaterial } from '@react-three/drei'
import { useStore } from '../state/store.js'

/* Podea studio — reflexie lungă, clară, elegantă (fix „Wow entry"):
   RT mai mic (mai rapid) dar blur redus + mixStrength crescut =>
   reflexie citibilă fără cost. Rezoluția e remontată pe tier. */
export default function Floor() {
  const quality = useStore((s) => s.quality)
  const res = { high: 512, mid: 256, low: 128 }[quality]

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[13, 64]} />
        <MeshReflectorMaterial
          key={quality}
          resolution={res}
          blur={[140, 50]}
          mixBlur={4.5}
          mixStrength={1.8}
          depthScale={0.85}
          minDepthThreshold={0.3}
          maxDepthThreshold={1.3}
          mirror={0.65}
          color="#0b0d10"
          metalness={0.55}
          roughness={0.85}
        />
      </mesh>
      {/* underlay spre orizont — fog + vignette îl topesc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[60, 32]} />
        <meshBasicMaterial color="#0A0A0C" />
      </mesh>
    </group>
  )
}
