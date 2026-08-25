import * as THREE from 'three'
import { brushedTexture, grainTexture, perlageTexture, dialTexture } from '../../lib/textures.js'

/* =====================================================================
   Set PBR partajat (spec §MATERIALE). Uniforme sweep partajate -> un singur
   update pe frame din CameraController, efect pe toate materialele marcate.
   ===================================================================== */

export const sweepU = {
  uSweepPos: { value: -999 },   // frontul în world X; -999 = inactiv
  uSweepMix: { value: 0 },      // amplitudine (settle la final de Act III)
  uSweepGloss: { value: 0.06 },
  uSweepFeather: { value: 0.14 },
}

function makeSweepable(mat, key) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sweepU)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarmanW;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvKarmanW = (modelMatrix * vec4(transformed, 1.0)).xyz;'
      )
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vKarmanW;\nuniform float uSweepPos;\nuniform float uSweepMix;\nuniform float uSweepGloss;\nuniform float uSweepFeather;'
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
  // sweep matte->gloss (Act III) — material.roughness exista DOAR dupa
  // lights_physical_fragment (PhysicalMaterial e declarat acolo)
  float karmanMask = (1.0 - smoothstep(0.0, uSweepFeather, vKarmanW.x - uSweepPos)) * uSweepMix;
  material.roughness = mix(material.roughness, uSweepGloss, clamp(karmanMask, 0.0, 1.0));`
      )
  }
  mat.customProgramCacheKey = () => 'karman-sweep-' + key
}

function makeStriped(mat) {
  /* Wow#3 — Geneva Stripes procedurale: benzi anizotrope pe suprafața
     podurilor, vizibile la zoom-ul macro din Act MACRO. */
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarmanL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKarmanL = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vKarmanL;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
  float karmanStripes = sin(vKarmanL.z * 260.0);
  diffuseColor.rgb *= 0.93 + 0.07 * karmanStripes;`
      )
  }
  mat.customProgramCacheKey = () => 'karman-stripes'
}

function build() {
  const caseTi = new THREE.MeshPhysicalMaterial({
    name: 'Grade5Titanium',
    color: 0x6f7278,
    metalness: 1.0,
    roughness: 0.32,
    roughnessMap: brushedTexture(),
    clearcoat: 0.12,          // micro-sheen peste periere (detaliu de finisaj)
    clearcoatRoughness: 0.4,
    envMapIntensity: 1.1,
  })
  // anisotropie — highlights alungite de periere (spec: anisotropic brushed)
  if ('anisotropy' in caseTi) {
    caseTi.anisotropy = 0.85
    caseTi.anisotropyRotation = Math.PI / 2
  }
  makeSweepable(caseTi, 'case')

  const bezelCeramic = new THREE.MeshPhysicalMaterial({
    name: 'SandblastedCeramic',
    color: 0x16171b,
    metalness: 0.0,
    roughness: 0.68,
    roughnessMap: grainTexture(),
  })
  makeSweepable(bezelCeramic, 'bezel')

  const dial = new THREE.MeshPhysicalMaterial({
    name: 'LacquerDial',
    map: dialTexture(),
    metalness: 0.0,
    roughness: 0.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.25,
  })

  const plate = new THREE.MeshPhysicalMaterial({
    name: 'MainplatePerlage',
    // perlage procedural la rezoluție maximă (1024², anisotropy 16) —
    // echivalentul complet al gravurii reale la zoom apropiat
    color: 0xb7bcc4,
    metalness: 1.0,
    roughness: 0.5,
    roughnessMap: perlageTexture(),
    bumpMap: perlageTexture(),
    bumpScale: 0.0012,
  })

  const brass = new THREE.MeshStandardMaterial({ name: 'WheelBrass', color: 0xc9a86a, metalness: 1, roughness: 0.34 })
  const steel = new THREE.MeshStandardMaterial({ name: 'PolishedSteel', color: 0xd8dbdf, metalness: 1, roughness: 0.16 })
  const bridge = new THREE.MeshStandardMaterial({
    name: 'RhodiumBridge',
    color: 0x9aa0a8,
    metalness: 1,
    roughness: 0.48,
    roughnessMap: grainTexture(),
  })
  makeStriped(bridge)
  const ruby = new THREE.MeshPhysicalMaterial({ name: 'Jewel', color: 0x40101a, metalness: 0, roughness: 0.14, clearcoat: 0.6 })
  const handSteel = new THREE.MeshStandardMaterial({ name: 'HandSteel', color: 0xe9ebef, metalness: 1, roughness: 0.12 })

  // SINGURA sursă emisivă a scenei — puntea de balans amber (#FFAB2E)
  const amberEmissive = new THREE.MeshStandardMaterial({
    name: 'AmberBridge',
    color: 0x1d1204,
    emissive: 0xffab2e,
    emissiveIntensity: 0.8,
    metalness: 0.2,
    roughness: 0.5,
  })

  const crystal = new THREE.MeshPhysicalMaterial({
    name: 'FrostedSapphire',
    color: 0xffffff,
    metalness: 0,
    roughness: 0.18,           // animat pe scroll: 0.18 -> 0.04 (Act III)
    transmission: 1.0,
    thickness: 0.02,
    ior: 1.77,                 // safir
    specularIntensity: 1.0,
    envMapIntensity: 1.3,
    side: THREE.DoubleSide,
  })
  if ('dispersion' in crystal) crystal.dispersion = 0.15   // three >= r169

  const backGlass = new THREE.MeshPhysicalMaterial({
    name: 'CasebackGlass',
    color: 0xffffff,
    metalness: 0,
    roughness: 0.06,
    transmission: 1.0,
    thickness: 0.01,
    ior: 1.77,
    transparent: true,
    opacity: 0.98,
  })

  const apertureDark = new THREE.MeshBasicMaterial({ name: 'Aperture', color: 0x050506 })

  // wordmark 3D — titan periat mai deschis ca să citească litere, nu monolit
  const wordmark = new THREE.MeshStandardMaterial({
    name: 'WordmarkTi',
    color: 0x4d525b,
    metalness: 1.0,
    roughness: 0.34,
    roughnessMap: brushedTexture(),
    envMapIntensity: 1.45,
  })

  return { caseTi, bezelCeramic, dial, plate, brass, steel, bridge, ruby, handSteel, amberEmissive, crystal, backGlass, apertureDark, wordmark }
}

export const MAT = build()
