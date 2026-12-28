import { BufferGeometry, Float32BufferAttribute } from "three"

export function vane() {
  const positions: number[] = []
  const triangles: number[] = []
  for (let j = 0; j <= 18; j++) {
    const t = j / 18
    const r = .38+.326*t
    const sweep = .19*t + .1*Math.sin(t*Math.PI)
    const z = .116-.065*t+.018*Math.sin(Math.PI*t)
    const width = .016+.009*t
    for (const [x, h] of [[-width,0],[width,0],[width,z-.008],[width-.007,z],[-width,z+.025],[-width-.004,z+.019]]) {
      positions.push(x + r*Math.sin(sweep), r*Math.cos(sweep), h)
    }
    if (j > 0) {
      for (let i = 0; i < 6; i++) {
        const a = j*6+i, b = j*6+(i+1)%6
        triangles.push(a-6,a,b,a-6,b,b-6)
      }
    }
  }
  const blade = new BufferGeometry()
  blade.setAttribute("position", new Float32BufferAttribute(positions, 3))
  blade.setIndex(triangles)
  blade.computeVertexNormals()
  return blade
}
