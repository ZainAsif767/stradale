import { test } from "node:test"
import { deepStrictEqual, equal, notEqual, ok, throws } from "node:assert/strict"
import { parseInquiry, validate } from "../src/commission/validation"
import { aero, configurationName, presets, reference, shiftSpeeds, simulateBuild } from "../src/engine/physics"
import { circuits, lapTime, simulateLap } from "../src/engine/telemetry"
import { addScene, createMonotoneCurve, follow, setStyle } from "../src/motion/sceneEngine"

function close(actual: number, expected: number, tolerance = 1e-8) {
  ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`)
}

test("Pista Active matches the published mass, output and aerodynamic load", () => {
  const stats = simulateBuild(reference)
  equal(stats.mass, 1180)
  equal(stats.power, 890)
  equal(stats.downforce, 740)
  close(stats.balance, 312 / 740 * 100)
  close(stats.powerToWeight, 890 / 1.18)
  deepStrictEqual(stats, simulateBuild({ ...reference }))
})

test("aero loads scale quadratically and respond on the correct axle", () => {
  const baseline = aero(reference, 250)
  const half = aero(reference, 125)
  equal(half.total * 4, baseline.total)
  equal(half.drag * 4, baseline.drag)
  equal(half.total, half.front + half.rear)
  equal(aero(reference, 0).total, 0)
  ok(aero({ ...reference, splitter: 6 }, 250).front > baseline.front)
  ok(aero({ ...reference, wing: 14 }, 250).rear > baseline.rear)
  ok(aero({ ...reference, wing: 14 }, 250).drag > baseline.drag)
  ok(aero({ ...reference, active: false }, 250).total < baseline.total)
})

test("the envelope reaches every gear and agrees with the 0–200 readout at all angle limits", () => {
  for (const splitter of [-2, 6]) for (const wing of [0, 14]) for (const active of [true, false]) {
    const { envelope, acceleration, braking } = simulateBuild({ ...reference, splitter, wing, active })
    equal(envelope.length, 301)
    equal(envelope[0].seconds, 0)
    equal(envelope[200].seconds, acceleration)
    ok(acceleration > 5 && acceleration < 9 && braking > 75 && braking < 130)
    for (const [i, p] of envelope.entries()) {
      equal(p.speed, i)
      ok(i === 0 || p.seconds > envelope[i - 1].seconds)
      equal(p.gear, 1 + shiftSpeeds.filter(s => s <= i).length)
    }
  }
})

test("custom changes and preset selection propagate to the model", () => {
  const base = simulateBuild(reference)
  for (const [name, build] of Object.entries(presets)) equal(configurationName({ ...build }), name)
  equal(configurationName({ ...reference, wing: 8.5 }), "Bespoke")
  ok(simulateBuild({ ...reference, valves: false }).acceleration > base.acceleration)
  const corsa = simulateBuild(presets["Corsa High-Downforce"])
  ok(corsa.mass < base.mass && corsa.braking < base.braking && corsa.downforce > base.downforce)
})

test("each circuit forms a closed lap with synchronized position, sectors and load", () => {
  equal(Object.keys(circuits).length, 3)
  for (const name of Object.keys(circuits)) {
    const lap = simulateLap(reference, name)
    const start = lap.data[0]
    const finish = lap.data.at(-1)!
    equal(start.x, finish.x)
    equal(start.y, finish.y)
    equal(start.elapsed, 0)
    equal(finish.elapsed, lap.time)
    close(finish.distance, circuits[name].length)
    close(lap.sectors.reduce((total, time) => total + time, 0), lap.time)
    deepStrictEqual([...new Set(lap.data.map(p => p.sector))], [0, 1, 2])
    lap.data.forEach((p, i) => {
      ok(p.speed > 0 && p.speed <= 320 && p.lateral >= 0 && p.lateral < 3.2)
      close(p.downforce, aero(reference, p.speed).total)
      if (i) ok(p.elapsed > lap.data[i - 1].elapsed && p.distance > lap.data[i - 1].distance)
    })
    deepStrictEqual(lap, simulateLap(reference, name))
    notEqual(lap.time, simulateLap(presets["Strada Touring"], name).time)
    notEqual(lap.time, simulateLap({ ...reference, brakes: "Carbon ceramic Pista" }, name).time)
  }
  equal(lapTime(59.9998), "1:00.000")
  equal(lapTime(124.123), "2:04.123")
})

test("Fritsch-Carlson interpolation passes through knots and holds flat stretches without overshoot", () => {
  const points = [[0, 0], [0.15, 0.006], [0.45, 0.89], [0.6, 0.89], [1, 1]] as const
  const curve = createMonotoneCurve(points)
  for (const [x, y] of points) close(curve(x), y)
  equal(curve(-1), 0)
  equal(curve(2), 1)
  equal(curve(0.53), 0.89)
  for (let i = 0; i < 1000; i++) ok(curve(i / 1000) <= curve((i + 1) / 1000))
  const reverse = createMonotoneCurve([[0, 4], [1, 1], [2, 2]])
  for (let i = 0; i <= 200; i++) ok(reverse(i / 100) >= 1 && reverse(i / 100) <= 4)
  throws(() => createMonotoneCurve([[0, 0]]), RangeError)
  throws(() => createMonotoneCurve([[0, 0], [0, 1]]), RangeError)
})

test("follow is frame-rate independent and stable for instant or idle steps", () => {
  const integrated = (fps: number) => {
    let x = 0
    for (let i = 0; i < fps; i++) x = follow(x, 1, 1 / fps, 0.4)
    return x
  }
  close(integrated(30), integrated(144))
  close(integrated(60), 1 - Math.exp(-2.5))
  equal(follow(3, 9, 0, 0.4), 3)
  equal(follow(7, 2, 0.2, 0), 2)
})

test("identical style writes are skipped independently for each element and property", () => {
  let calls = 0
  const element = () => ({ style: { setProperty() { calls++ } } }) as unknown as HTMLElement
  const first = element()
  setStyle(first, "opacity", "1")
  setStyle(first, "opacity", "1")
  setStyle(first, "opacity", "0")
  setStyle(first, "scale", "0")
  setStyle(element(), "opacity", "0")
  equal(calls, 4)
})

test("inquiries are trimmed, shape-checked and require explicit consent", () => {
  const valid = { name: "Driver", email: "driver@example.com", consent: true }
  const parsed = parseInquiry({ ...valid, name: " Driver ", email: " driver@example.com " })
  ok(parsed)
  deepStrictEqual(parsed, { ...valid, brief: "" })
  deepStrictEqual(validate(parsed), {})
  for (const invalid of [null, [], 1, { ...valid, consent: "true" }, { ...valid, brief: 10 }]) {
    equal(parseInquiry(invalid), null)
  }
  deepStrictEqual(Object.keys(validate({ name: " ", email: "incorrect", brief: "a".repeat(1501), consent: false })),
    ["name", "email", "brief", "consent"])
  deepStrictEqual(validate({ ...valid, name: "a".repeat(100), brief: "a".repeat(1500) }), {})
  ok(validate({ ...parsed, name: "a".repeat(101) }).name)
  ok(validate({ ...parsed, email: "a".repeat(250) + "@a.org" }).email)
})

test("scenes share a frame, batch all reads, settle, and wake only while in view", () => {
  const events = new EventTarget()
  const observers: ((isIntersecting: boolean) => void)[] = []
  const frames = new Map<number, FrameRequestCallback>()
  let frameId = 0
  const globals = {
    window: events,
    requestAnimationFrame(callback: FrameRequestCallback) {
      frames.set(++frameId, callback)
      return frameId
    },
    cancelAnimationFrame(id: number) { frames.delete(id) },
    IntersectionObserver: class {
      constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
        observers.push(isIntersecting => cb([{ isIntersecting }]))
      }
      observe() {}
      disconnect() {}
    }
  }
  const restore = Object.getOwnPropertyDescriptors(globalThis)
  Object.assign(globalThis, globals)
  try {
    const log: string[] = []
    function advance() {
      equal(frames.size, 1)
      const [id, fn] = Array.from(frames)[0]
      frames.delete(id)
      fn(id * 16)
    }
    const remove = ["a", "b"].map(key => addScene({} as Element, {
      read() { log.push(`read ${key}`) },
      write() {
        log.push(`write ${key}`)
        return frameId === 1 && key === "a"
      }
    }))
    equal(frames.size, 0)
    observers.forEach(activate => activate(true))
    advance()
    deepStrictEqual(log, ["read a", "read b", "write a", "write b"])
    advance()
    equal(frames.size, 0)
    observers[0](false)
    events.dispatchEvent(new Event("scroll"))
    events.dispatchEvent(new Event("resize"))
    advance()
    deepStrictEqual(log.slice(8), ["read b", "write b"])
    remove.forEach(stop => stop())
    events.dispatchEvent(new Event("scroll"))
    equal(frames.size, 0)
  } finally {
    for (const key of Object.keys(globals)) {
      if (key in restore) Object.defineProperty(globalThis, key, restore[key as keyof typeof globalThis])
      else Reflect.deleteProperty(globalThis, key)
    }
  }
})
