import { useMemo, useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, getState, DEVICE } from '../state/store.js'
import { damp, clamp01 } from '../lib/utils.js'

/* =====================================================================
   CURSOR SYSTEM
   - tracking pointer normalizat + netezire λ=4/s (consumat de tilt rig,
     orbita key light și parallax-ul de cameră);
   - filament trail amber: ribbon GPU = Points ring-buffer (64),
     aditiv, opacitate ∝ viteză cursor, decay <400ms;
   - dezactivat integral pe touch și reduced-motion.
   ===================================================================== */

const COUNT = 64

export default function CursorSystem() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)

  /* ---------------- pointer tracking ---------------- */
  useEffect(() => {
    if (DEVICE.coarse) return
    let lx = 0, ly = 0, lt = performance.now()
    const move = (e) => {
      const now = performance.now()
      const dt = Math.max(8, now - lt)
      const dx = e.clientX - lx
      const dy = e.clientY - ly
      pointer.speed = Math.hypot(dx, dy) / dt          // px/ms
      pointer.nx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1)
      lx = e.clientX; ly = e.clientY; lt = now
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  /* ---------------- trail ribbon (Points ring buffer) ---------------- */
  const { geom, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const positions = new Float32Array(COUNT * 3)
    const alphas = new Float32Array(COUNT)
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#ffab2e') },
        uScale: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = 90.0 / max(-mv.z, 0.001);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float disc = smoothstep(0.5, 0.06, d);
          gl_FragColor = vec4(uColor, disc * vAlpha);
        }`,
    })
    return { geom: g, mat: m }
  }, [])

  const buf = useRef({ head: 0, last: new THREE.Vector3(), init: false })
  const rayV = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const st = getState()
    const active = st.entered && !st.reducedMotion && !DEVICE.coarse
    mat.visible = active
    if (!active) return

    // netezire pointer (consumată de tilt/orbit/parallax)
    pointer.sx = damp(pointer.sx, pointer.nx, 4, dt)
    pointer.sy = damp(pointer.sy, pointer.ny, 4, dt)
    pointer.speed *= Math.exp(-dt * 6)

    // proiectează cursorul pe planul z=1.9 (în fața ceasului, în spatele lui față de camera default)
    rayV.set(pointer.nx, pointer.ny, 0.5).unproject(camera)
    rayV.sub(camera.position).normalize()
    let tDist = 3
    if (Math.abs(rayV.z) > 1e-4) tDist = (1.9 - camera.position.z) / rayV.z
    if (!isFinite(tDist) || tDist <= 0.5 || tDist > 40) tDist = 3
    const p = rayV.multiplyScalar(tDist).add(camera.position)

    const b = buf.current
    const posAttr = geom.attributes.position
    const aAttr = geom.attributes.aAlpha

    // decay global
    for (let i = 0; i < COUNT; i++) {
      aAttr.array[i] *= Math.exp(-dt * 7)   // ~<400ms tail
    }

    // push la mișcare semnificativă
    if (!b.init || b.last.distanceTo(p) > 0.008) {
      b.init = true
      b.last.copy(p)
      const i = b.head % COUNT
      posAttr.array[i * 3] = p.x
      posAttr.array[i * 3 + 1] = p.y
      posAttr.array[i * 3 + 2] = p.z
      aAttr.array[i] = clamp01(0.12 + pointer.speed * 0.5) * 0.85
      b.head++
    }

    posAttr.needsUpdate = true
    aAttr.needsUpdate = true
    mat.uniforms.uScale.value = size.height / 900
  })

  return <points frustumCulled={false} geometry={geom} material={mat} />
}
