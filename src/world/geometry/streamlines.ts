import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three"
import { clamp, smooth } from "@/runtime/rail"
import { station } from "./loft"

export function streamlines() {
  const path: number[] = [], ring: number[] = [], indices: number[] = [], metadata: number[] = []
  const tangent = new Vector3(), normal = new Vector3(), side = new Vector3()
  const points = Array.from({ length: 129 }, () => new Vector3())
  for (let seed = 0; seed < 28; seed++) {
    const pair = seed >> 1
    const sign = seed % 2 === 0 ? 1 : -1
    const crimson = pair === 4 || pair === 10
    const y = (pair - 6.5) / 6.5
    const z = (.08 + .36 * (.5 + .5 * Math.cos(pair * 1.7))) * sign
    const r = Math.hypot(y * .78, z)
    const U = Math.max(.1, 120 * (1 - r * r))
    for (let k = 0; k <= 128; k++) {
      const x = 10 * k / 128 - 5
      const u = clamp(.5 + x / 4.6)
      const { height, width, spine } = station(u)
      const contour = Math.exp(-((x / 2.35) ** 2))
      const high = y > 0
      const lift = high ? Math.max(height + spine + .09, .79 * contour) : Math.max(height + .14 - .25 * spine, .59 * contour)
      const flowY = y * .92 + (high ? 1 : -1) * (lift * (1 - .55 * Math.abs(y)))
      const flowZ = z * 1.55 + sign * (.12 + .16 * width) * contour
      points[k].set(x, flowY, flowZ)
    }
    normal.set(0, 1, 0)
    let travel = 0
    for (let k = 0; k <= 128; k++) {
      const point = points[k]
      if (k) travel += point.distanceTo(points[k - 1]) / U
      tangent.subVectors(points[Math.min(k + 1, 128)], points[Math.max(k - 1, 0)]).normalize()
      side.crossVectors(tangent, normal).normalize()
      normal.crossVectors(side, tangent).normalize()
      for (let l = 0; l < 6; l++) {
        const phi = l * Math.PI / 3
        const n = path.length / 3
        path.push(point.x, point.y, point.z)
        for (const axis of ["x", "y", "z"] as const) ring.push(normal[axis] * Math.cos(phi) + side[axis] * Math.sin(phi))
        metadata.push(travel, sign, crimson ? 1 : 0, smooth(1, 4, point.x))
        if (k) {
          const next = l === 5 ? n - 5 : n + 1
          indices.push(n - 6, n, next, n - 6, next, next - 6)
        }
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute("position", new Float32BufferAttribute(path, 3))
  geometry.setAttribute("normal", new Float32BufferAttribute(ring, 3))
  geometry.setAttribute("flow", new Float32BufferAttribute(metadata, 4))
  return geometry
}
