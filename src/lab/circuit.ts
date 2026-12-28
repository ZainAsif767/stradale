import { modes, type Mode } from "./modes"
import { bins, spacing } from "./trace"

export const g = 9.81
export const mass = 1540

const turns = [
  [325, 32, 64], [510, -64, 90], [790, 51, 95], [1110, -23, 58],
  [1325, 72, 105], [1650, -42, 92], [1810, 55, 75], [2130, 29, 76],
  [2375, -74, 105], [2630, 26, 63], [2760, -45, 80], [3090, -65, 125],
  [3325, 32, 73], [3525, -58, 94], [3790, 22, 59]
]

export const curvature = Float32Array.from({ length: bins + 1 }, (_, i) => {
  const distance = i * spacing
  let bend = 0
  for (const [apex, radius, width] of turns) {
    const t = (distance - apex) / width
    if (Math.abs(t) < 1) bend += (.5 + .5 * Math.cos(Math.PI * t)) / radius
  }
  return bend
})

export function sample(values: Float32Array, distance: number) {
  const index = distance / spacing
  const i = Math.floor(index)
  return values[i] + (values[i + 1] - values[i]) * (index - i)
}

export function referenceLap(mode: Mode, speed: number, trim: number, flap: number) {
  const { grip, acceleration } = modes[mode]
  const angle = flap * Math.PI / 180
  const cl = trim / 100 * (1.1 + 1.6 * Math.sin(angle))
  const cd = .29 + .08 * cl * cl
  const pressure = .5 * 1.225 * 1.95
  const top = speed / 3.6
  const speeds = new Float32Array(bins + 1)
  for (let i = 0; i < bins; i++) {
    const bend = Math.abs(curvature[i]) - grip * pressure * cl / mass
    speeds[i] = bend > 0 ? Math.min(top, Math.sqrt(grip * g / bend)) : top
  }
  const braking = Math.min(12, grip * g) * .89
  for (let i = bins * 2 - 1; i >= 0; i--) {
    const k = i % bins
    const next = speeds[(k + 1) % bins]
    speeds[k] = Math.min(speeds[k], Math.sqrt(next * next + 2 * braking * spacing))
  }
  for (let i = 0; i < bins * 2; i++) {
    const k = i % bins
    const v = speeds[(k + bins - 1) % bins]
    const thrust = acceleration - pressure * cd * v * v / mass
    const drive = Math.max(0, thrust * (1 - (v / Math.max(top, 1)) ** 3))
    speeds[k] = Math.min(speeds[k], Math.sqrt(v * v + 2 * drive * spacing))
  }
  speeds[bins] = speeds[0]
  return { speeds, speed, mode, trim, flap, angle, cl, cd, pressure }
}
