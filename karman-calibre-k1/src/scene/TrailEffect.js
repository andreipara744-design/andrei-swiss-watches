import { Effect, BlendFunction } from 'postprocessing'
import { Uniform } from 'three'

/* Wow#5 — TrailEffect: radial blur deterministic (6 sample-uri spre centrul
   ecranului), animat doar în finala cronofotografie. Fără feedback buffer —
   cost fix, zero smear în afara ferestrei de act. */

const frag = /* glsl */ `
  uniform float uStrength;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    if (uStrength < 0.004) {
      outputColor = inputColor;
      return;
    }
    vec2 dir = uv - vec2(0.5);
    vec4 sum = inputColor;
    for (int i = 1; i <= 6; i++) {
      float t = float(i) / 6.0;
      sum += texture2D(inputBuffer, uv - dir * t * uStrength * 0.14);
    }
    outputColor = sum / 7.0;
  }
`

export class TrailEffect extends Effect {
  constructor() {
    super('TrailEffect', frag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['uStrength', new Uniform(0)]]),
    })
  }
}
