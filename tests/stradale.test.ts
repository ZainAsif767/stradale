import { test } from "node:test"
import { deepStrictEqual, equal, ok } from "node:assert/strict"
import { parseInquiry, validate } from "../src/commission/validation"
import { g } from "../src/lab/circuit"
import { advanceLab, calculate, createModel, setMode } from "../src/lab/model"
import { bins, createTrace, lap, record, spacing } from "../src/lab/trace"
import { modeNames, modes } from "../src/lab/modes"
import { createRail, sampleRail } from "../src/runtime/rail"

test("all six holds are repeatable from each direction", () => {
  const rail = createRail()
  for (let k = 0; k < 6; k++) {
    for (const start of [0,1]) {
      sampleRail(rail, start)
      sampleRail(rail, k / 5)
      equal(rail.nearest, k)
      equal(rail.settled, k)
      equal(rail.ink[k], 1)
      equal(rail.weights[k], 1)
    }
  }
  equal(rail.i, 4)
  equal(rail.t, 1)
})

test("the rail conserves coverage and keeps editorial panels disjoint", () => {
  const rail = createRail()
  for (let i = 0; i <= 10000; i++) {
    sampleRail(rail, i / 10000)
    equal(rail.weights.reduce((a, b) => a + b), 1)
    ok(rail.weights.filter(Boolean).length <= 2)
    ok(rail.ink.filter(Boolean).length <= 1)
    if (rail.settled >= 0) equal(rail.ink[rail.settled], 1)
  }
})

test("load scales with the square of speed and is zero at rest", () => {
  const lab = createModel()
  lab.v = 0
  calculate(lab)
  equal(lab.load, 0)
  equal(lab.drag, 0)
  lab.v = 30
  calculate(lab)
  const load = lab.load
  lab.v *= 2
  calculate(lab)
  equal(lab.load, 4 * load)
})

test("Apex Lab opens mid-corner with a full reference, live lap and force history", () => {
  const lab = createModel()
  const { reference, trace, trail, distance } = lab
  ok(distance >= .62 * lap && distance < .62 * lap + spacing)
  equal(trace.valid, Math.floor(distance / spacing) + 1)
  equal(reference.speeds.length, bins + 1)
  equal(reference.speeds[0], reference.speeds[bins])
  ok(reference.speeds.every(speed => speed > 0 && speed <= lab.speed / 3.6))
  equal(trail.lateral.length, 40)
  equal(trail.longitudinal.length, 40)
  ok(trail.lateral.some(value => value > .5))
  ok(trail.longitudinal.some(value => value < -.5))
  ok(trail.peakLat > 0 && trail.peakBrk > 0)
  setMode(lab, "QUALIFICA")
  advanceLab(lab, 1 / 60)
  ok(lab.distance > distance)
  ok(Math.max(...lab.reference.speeds) > Math.max(...reference.speeds))
})

test("paused telemetry updates force peaks without advancing the lap or trail", () => {
  const lab = createModel()
  const { distance, trail: { steps, head } } = lab
  for (const mode of modeNames) {
    setMode(lab, mode)
    advanceLab(lab, 1, true)
    deepStrictEqual([lab.distance, lab.trail.steps, lab.trail.head], [distance, steps, head])
    ok(lab.trail.peakLat >= Math.abs(lab.ay / g))
    ok(lab.trail.peakBrk >= -lab.ax / g)
  }
})

test("drive presets reset commands and combined acceleration stays inside the grip circle", () => {
  const lab = createModel()
  for (const mode of modeNames) {
    setMode(lab, mode)
    const { speed, trim, flap } = modes[mode]
    deepStrictEqual([lab.speed, lab.trim, lab.flap], [speed, trim, flap])
    for (let k = 0; k < 8000; k++) {
      lab.speed = k < 6000 ? 360 : 0
      lab.trim = k < 4000 ? 60 : 140
      lab.flap = k < 3000 ? 0 : 30
      advanceLab(lab, 1 / 60)
      ok(lab.ax ** 2 + lab.ay ** 2 <= lab.limit ** 2 + 1e-10)
      ok(lab.distance >= 0 && lab.distance < 4200)
      ok(lab.trace.valid <= bins)
    }
  }
})

test("recorded samples interpolate at 5 m and wrap without linking laps", () => {
  const trace = createTrace()
  record(trace, 0, 12, 0, 24, 0, 120)
  equal(trace.valid, 3)
  equal(trace.speeds[2], 20)
  equal(trace.loads[1], 50)
  record(trace, 4199, 1, 92, 90, 7000, 6900)
  equal(trace.valid, 1)
  equal(trace.speeds[0], 91)
  equal(trace.loads[0], 6950)
})

test("only valid, consented inquiries may leave the form", () => {
  const valid = { name: "Driver", email: "driver@example.com", consent: true }
  const parsed = parseInquiry(valid)
  ok(parsed)
  deepStrictEqual(validate(parsed), {})
  equal(parseInquiry({ ...valid, consent: "true" }), null)
  deepStrictEqual(Object.keys(validate({ name: " ", email: "incorrect", brief: "a".repeat(1501), consent: false })), ["name","email","brief","consent"])
})
