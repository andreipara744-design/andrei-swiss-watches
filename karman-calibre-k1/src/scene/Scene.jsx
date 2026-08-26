import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { ContactShadows } from '@react-three/drei'
import StudioEnvironment from './Environment.jsx'
import LightingRig from './LightingRig.jsx'
import Watch from './Watch.jsx'
import Wordmark from './parts/Wordmark.jsx'
import Floor from './Floor.jsx'
import CursorSystem from './CursorSystem.jsx'
import CameraController from './CameraController.jsx'
import AnchorTracker from './AnchorTracker.jsx'
import PostProcessing from './PostProcessing.jsx'
import AdaptiveQuality from './Governor.jsx'
import Dust from './Dust.jsx'
import { DPR_CAP, INITIAL_QUALITY, DEVICE, getState, resolveCompile, useStore } from '../state/store.js'

/* =====================================================================
   SCENE — rădăcina Canvas.
   >>> DECIZIE RENDERER (anunțată explicit, nu tacită):
   Spec cerea WebGPURenderer cu fallback WebGL2. În stack-ul R3F actual,
   @react-three/postprocessing (bloom/DOF/grain/vignetă — obligatorii în
   spec) NU funcționează peste WebGPURenderer, iar mai multe helper-e drei
   au muchii ascuțite pe backend-ul node-material. Pentru un build robust,
   rendererul principal este WEBGL2; punctul de swap WebGPU e marcat mai jos.
   ===================================================================== */

export default function Scene() {
  const reduced = useStore((s) => s.reducedMotion)

  return (
    <Canvas
      shadows
      dpr={[1, Math.min(DPR_CAP[INITIAL_QUALITY], 1.75)]}
      gl={{
        antialias: false, // AA prin MSAA în EffectComposer
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      }}
      camera={{ fov: 32, near: 0.05, far: 60, position: [0.9, 0.6, 5.7] }}
      frameloop={reduced ? 'demand' : 'always'}
      onCreated={({ gl, scene, camera, invalidate }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.shadowMap.type = THREE.PCFSoftShadowMap

        // --- PUNCT DE SWAP WEBGPU ---
        // Pentru WebGPU: new THREE.WebGPURenderer({ canvas: gl.domElement })
        // + await renderer.init() + post-chain rescrisă în TSL node materials.

        // progres REAL de preloader: compilarea shaderelor (r152+)
        try {
          if (gl.compileAsync) {
            gl.compileAsync(scene, camera)
              .catch(() => {})
              .finally(() => resolveCompile())
          } else {
            resolveCompile()
          }
        } catch {
          resolveCompile()
        }

        if (reduced || getState().reducedMotion) invalidate()
      }}
    >
      <color attach="background" args={['#0A0A0C']} />
      <fogExp2 attach="fog" args={['#0D1117', 0.03]} />

      <Suspense fallback={null}>
        <StudioEnvironment />
        <LightingRig />
        <Watch />
        <Wordmark />

        {/* contact shadow — grounding (spec: nimic fără umbră) */}
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.55}
          scale={3.2}
          blur={2.4}
          far={0.9}
          resolution={DEVICE.mobile ? 128 : 256}
          color="#000000"
        />

        <Floor />
        <CursorSystem />
        <AnchorTracker />
        <CameraController />
        <PostProcessing />
        <AdaptiveQuality />
        <Dust />
      </Suspense>
    </Canvas>
  )
}

