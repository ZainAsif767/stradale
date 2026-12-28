import { BufferGeometry, Float32BufferAttribute } from "three"

export function station(u: number) {
  const profile = Math.max(0, Math.sin(Math.PI * u))
  return {
    x: 4.6 * (u - .5),
    width: .98 * profile ** .62,
    height: .50 * profile ** .85,
    spine: .22 * Math.exp(-.5 * ((u - .58) / .16) ** 2)
  }
}

export function loft(start: number, end: number) {
  const positions: number[] = [], uv: number[] = [], indices: number[] = []
  const stride = end - start + 1
  for (let i = 0; i <= 64; i++) {
    const u = i / 64
    const { x, width, height, spine } = station(u)
    for (let k = start; k <= end; k++) {
      const a = k / 48
      const theta = a * 2 * Math.PI
      const y = -Math.cos(theta), z = Math.sin(theta)
      const side = Math.abs(a - .5) * 2
      const recess = Math.exp(-(((side - .66) / .085) ** 2))
      const ridge = Math.exp(-(((side - .54) / .055) ** 2))
      const shoulder = Math.exp(-(((side - .34) / .125) ** 2))
      const sweep = Math.sin(Math.PI * u)
      const waist = 1 - .16 * recess + .07 * ridge
      positions.push(x, height * (y + .22 * shoulder - .15 * recess) + spine * (.42 + .58 * y) + .21 * (u - .5) - .08 * sweep,
        width * z * waist * (1 - .11 * Math.sin(2 * Math.PI * u)))
      uv.push(u, a)
      if (i && k > start) {
        const n = i * stride + k - start
        indices.push(n - stride - 1, n - 1, n, n - stride - 1, n, n - stride)
      }
    }
  }
  if (stride === 17) {
    for (const tip of [0, 64 * stride]) {
      for (let j = 0; j < 8; j++) {
        const lower = tip + j, upper = tip + 16 - j
        if (j > 0) indices.push(lower, lower + 1, upper)
        if (j < 7) indices.push(upper, lower + 1, upper - 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3))
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const normals = geometry.getAttribute("normal")
  for (let k = 0; k < stride; k++) {
    normals.setXYZ(k, -1, 0, 0)
    normals.setXYZ(64 * stride + k, 1, 0, 0)
  }
  return geometry
}
