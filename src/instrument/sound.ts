import { IDLE, LIMIT, revs } from "@/lib/revs"
import { onCleanShift } from "./shift"

/*
 * A four-stroke V12 fires six times per crank turn, so 9000 rpm is 900 Hz. The oscillators run at
 * the cycle frequency (rpm / 120) and carry the engine orders as harmonics: 12 is the firing note,
 * 6 is one bank of six, 3 is the trio sharing a header. Everything between them is texture.
 */
const FIRING = 12
const ORDERS = 108
const MASTER = .3
/** Scroll speed, in px/s, that counts as the pedal on the floor. */
const FLOOR = 1900
const STALE = 160

function spectrum(ctx: BaseAudioContext, rolloff: number, bank: number, rough: number) {
  const real = new Float32Array(ORDERS + 1)
  const imag = new Float32Array(ORDERS + 1)
  for (let k = 1; k <= ORDERS; k++) {
    let level = rough * k ** -.6
    if (k % FIRING === 0) level = (k / FIRING) ** -rolloff
    else if (k % 6 === 0) level = bank * (k / 6) ** (-rolloff * .8)
    else if (k % 3 === 0) level = bank * .35 * (k / 3) ** (-rolloff * .7)
    // Spread phases: the same partials all aligned are a click train, which buzzes.
    const phase = k * k * 2.399
    real[k] = level * Math.cos(phase)
    imag[k] = level * Math.sin(phase)
  }
  return ctx.createPeriodicWave(real, imag)
}

function softClip(drive: number) {
  const points = new Float32Array(2049)
  for (let i = 0; i < points.length; i++) points[i] = Math.tanh((i / 1024 - 1) * drive) / Math.tanh(drive)
  return points
}

function build() {
  const ctx = new AudioContext()

  const gain = (value: number) => {
    const node = ctx.createGain()
    node.gain.value = value
    return node
  }
  const filter = (type: BiquadFilterType, frequency: number, q: number, boost = 0) => {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = q
    node.gain.value = boost
    return node
  }
  const shaper = (drive: number) => {
    const node = ctx.createWaveShaper()
    node.curve = softClip(drive)
    node.oversample = "2x"
    return node
  }
  const chain = (...nodes: AudioNode[]) => nodes.reduce((from, to) => from.connect(to))

  // Closed throttle is round and low, open throttle is bright. One bank of each per side, a few cents apart.
  const closed = spectrum(ctx, 1.6, .5, .05)
  const open = spectrum(ctx, .8, .32, .014)
  const drive = gain(.8)
  const pitched: OscillatorNode[] = []
  const closedLevels: AudioParam[] = []
  const openLevels: AudioParam[] = []
  for (const side of [-1, 1]) {
    const pan = ctx.createStereoPanner()
    pan.pan.value = side * .4
    pan.connect(drive)
    for (const [shape, levels] of [[closed, closedLevels], [open, openLevels]] as const) {
      const osc = ctx.createOscillator()
      osc.setPeriodicWave(shape)
      osc.frequency.value = IDLE / 120
      osc.detune.value = side * 3.5
      const level = gain(shape === closed ? .5 : 0)
      levels.push(level.gain)
      chain(osc, level, pan)
      osc.start()
      pitched.push(osc)
    }
  }

  const tone = filter("lowpass", 900, .6)
  const burble = gain(1)
  const engine = gain(0)
  const mix = gain(1)
  chain(
    drive,
    shaper(2.1),
    filter("highpass", 55, .7),
    filter("peaking", 430, .9, 4),
    filter("peaking", 1350, 1.3, 5),
    filter("peaking", 2900, 1.6, 3),
    tone,
    burble,
    engine,
    mix
  )

  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  const hiss = ctx.createBufferSource()
  hiss.buffer = noise
  hiss.loop = true
  hiss.start()

  // Intake: air chopped at the firing rate as the throttles open.
  const intake = filter("bandpass", 900, .9)
  const chop = gain(.55)
  const beat = ctx.createOscillator()
  beat.frequency.value = IDLE / 10
  beat.connect(gain(.45)).connect(chop.gain)
  beat.start()
  const air = gain(0)
  chain(hiss, intake, chop, air, mix)

  // A slow random wander, so idle breathes instead of humming. Noise this narrow is very quiet, hence the gain.
  const wander = chain(hiss, filter("lowpass", 6, .7), gain(45))
  const lope = gain(0)
  wander.connect(lope).connect(burble.gain)
  const hunt = gain(0)
  wander.connect(hunt)
  pitched.forEach(osc => hunt.connect(osc.detune))

  // The compressor levels; the clipper after it bounds the signal, so output can never pass MASTER.
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -12
  limiter.knee.value = 6
  limiter.ratio.value = 20
  limiter.attack.value = .002
  limiter.release.value = .12
  const master = gain(0)
  chain(mix, limiter, gain(.6), shaper(1), master, ctx.destination)

  return { ctx, pitched, beat, closedLevels, openLevels, tone, engine, intake, air, lope, hunt, master }
}

type Graph = ReturnType<typeof build>

const listeners = new Set<() => void>()
let on = false
let graph: Graph | undefined
let frame = 0
let last = 0
let sleep = 0
let throttle = 0
let rpm = IDLE
let heard = 0
let shift = { at: -Infinity, up: true }
let detach: (() => void) | undefined

const lag = (dt: number, time: number) => 1 - Math.exp(-dt / time)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function run(now: number) {
  frame = requestAnimationFrame(run)
  const { ctx, pitched, beat, closedLevels, openLevels, tone, engine, intake, air, lope, hunt } = graph!
  const dt = Math.min(.1, (now - last) / 1000)
  last = now

  const r = revs.get()
  const moving = now - heard < STALE ? Math.min(1, Math.abs(r.velocity) / FLOOR) ** .6 : 0
  throttle += (moving - throttle) * lag(dt, moving > throttle ? .07 : .65)

  // Upshift: ignition cut, then back on the power. Downshift: a blip on a closed throttle.
  const since = (now - shift.at) / 1000
  const cut = shift.up && since < .09
  const blip = !shift.up && since < .2 ? Math.sin(Math.PI * since / .2) : 0
  const punch = shift.up && since >= .09 && since < .3 ? .35 : 0

  // Without load the engine falls back to idle whatever the needle holds.
  const aim = IDLE + (r.rpm - IDLE) * Math.min(1, throttle * 1.7) + blip * 2400
  rpm += (Math.min(LIMIT, aim) - rpm) * lag(dt, aim > rpm ? .06 : cut ? .05 : .28)

  const load = Math.min(1, throttle + blip * .7 + punch * throttle)
  const height = Math.max(0, (rpm - IDLE) / (LIMIT - IDLE))
  const level = cut ? .05 : mix(.1, .42 + .58 * height, load)

  const at = ctx.currentTime
  const to = (param: AudioParam, value: number, time = .025) => param.setTargetAtTime(value, at, time)
  pitched.forEach(osc => to(osc.frequency, rpm / 120))
  to(beat.frequency, rpm / 10)
  closedLevels.forEach(param => to(param, .5 * (1 - load * .85)))
  openLevels.forEach(param => to(param, .5 * load))
  to(tone.frequency, mix(620, 1500 + 6200 * height, load))
  to(engine.gain, level, cut ? .008 : .03)
  to(intake.frequency, 500 + rpm * .28)
  to(air.gain, cut ? 0 : .09 * load * (.3 + height))
  to(lope.gain, mix(.3, .03, Math.min(1, load + height)), .1)
  to(hunt.gain, mix(26, 3, Math.min(1, load + height)), .1)
}

function fade(value: number, seconds: number) {
  const { ctx, master } = graph!
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(master.gain.value, now)
  master.gain.linearRampToValueAtTime(value, now + seconds)
}

function start() {
  window.clearTimeout(sleep)
  cancelAnimationFrame(frame)
  last = performance.now()
  frame = requestAnimationFrame(run)
  void graph!.ctx.resume()
  fade(MASTER, .6)
}

function stop(seconds: number) {
  fade(0, seconds)
  window.clearTimeout(sleep)
  sleep = window.setTimeout(() => {
    cancelAnimationFrame(frame)
    void graph!.ctx.suspend()
  }, seconds * 1000 + 40)
}

function listen() {
  const stopRevs = revs.subscribe(() => { heard = performance.now() })
  const stopShift = onCleanShift((from, to) => { shift = { at: performance.now(), up: to > from } })
  const visibility = () => {
    if (document.hidden) stop(.08)
    else start()
  }
  document.addEventListener("visibilitychange", visibility)
  return () => {
    stopRevs()
    stopShift()
    document.removeEventListener("visibilitychange", visibility)
  }
}

export const sound = {
  on: () => on,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  },
  /** Must be called from a click: the AudioContext is first created here. */
  toggle() {
    try {
      graph ??= build()
    } catch {
      return
    }
    on = !on
    if (on) {
      throttle = 0
      rpm = IDLE
      detach = listen()
      start()
    } else {
      detach?.()
      stop(.35)
    }
    listeners.forEach(fn => fn())
  }
}
