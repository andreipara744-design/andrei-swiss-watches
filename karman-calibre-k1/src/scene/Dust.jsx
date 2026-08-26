import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getState, useStore } from '../state/store.js'

/* Wow entry — particule fine de praf plutitor, iluminate de key light.
   Drift lent pe GPU (cădere + leagăn sinusoidal în vertex shader),
   sprite-uri soft aditive. Ascunse pe tier-1 și reduced-motion. */

function dustTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(223,233,255,1)')
  g.addColorStop(0.4, 'rgba(223,233,255,0.45)')
  g.addColorStop(1, 'rgba(223,233,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

const KEY_DIR = [-0.62, 0.64, 0.45] // direcția key light (identică cu LightingRig)

export default function Dust({ count = 130 }) {
  const quality = useStore((s) => s.quality)
  const reduced = useStore((s) => s.reducedMotion)

  const { geom, mat } = useMemo(() => {
    const n = count
    const pos = new Float32Array(n * 3)
    const seed = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3.4
      pos[i * 3 + 1] = Math.random() * 2.2 + 0.1
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2.6
      seed[i] = Math.random() * 100
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uTex: { value: dustTexture() },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        varying float vGlow;
        void main() {
          vec3 p = position;
          // cădere lentă + leagăn, totul pe GPU (fără cost CPU)
          p.y = mod(p.y - uTime * (0.018 + aSeed * 0.0006), 2.2) + 0.1;
          p.x += sin(uTime * 0.22 + aSeed) * 0.07;
          p.z += cos(uTime * 0.18 + aSeed * 1.7) * 0.05;
          // strălucire ∝ alinierea cu direcția key light (praf „iluminat")
          vec3 kd = normalize(vec3(${KEY_DIR[0]}, ${KEY_DIR[1]}, ${KEY_DIR[2]}));
          vGlow = 0.3 + 0.7 * max(0.0, dot(normalize(p + vec3(0.001)), kd));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          // praf FIN: 3-8px la distanța tipică, crește ușor cu apropierea
          gl_PointSize = (3.0 + fract(aSeed) * 5.0) * (2.5 / max(-mv.z, 0.5));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex;
        varying float vGlow;
        void main() {
          vec4 tex = texture2D(uTex, gl_PointCoord);
          gl_FragColor = vec4(vec3(0.82, 0.87, 1.0), tex.a * vGlow * 0.5);
        }
      `,
    })
    return { geom: g, mat: m }
  }, [count])

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime
    const st = getState()
    mat.visible = !st.reducedMotion && st.quality !== 'low' && st.entered
  })

  return <points frustumCulled={false} geometry={geom} material={mat} />
}
