import { g } from "./circuit"
import { bins, historySize, lap } from "./trace"
import type { Model } from "./model"

const titanium = "#E6E9EE"
const gold = "#D4AF6A"
const red = "#E11D2E"
const muted = "#9BA3B0"

function surface(canvas: HTMLCanvasElement) {
  const grid = document.createElement("canvas")
  const base = grid.getContext("2d")!
  const ctx = canvas.getContext("2d")!
  const size = { w: 0, h: 0 }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2)
    const w = size.w = canvas.clientWidth
    const h = size.h = canvas.clientHeight
    grid.width = canvas.width = Math.round(w * ratio)
    grid.height = canvas.height = Math.round(h * ratio)
    const font = getComputedStyle(canvas).fontFamily
    for (const context of [base, ctx]) {
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.font = (h < 100 ? "9px " : "10px ") + font
      context.lineJoin = "round"
    }
  }
  function restore() {
    ctx.clearRect(0, 0, size.w, size.h)
    ctx.drawImage(grid, 0, 0, size.w, size.h)
  }
  return { ctx, base, size, resize, restore }
}

function frictionCircle(canvas: HTMLCanvasElement) {
  const { ctx, base, size, resize, restore } = surface(canvas)
  let scale = 0
  function grid() {
    resize()
    const { w, h } = size
    const r = Math.min(w, h) / 2 - 5
    if (r < 1) return
    scale = r / 2
    base.translate(w / 2, h / 2)
    for (let i = 1; i <= 4; i++) {
      base.beginPath()
      base.arc(0, 0, r * i / 4, 0, 2 * Math.PI)
      base.strokeStyle = titanium + (i % 2 ? "24" : "50")
      base.stroke()
    }
    base.strokeStyle = titanium + "36"
    base.beginPath()
    base.moveTo(-r, 0)
    base.lineTo(r, 0)
    base.moveTo(0, -r)
    base.lineTo(0, r)
    base.stroke()
    base.fillStyle = gold
    for (let k = 0; k < 72; k++) {
      base.fillRect(-.5, r - 2, 1, k % 6 ? 2 : 6)
      base.rotate(Math.PI / 36)
    }
    base.textAlign = "right"
    for (let i = 1; i <= 2; i++) {
      const y = Math.round(-scale * i)
      const label = i + ".0G"
      const width = Math.ceil(base.measureText(label).width)
      base.clearRect(-width - 8, y - 5, width + 4, 11)
      base.fillStyle = gold
      base.fillRect(-3, y, 6, 1)
      base.fillStyle = titanium
      base.fillText(label, -6, y + 4)
    }
  }
  function draw({ ay, ax, trail }: Model) {
    const { w, h } = size
    if (w < 12 || h < 12) return
    restore()
    const x = w / 2 + ay / g * scale
    const y = h / 2 - ax / g * scale
    ctx.beginPath()
    ctx.moveTo(w / 2, h / 2)
    ctx.lineTo(x, y)
    ctx.strokeStyle = titanium + "A0"
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = red
    ctx.strokeStyle = red
    let px = 0, py = 0
    for (let i = 0; i < historySize; i++) {
      const index = (trail.head + i) % historySize
      const tx = w / 2 + trail.lateral[index] * scale
      const ty = h / 2 - trail.longitudinal[index] * scale
      const t = (i + 1) / historySize
      ctx.globalAlpha = t * .9
      if (i > 0) {
        ctx.lineWidth = .5 + t
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(tx, ty)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.arc(tx, ty, .65 + t, 0, Math.PI * 2)
      ctx.fill()
      px = tx
      py = ty
    }
    ctx.globalAlpha = 1
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = titanium
    ctx.lineWidth = 1
    ctx.stroke()
  }
  return { draw, resize: grid }
}

function velocityChart(canvas: HTMLCanvasElement) {
  const { ctx, base, size, resize, restore } = surface(canvas)
  let cached: Model["reference"] | undefined
  let ceiling = 0
  const y = (v: number) => size.h - 7 - (size.h - 25) * v / ceiling
  function grid(reference: Model["reference"]) {
    const { w, h } = size
    base.clearRect(0, 0, w, h)
    base.lineWidth = 1
    base.strokeStyle = titanium + "36"
    base.beginPath()
    for (let i = 0; i <= 12; i++) {
      const x = Math.round(i * w / 12) + .5
      base.moveTo(x, 0)
      base.lineTo(x, h)
    }
    for (let i = 0; i < 5; i++) {
      const row = Math.round((h - 1) * i / 4) + .5
      base.moveTo(0, row)
      base.lineTo(w, row)
    }
    base.stroke()
    for (let i = 0; i < 3; i++) {
      const x = Math.round(i * w / 3)
      base.fillStyle = gold
      base.fillRect(x, 0, 1, h)
      base.fillStyle = muted
      base.fillText("S0" + (i + 1), x + 7, 13)
    }
    base.fillStyle = gold
    for (let i = 0; i < 84; i++) base.fillRect(w * i / 84, h - 4, 1, 4)
    base.beginPath()
    for (let i = 0; i <= bins; i++) base.lineTo(w * i / bins, y(reference.speeds[i]))
    base.strokeStyle = gold + "CD"
    base.lineWidth = 1.15
    base.stroke()
    cached = reference
  }
  function draw({ reference, trace, distance, v }: Model) {
    const { w, h } = size
    if (w < 12 || h < 26) return
    const max = Math.max(1, Math.ceil(Math.max(reference.speed, trace.peak * 3.6, v * 3.6) / 10)) * 10 / 3.6
    if (reference !== cached || max !== ceiling) {
      ceiling = max
      grid(reference)
    }
    restore()
    const x = w * distance / lap
    const head = y(v)
    ctx.beginPath()
    for (let i = 0; i < trace.valid; i++) ctx.lineTo(w * i / bins, y(trace.speeds[i]))
    ctx.lineTo(x, head)
    ctx.strokeStyle = red
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.lineTo(x, h)
    ctx.lineTo(0, h)
    ctx.fillStyle = red + "0D"
    ctx.fill()
    ctx.fillStyle = red
    ctx.fillRect(x - .5, 0, 1, h)
    ctx.beginPath()
    ctx.arc(x, head, 4, 0, 2 * Math.PI)
    ctx.fill()
    ctx.lineWidth = 1.25
    ctx.strokeStyle = titanium
    ctx.stroke()
    const compact = w < 600
    const label = Math.round(v * 3.6) + (compact ? "" : " KM/H")
    const width = compact ? 26 : 62
    const left = x + width + 8 < w ? x + 7 : x - width - 7
    const top = head < h * .6 ? head + 8 : head - 24
    ctx.fillRect(left, top, width, 16)
    ctx.fillStyle = titanium
    ctx.textAlign = "center"
    ctx.fillText(label, left + width / 2, top + 11)
  }
  return { draw, resize() { resize(); cached = undefined } }
}

export function instruments(parent: HTMLElement) {
  const circle = frictionCircle(parent.querySelector("#circle")!)
  const trace = velocityChart(parent.querySelector("#trace")!)
  const values = parent.querySelectorAll("[data-value]")
  const forces = parent.querySelectorAll("[data-force]")
  const speed = parent.querySelector("[data-speed]")!
  const grip = parent.querySelector("[data-grip]")!
  const distance = parent.querySelector("[data-distance]")!
  const summary = parent.querySelector("[data-summary]")!
  const print = (el: Element, text: string) => { if (el.textContent !== text) el.textContent = text }
  let last = -1, lastSummary = -1
  return {
    resize() { circle.resize(); trace.resize() },
    draw(lab: Model, now: number, force: boolean) {
      circle.draw(lab)
      trace.draw(lab)
      print(speed, Math.round(lab.v * 3.6).toString())
      if (!force && now - last < .08) return
      last = now
      print(forces[0], (lab.ay / g).toFixed(2))
      print(forces[1], lab.trail.peakLat.toFixed(2))
      print(forces[2], Math.max(0, -lab.ax / g).toFixed(2))
      print(forces[3], lab.trail.peakBrk.toFixed(2))
      print(distance, Math.floor(lab.distance).toLocaleString("en-US") + " / 4,200 m")
      grip.toggleAttribute("data-limit", lab.saturated)
      print(grip, lab.saturated ? "Grip limit" : "Friction circle")
      if (!force && now - lastSummary < .5) return
      lastSummary = now
      print(values[0], (lab.load / g).toFixed(1))
      print(values[1], lab.drag.toFixed(0))
      print(values[2], lab.balance.toFixed(1))
      print(values[3], lab.ratio.toFixed(2))
      print(values[4], (lab.heat * 100).toFixed(0))
      print(values[5], lab.load.toFixed(0))
      print(summary, `Lateral ${(lab.ay / g).toFixed(2)} g, longitudinal ${(lab.ax / g).toFixed(2)} g. Limit ${(lab.limit / g).toFixed(2)} g.`)
    }
  }
}
