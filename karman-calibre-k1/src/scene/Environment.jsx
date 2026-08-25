import { Environment, Lightformer } from '@react-three/drei'

/* =====================================================================
   Mediu de studio procedural — PMREM la frames={1}, calitate echivalentă
   unui HDRI "Blackbox Studio": key cool mare stânga-sus, strip warm
   dreapta-spate, soft-top neutru, două bounce-uri verticale pentru
   micro-reflexii pe flancurile carcasei.
   Pentru HDRI real: înlocuiește conținutul <Environment> cu
     <Environment files="/hdri/blackbox_studio_1k.hdr" frames={1} />
   Restul pipeline-ului (IBL, intensity, reflexii) nu se schimbă deloc.
   ===================================================================== */
export default function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      <color attach="background" args={['#060608']} />
      {/* key cool 6000K */}
      <Lightformer form="rect" intensity={3.2} color="#dfe9ff" position={[-4, 4, 2]} scale={[6, 3, 1]} target={[0, 0, 0]} />
      {/* rim/kicker warm 3000K */}
      <Lightformer form="rect" intensity={1.6} color="#ffb46b" position={[4, 1.5, -2.5]} scale={[1.6, 4, 1]} target={[0, 0, 0]} />
      {/* soft-top neutru */}
      <Lightformer form="rect" intensity={0.55} color="#aebbd6" position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 8, 1]} />
      {/* bounce vertical față — micro-reflexii pe flanc + cornișă bezel */}
      <Lightformer form="rect" intensity={0.5} color="#8fa3c7" position={[0, 0.5, 5]} scale={[3, 5, 1]} target={[0, 0, 0]} />
      {/* bounce lateral spate-stânga — separare silueta wordmark */}
      <Lightformer form="rect" intensity={0.35} color="#5d6b85" position={[-5, 2, -3]} scale={[2, 6, 1]} target={[0, 0, 0]} />
    </Environment>
  )
}
