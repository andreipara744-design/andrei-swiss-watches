import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { rig, channels, pointer, intro, refs, getState } from '../state/store.js'
import { damp } from '../lib/utils.js'
import { MAT, sweepU } from './parts/materials.js'
import { setSpatial } from '../lib/tick.js'

/* =====================================================================
   CAMERA CONTROLLER
   - aplică rig-ul scris de master timeline (poziție/target/fov), damped;
   - idle breathing ±0.05 z @0.15Hz — cadrul nu moare niciodată static;
   - offset intro (dolly de reveal după preloader);
   - aplică canalele globale: exposure ACES, fog density, env intensity,
     intensități key/rim, emissive amber, roughness cristal, uniforme sweep.
   ===================================================================== */

const pos = new THREE.Vector3(0.9, 0.6, 5.7)
const tgt = new THREE.Vector3(0, 0.95, 0)
const tmpP = new THREE.Vector3()
const tmpT = new THREE.Vector3()

export default function CameraController() {
  const camera = useThree((s) => s.camera)
  const scene = useThree((s) => s.scene)
  const gl = useThree((s) => s.gl)
  const started = useRef(false)

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const reduced = getState().reducedMotion
    const entered = getState().entered

    // prima aplicare: snap la rig ca să nu vedem interpolare din origini
    if (!started.current) {
      started.current = true
      pos.set(rig.px, rig.py, rig.pz + (reduced ? 0 : intro.z))
      tgt.set(rig.tx, rig.ty, rig.tz)
      camera.position.copy(pos)
      camera.lookAt(tgt)
      camera.fov = rig.fov
      camera.updateProjectionMatrix()
    }

    const k = 1 - Math.exp(-6 * dt)
    const breath = reduced || !entered ? 0 : Math.sin(state.clock.elapsedTime * Math.PI * 2 * 0.15) * 0.05
    const introZ = reduced ? 0 : intro.z

    tmpP.set(rig.px + pointer.sx * 0.06, rig.py + pointer.sy * 0.04, rig.pz + breath + introZ)
    tmpT.set(rig.tx, rig.ty, rig.tz)
    pos.lerp(tmpP, k)
    tgt.lerp(tmpT, k)
    camera.position.copy(pos)
    camera.lookAt(tgt)

    if (Math.abs(camera.fov - rig.fov) > 0.01) {
      camera.fov += (rig.fov - camera.fov) * k
      camera.updateProjectionMatrix()
    }

    /* ---------- aplicarea canalelor (o singură locație) ---------- */
    gl.toneMappingExposure = channels.exposure
    if (scene.fog) scene.fog.density = channels.fog
    if ('environmentIntensity' in scene) scene.environmentIntensity = channels.fill

    // luminile sunt mutate direct aici (refs din LightingRig)
    if (refs.keyLight) refs.keyLight.intensity = channels.key * 300
    if (refs.rimLight) refs.rimLight.intensity = channels.rim * 220

    // materiale dinamice
    MAT_APPLY(channels)

    // Wow#6 — feed audio spațial: distanța + poziția tourbillon-ului
    const tb = refs.anchors && refs.anchors.tourbillon
    if (tb) {
      tb.getWorldPosition(_TB)
      const dist = camera.position.distanceTo(_TB)
      _TB.project(camera)
      setSpatial(dist, Math.min(1, Math.max(-1, _TB.x)))
    }
  })

  return null
}

const _TB = new THREE.Vector3()

function MAT_APPLY(ch) {
  if (MAT.crystal) MAT.crystal.roughness = ch.crystalRough
  sweepU.uSweepPos.value = ch.sweep
  sweepU.uSweepMix.value = ch.sweepMix
  // emissive amber = nivel scroll × puls la schimbarea execuției (configurator)
  if (MAT.amberEmissive) MAT.amberEmissive.emissiveIntensity = ch.emissive * 2.4 * (1 + ch.pulse * 1.6)
}
