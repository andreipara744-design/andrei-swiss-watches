import { useMemo, useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { refs, channels, pointer, getState, useStore, DEVICE, intro } from '../state/store.js'

/* LIGHTING RIG — three-point cinematic curat.
   Conurile volumetrice au fost ELIMINATE complet: acopereau ceasul si
   spalau apertura tourbillon-ului de pe cadran (feedback utilizator).
   Ramane: KEY 6000K cu orbita pe cursor + shadow pe tier,
   RIM 3000K amber cu boost ∝ viteza scrollului, FILL din environment. */

const TARGET = new THREE.Vector3(0, 1.05, 0)
const KEY_BASE_AZ = -0.66
const KEY_EL = 0.7
const KEY_R = 5.4

export default function LightingRig() {
  const keyRef = useRef()
  const rimRef = useRef()
  const keyTarget = useMemo(() => new THREE.Object3D(), [])
  const rimTarget = useMemo(() => new THREE.Object3D(), [])
  const scene = useThree((s) => s.scene)
  const quality = useStore((s) => s.quality)
  const reduced = useStore((s) => s.reducedMotion)

  useEffect(() => {
    keyTarget.position.copy(TARGET)
    rimTarget.position.copy(TARGET)
  }, [keyTarget, rimTarget])

  /* umbra key: mapSize + on/off pe tier */
  useEffect(() => {
    const el = keyRef.current
    if (!el) return
    if (quality === 'low' || reduced) {
      el.castShadow = false
      return
    }
    const size = quality === 'high' ? 1024 : 512
    if (el.shadow.map) {
      el.shadow.map.dispose()
      el.shadow.map = null
    }
    el.shadow.mapSize.set(size, size)
    el.castShadow = true
  }, [quality, reduced])

  useFrame(() => {
    if (!keyRef.current || !rimRef.current) return
    // orbita cheii ±12 grade cu cursorul X
    const az = KEY_BASE_AZ + pointer.sx * 0.2094
    keyRef.current.position.set(
      TARGET.x + Math.sin(az) * Math.cos(KEY_EL) * KEY_R,
      TARGET.y + Math.sin(KEY_EL) * KEY_R,
      TARGET.z + Math.cos(az) * Math.cos(KEY_EL) * KEY_R
    )
    const lightScale = getState().reducedMotion ? 1 : intro.light
    keyRef.current.intensity = channels.key * 300 * lightScale
    rimRef.current.intensity = channels.rim * 220
    if ('environmentIntensity' in scene) scene.environmentIntensity = channels.fill * lightScale
  })

  return (
    <group>
      <primitive object={keyTarget} />
      <primitive object={rimTarget} />

      <spotLight
        ref={(el) => {
          keyRef.current = el
          refs.keyLight = el
        }}
        color="#dfe9ff"
        intensity={300}
        angle={0.48}
        penumbra={1}
        decay={2}
        distance={0}
        castShadow={!DEVICE.mobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.00018}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={14}
        target={keyTarget}
      />

      <spotLight
        ref={(el) => {
          rimRef.current = el
          refs.rimLight = el
        }}
        color="#ffb46b"
        intensity={180}
        angle={0.55}
        penumbra={0.85}
        decay={2}
        distance={0}
        position={[2.9, 2.4, -2.6]}
        target={rimTarget}
      />

      <hemisphereLight args={['#232833', '#0a0a0c', 0.35]} />
    </group>
  )
}



