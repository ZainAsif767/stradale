import type { Model } from "@/lab/model"

export function createEngine() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const dynamics = ctx.createDynamicsCompressor()
  dynamics.threshold.value = -18
  dynamics.ratio.value = 4
  dynamics.connect(master)
  const filter = ctx.createBiquadFilter()
  filter.connect(dynamics)
  const bank = [.04, .08, .025].map(level => {
    const tone = ctx.createOscillator()
    const gain = ctx.createGain()
    gain.gain.value = level
    tone.connect(gain).connect(filter)
    tone.start()
    return tone
  })
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = noise.getChannelData(0)
  let seed = 391
  for (let i = 0; i < data.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    data[i] = seed / 2147483648 - 1
  }
  const wind = ctx.createBufferSource()
  wind.buffer = noise
  wind.loop = true
  const high = ctx.createBiquadFilter()
  high.type = "highpass"
  high.frequency.value = 180
  const low = ctx.createBiquadFilter()
  const air = ctx.createGain()
  air.gain.value = 0
  wind.connect(high).connect(low).connect(air).connect(dynamics)
  wind.start()
  let timer = 0
  let on = false
  const target = (param: AudioParam, value: number) => param.setTargetAtTime(value, ctx.currentTime, .05)
  return {
    update(lab: Model, velocity: number) {
      if (!on || ctx.state !== "running") return
      const v = lab.v
      const f = (900 + 76 * v) / 10
      target(bank[0].frequency, .5 * f)
      target(bank[1].frequency, f)
      target(bank[2].frequency, 2 * f)
      target(filter.frequency, 450 + 18 * v)
      target(low.frequency, 700 + 25 * v)
      target(air.gain, .035 * (v / 100) ** 2 + Math.min(.025, .001 * Math.abs(velocity)))
    },
    async enable(value: boolean) {
      on = value
      window.clearTimeout(timer)
      if (value) await ctx.resume()
      if (on !== value || ctx.state === "closed") return
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(master.gain.value, t)
      master.gain.linearRampToValueAtTime(on ? .35 : 0, t + .1)
      if (!value) timer = window.setTimeout(() => void ctx.suspend(), 110)
    },
    visibility() {
      if (document.hidden) void ctx.suspend()
      else if (on) void ctx.resume()
    },
    close() {
      window.clearTimeout(timer)
      void ctx.close()
    }
  }
}
