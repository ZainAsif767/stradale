import { clamp } from "../runtime/rail"
import { modes, type Command, type Mode } from "./modes"
import { curvature, g, mass, referenceLap, sample } from "./circuit"
import { createTrace, createTrail, lap, record, recordForces, updatePeaks } from "./trace"

const step = 1 / 120
export const entryDistance = .62 * lap

export function createModel() {
  const { speed, trim, flap }: Record<Command, number> = modes.STRADA
  const lab = {
    mode: "STRADA" as Mode, speed, trim, flap, v: speed / 3.6,
    distance: 0, ax: 0, ay: 0, load: 0, drag: 0, limit: 0, heat: 0, angle: 0,
    ratio: 0, balance: 0, saturated: false, debt: 0, trace: createTrace(), trail: createTrail(),
    reference: referenceLap("STRADA", speed, trim, flap)
  }
  calculate(lab)
  while (lab.distance < entryDistance) integrate(lab)
  return lab
}

export type Model = ReturnType<typeof createModel>

export function setMode(lab: Model, mode: Mode) {
  const { speed, trim, flap } = modes[mode]
  Object.assign(lab, { speed, trim, flap, mode })
}

export function calculate(lab: Model) {
  const { v, trim, flap, distance, speed, mode, reference } = lab
  if (reference.mode !== mode || reference.speed !== speed || reference.trim !== trim || reference.flap !== flap) {
    lab.reference = referenceLap(mode, speed, trim, flap)
  }
  const { cl, cd, pressure, angle, speeds } = lab.reference
  lab.angle = angle
  const load = lab.load = pressure * v * v * cl
  const drag = lab.drag = pressure * v * v * cd
  const { grip, acceleration } = modes[mode]
  const limit = lab.limit = grip * (g + load / mass)
  const target = sample(speeds, (distance + v * .32) % lap) * .96
  const ax = lab.ax = clamp(clamp((target - v) / .32 + drag / mass, -12, acceleration) - drag / mass, -limit, limit)
  const lateral = v * v * sample(curvature, distance)
  const maxY = Math.sqrt(Math.max(0, limit * limit - ax * ax))
  lab.ay = clamp(lateral, -maxY, maxY)
  lab.saturated = Math.abs(lateral) > maxY
  lab.heat = clamp(.18 + .62 * (v / 100) ** 2 + .2 * Math.max(ax, 0) / 9)
  lab.ratio = cl / cd
  lab.balance = 46 + (trim - 100) * .05 - 12 * Math.sin(angle)
}

function integrate(lab: Model) {
  const { distance, v, load, ax, trail } = lab
  lab.v = clamp(v + ax * step, 0, 100)
  lab.distance = (distance + lab.v * step) % lap
  calculate(lab)
  record(lab.trace, distance, lab.distance, v, lab.v, load, lab.load)
  if (lab.distance < distance) trail.peakBrk = trail.peakLat = 0
  recordForces(trail, lab.ay / g, lab.ax / g)
}

export function advanceLab(lab: Model, dt: number, snapshot = false) {
  if (snapshot) {
    lab.v = lab.speed / 3.6
    lab.debt = 0
    calculate(lab)
    updatePeaks(lab.trail, lab.ay / g, lab.ax / g)
    return
  }
  lab.debt = Math.min(.1, lab.debt + dt)
  calculate(lab)
  while (lab.debt >= step) {
    integrate(lab)
    lab.debt -= step
  }
}
