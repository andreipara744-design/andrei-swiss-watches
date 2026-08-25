export const clamp01 = (v) => Math.min(1, Math.max(0, v))
export const lerp = (a, b, t) => a + (b - a) * t

// Exponential damping independent de frame-rate
export const damp = (cur, target, lambda, dt) => lerp(cur, target, 1 - Math.exp(-lambda * dt))

// Fereastra 0..1 intre a si b
export const window01 = (p, a, b) => clamp01((p - a) / (b - a))

export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

// Explode stagger: fiecare layer are fereastra proprie [start, start+dur] in explode 0..1
export const staggerEase = (p, start, dur) => easeInOutCubic(clamp01((p - start) / dur))

export const deg = (d) => (d * Math.PI) / 180
