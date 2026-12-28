export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v))

export function smooth(low: number, high: number, x: number) {
  const q = clamp((x - low) / (high - low))
  return q * q * (3 - 2 * q)
}

export function createRail() {
  return {
    p: 0, i: 0, j: 1, b: 0, t: 0, nearest: 0, settled: 0,
    weights: new Float64Array(6), ink: new Float64Array(6)
  }
}

export type Rail = ReturnType<typeof createRail>

export function sampleRail(rail: Rail, progress: number) {
  rail.p = clamp(progress)
  const x = rail.p * 5
  rail.i = Math.min(4, Math.floor(x))
  rail.j = rail.i + 1
  const t = rail.t = x - rail.i
  const b = rail.b = smooth(.18, .82, t)
  rail.weights.fill(0)
  rail.weights[rail.i] = 1 - b
  rail.weights[rail.j] = b
  rail.ink.fill(0)
  rail.ink[rail.i] = 1 - smooth(.18, .46, t)
  rail.ink[rail.j] = smooth(.54, .82, t)
  rail.nearest = Math.round(x)
  rail.settled = t <= .18 ? rail.i : t >= .82 ? rail.j : -1
  return rail
}
