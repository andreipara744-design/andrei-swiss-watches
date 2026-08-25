import * as THREE from 'three'

/* Util comun: placă plată extrudată din poligon (poduri de calibru). */
export function bridgeGeometry(points, depth) {
  const s = new THREE.Shape()
  s.moveTo(points[0][0], points[0][1])
  points.slice(1).forEach(([x, y]) => s.lineTo(x, y))
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false })
  g.rotateX(-Math.PI / 2) // +Z (extrudare) -> +Y (grosime pe axa calibrului)
  return g
}
