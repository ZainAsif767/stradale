export const lap = 4200
export const spacing = 5
export const bins = lap / spacing
export const historySize = 40

export function createTrace() {
  return { speeds: new Float32Array(bins), loads: new Float32Array(bins), valid: 0, peak: 0 }
}

export function record(trace: ReturnType<typeof createTrace>, from: number, to: number, v0: number, v1: number, d0: number, d1: number) {
  if (to < from) {
    trace.valid = 0
    trace.peak = 0
    from -= lap
  }
  for (let k = trace.valid; k * spacing <= to && k < bins; k++) {
    const t = to === from ? 1 : (k * spacing - from) / (to - from)
    trace.speeds[k] = v0 + (v1 - v0) * t
    trace.loads[k] = d0 + (d1 - d0) * t
    trace.peak = Math.max(trace.peak, trace.speeds[k])
    trace.valid++
  }
}

export function createTrail() {
  return {
    lateral: new Float32Array(historySize), longitudinal: new Float32Array(historySize),
    head: 0, steps: 0, peakLat: 0, peakBrk: 0
  }
}

export function updatePeaks(trail: ReturnType<typeof createTrail>, lateral: number, longitudinal: number) {
  trail.peakLat = Math.max(trail.peakLat, Math.abs(lateral))
  trail.peakBrk = Math.max(trail.peakBrk, -longitudinal)
}

export function recordForces(trail: ReturnType<typeof createTrail>, lateral: number, longitudinal: number) {
  updatePeaks(trail, lateral, longitudinal)
  if (++trail.steps < 12) return
  trail.steps = 0
  trail.lateral[trail.head] = lateral
  trail.longitudinal[trail.head] = longitudinal
  trail.head = (trail.head + 1) % historySize
}
