import { useMemo, useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  EffectComposer,
  DepthOfField,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
  SMAA,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { LoupeEffect } from './LoupeEffect.js'
import { channels, useStore, getState, DEVICE, pointer, intro } from '../state/store.js'

/* =====================================================================
   POST CHAIN (ordine fixă): SMAA -> DOF -> Bloom -> CA -> Grain -> Vignetă.
   AA: SMAA pe toate tier-urile — MSAA pe composer a fost ELIMINAT (bug
   glBlitFramebuffer cu DepthOfField pe Windows/ANGLE, vezi MULTISAMPLING).
   DOF doar pe tier-3, în ferestrele MACRO/CRYSTAL. HalfFloat pentru HDR.
   ===================================================================== */

const WATCH_POS = new THREE.Vector3(0, 1.05, 0)
// FIX „freeze after scene 2": MSAA pe EffectComposer + DepthOfField (depth
// texture) declansa pe Windows/ANGLE zeci de erori glBlitFramebuffer per
// frame -> pipeline stall -> freeze. MSAA 0 + SMAA peste tot = zero blit-uri.
const MULTISAMPLING = 0

function DofDriver({ dofRef, caRef }) {
  useFrame(() => {
    // Wow#2 — glitch: abatere cromatică animată la frontierele de act
    const ca = caRef.current
    if (ca && ca.offset) {
      const g = channels.glitch * (getState().reducedMotion ? 0 : 1)
      const nx = 0.00045 + g * 0.0035
      const ny = 0.00055 - g * 0.0028
      if (typeof ca.offset.set === 'function') ca.offset.set(nx, ny)
      else {
        ca.offset.x = nx
        ca.offset.y = ny
      }
    }

    const d = dofRef.current
    if (!d) return
    try {
      d.target = WATCH_POS
    } catch {
      /* versiuni fără setter */
    }
    // Wow entry — DOF cinematic la intrare: pornim defocalizat (bokeh mare,
    // focus foarte aproape) si rack-uim spre cadran pe masura ce dolly-out
    // se termina. Poarta: doar in intro (p<0.03) si fereastra Crystal.
    const inCrystal = channels.p >= 0.5 && channels.p <= 0.67
    const inIntro = channels.p <= 0.03 && intro.dof > 0.2 && !getState().reducedMotion
    const gate = inCrystal || inIntro ? 1 : 0
    d.bokehScale = gate * Math.max(channels.dofBokeh, intro.dof)
    const focusTarget = inIntro ? Math.min(channels.dofFocus, intro.focus) : channels.dofFocus
    const coc = d.circleOfConfusionMaterial
    if (coc && coc.uniforms && coc.uniforms.focusDistance) {
      coc.uniforms.focusDistance.value = focusTarget
    }
  })
  return null
}

/* Wow#2 — Loupe: hold click / tasta L -> lupă circulară 1.8× la cursor.
   Wow#5 — Afterimage: trails de mișcare doar în finala cronofotografie. */
function WowDriver({ loupeRef }) {
  const size = useThree((s) => s.size)
  const held = useRef(false)

  useEffect(() => {
    if (DEVICE.coarse) return
    const down = (e) => { if (e.button === 0 || e.button === undefined) held.current = true }
    const up = () => { held.current = false }
    const kd = (e) => { if (e.key === 'l' || e.key === 'L') held.current = true }
    const ku = (e) => { if (e.key === 'l' || e.key === 'L') held.current = false }
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
    }
  }, [])

  useFrame((_, dt) => {
    const st = getState()
    const loupe = loupeRef.current
    if (loupe) {
      const on = st.entered && !st.reducedMotion && !DEVICE.coarse && held.current ? 1 : 0
      const u = loupe.uniforms
      const cur = u.get('uActive').value
      u.get('uActive').value += (on - cur) * Math.min(1, dt * 9)
      u.get('uMouse').value.set((pointer.nx + 1) / 2, (pointer.ny + 1) / 2)
      u.get('uAspect').value = size.width / size.height
    }
  })
  return null
}

export default function PostProcessing() {
  const quality = useStore((s) => s.quality)
  const dofRef = useRef()
  const caRef = useRef()
  const loupe = useMemo(() => new LoupeEffect(), [])
  

  return (
    <>
      {/* HalfFloatType: buffer HDR necesar pentru bloom (threshold 1.0).
          Cele ~17 avertismente glBlitFramebuffer per sesiune vin din
          DepthOfField pe ANGLE/Windows — benign (fara stall, confirmat
          prin jank probe), spre deosebire de flood-ul MSAA care ingheta. */}
      <EffectComposer multisampling={MULTISAMPLING} frameBufferType={THREE.HalfFloatType}>
        {quality === 'high' && (
          <DepthOfField ref={dofRef} focusDistance={0.05} focalLength={0.06} bokehScale={2} />
        )}
        <SMAA />
        
        <Bloom
          mipmapBlur
          intensity={0.38}
          luminanceThreshold={1.0}
          luminanceSmoothing={0.25}
          radius={0.8}
        />
        <primitive object={loupe} dispose={null} />
        <ChromaticAberration ref={caRef} offset={[0.00045, 0.00055]} />
        {/* film grain procedural ~3% — finisaj cinematic, nu zgomot vizibil */}
        <Noise premultiply blendFunction={BlendFunction.ADD} opacity={0.035} />
        <Vignette eskil={false} offset={0.22} darkness={0.62} />
      </EffectComposer>
      <DofDriver dofRef={dofRef} caRef={caRef} />
      <WowDriver loupeRef={loupe} />
    </>
  )
}

