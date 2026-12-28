import type { CSSProperties } from "react"
import { aero, type Build } from "@/engine/physics"
import { clamp, ease } from "./instrument"

interface Props {
  p: number
  speed: number
  build: Build
  cut: number
  span: number
}

export function Stream({ id, path, roof = false }: { id: string, path: string, roof?: boolean }) {
  return (
    <g stroke="var(--signal)" fill="none" strokeLinecap="round">
      <path id={id} d={path} strokeWidth={roof ? 1.9 : 2.4} />
      <use href={"#" + id} strokeWidth={roof ? 5 : 6} opacity=".5" filter="url(#glow)" />
      <use href={"#" + id} className="pulse" stroke="#ff9872" strokeWidth="1.5" strokeDasharray="31 209" />
    </g>
  )
}

export function Streamlines({ p, speed, build, cut, span }: Props) {
  const strength = (speed - 40) / 280
  const exposed = ease(p, 32, 41)
  const ramp = ease(p, 39, 55)
  const left = Math.min(-120, 620 - span / 2)
  const right = Math.max(1400, 660 + span / 2)
  const front = build.splitter - 2
  const wing = build.wing - 8
  const active = build.active ? 0 : -1
  const lift = 8 + strength * 21 + 5 * ramp + wing * 0.9 + front + active * 5
  const crown = 262 - lift
  const depth = 5 + 4 * strength + front * 0.7 + active * 1.5
  const exit = 441 - strength * 36 - cut * 5 - wing * 3.2 - active * 12
  const resolve = ease(p, 94, 98.8)

  function roofPath(k: number) {
    const y = 409 - lift - k * 1.58 - front * 4
    const top = crown - k * 0.76
    return `M${left} ${y} H-55 C92 ${y} 126 ${336-lift-k*1.19} 251 ${332-lift-k*1.18} S371 ${321-lift-k} 469 ${283-lift-k*.85} C548 ${top-13} 675 ${top-6} 743 ${top+2} S921 ${301-lift-k*.85} 1019 ${295-lift-k*.85} S1179 ${303-lift-k*.94} 1340 ${317-lift*.5-k*1.1-wing*3} H${right}`
  }

  function floorPath(k: number) {
    const y = 473 + strength * 11 + k * 2.4 + front * 4
    const floor = 540 + depth - 19 * cut
    const throat = 547 + depth - 26 * cut
    const height = (x: number, value: number) => {
      if (!resolve) return value
      const load = aero(build, 40 + 280 * clamp(x / 1280))
      return value + (580 - load.total * 0.25 - value) * resolve
    }
    return `M${left} ${height(0,y)} H-63 C37 ${height(37,y)} 45 ${height(45,520+k+depth)} 137 ${height(137,520+k+depth)} C288 ${height(288,521+k+depth)} 368 ${height(368,floor+k*.58)} 514 ${height(514,floor+k*.58)} S644 ${height(644,throat+k*.45)} 728 ${height(728,throat+k*.45)} C884 ${height(884,throat+k*.4)} 956 ${height(956,536-29*cut+k*.6)} 1065 ${height(1065,514-28*cut+k*.8)} S1192 ${height(1192,exit+k*2.3)} 1360 ${height(1360,exit+k*2.3)} H${right}`
  }

  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g id="field" opacity={exposed * (1 - resolve)} style={{ "--duration": 5.5 / (.53 + speed / 80) + "s" } as CSSProperties}>
        {Array.from({ length: 18 }, (_, i) => {
          const upper = i < 11
          const n = upper ? i : i - 11
          const density = strength + (front + wing) * .022 + active * .14
          const offset = (n + 1) * (upper ? 14 : 7) * (1.14 - .24 * density)
          const path = upper ? roofPath(offset) : floorPath(offset)
          const amount = clamp(2 + density * (upper ? 9 : 5) - n) * (1 - n / (upper ? 12 : 8)) * (upper ? 1 - cut * .85 : 1 - cut * .3)
          return (
            <g key={i} opacity={amount}>
              <path d={path} stroke="#c4d1df" strokeWidth=".85" opacity={.39 + .2 * strength} />
              <path d={path} stroke="#f3f6ff" strokeWidth="1.05" strokeDasharray={`${15+i%5*6} ${225-i%5*6}`} className="pulse" opacity=".72" style={{ animationDelay: -i * .347 + "s" }} />
            </g>
          )
        })}
      </g>
      <g opacity={(1 - cut * .95) * (1 - resolve)}>
        <Stream id="roof" path={roofPath(0)} roof />
      </g>
      <Stream id="stream" path={floorPath(0)} />
      {p < 41 && (
        <g opacity={1 - ease(p, 37, 41)} stroke="#cbd4dd" strokeWidth="1.6">
          {[0, 1, 2].map(i => <path key={i} d={`M${12+i*76} 444h54l-8 -5m8 5 -8 5`} />)}
        </g>
      )}
    </g>
  )
}
