import { Effect, BlendFunction } from 'postprocessing'
import { Uniform, Vector2 } from 'three'

/* Wow#2 — Loupe Mode: lupă circulară 1.8× la cursor (hold click / tasta L).
   Efect de post-procesare: mărește în spațiu ecran conținutul de sub cursor
   printr-un cerc cu inel amber — cost de un singur texture fetch. */

const frag = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uActive;
  uniform float uZoom;
  uniform float uAspect;

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 d = uv - uMouse;
    d.x *= uAspect;
    float r = length(d);
    float radius = 0.125;

    float m = smoothstep(radius, radius - 0.006, r) * uActive;

    vec2 zuv = uMouse + (uv - uMouse) / uZoom;
    vec4 zoomed = texture2D(inputBuffer, zuv);
    outputColor = mix(inputColor, zoomed, m);

    // inel amber discret la marginea lupei
    float ring = smoothstep(radius + 0.0025, radius - 0.002, r) -
                 smoothstep(radius - 0.007, radius - 0.014, r);
    outputColor.rgb += ring * vec3(1.0, 0.67, 0.18) * 0.85 * uActive;
  }
`

export class LoupeEffect extends Effect {
  constructor() {
    super('LoupeEffect', frag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ['uMouse', new Uniform(new Vector2(0.5, 0.5))],
        ['uActive', new Uniform(0)],
        ['uZoom', new Uniform(1.8)],
        ['uAspect', new Uniform(1.6)],
      ]),
    })
  }
}
