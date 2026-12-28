export const tubs = ["Carbon-titanium", "Carbon-titanium Leggera"] as const
export const wheels = ["Forged aluminium", "Forged magnesium"] as const
export const brakes = ["Carbon ceramic", "Carbon ceramic Pista"] as const

export interface Build {
  splitter: number
  wing: number
  active: boolean
  valves: boolean
  tub: typeof tubs[number]
  wheels: typeof wheels[number]
  brakes: typeof brakes[number]
}

export const reference: Build = {
  splitter: 2, wing: 8, active: true, valves: true,
  tub: tubs[0], wheels: wheels[0], brakes: brakes[0]
}

export const presets: Record<string, Build> = {
  "Strada Touring": { ...reference, splitter: 0, wing: 3, active: false, valves: false },
  "Pista Active": reference,
  "Corsa High-Downforce": {
    ...reference, splitter: 6, wing: 14, tub: tubs[1], wheels: wheels[1], brakes: brakes[1]
  }
}

export function configurationName(build: Build) {
  return Object.keys(presets).find(name =>
    (Object.keys(build) as (keyof Build)[]).every(key => presets[name][key] === build[key])
  ) ?? "Bespoke"
}

export function aero(build: Build, speed: number) {
  const q = (speed / 250) ** 2
  const front = (262 + 12 * build.splitter + (build.active ? 26 : 0)) * q
  const rear = (282 + 14 * build.wing + (build.active ? 34 : 0)) * q
  const drag = (157 + (build.splitter + 2) * 1.6 + 0.31 * build.wing ** 2) * q
  return { front, rear, total: front + rear, drag }
}

export function vehicle(build: Build) {
  const mass = 1180 - (build.tub === tubs[1] ? 18 : 0) -
    (build.wheels === wheels[1] ? 10 : 0) - (build.brakes === brakes[1] ? 4 : 0)
  const power = build.valves ? 890 : 874
  const loaded = mass + 95
  const brakingGrip = build.brakes === brakes[1] ? 1.43 : 1.35
  const load = aero(build, 250)
  const balance = load.front / load.total * 100
  const efficiency = 1 - Math.abs(balance - 42) * 0.006

  function acceleration(speed: number) {
    const { total, drag } = aero(build, speed)
    const velocity = Math.max(1, speed / 3.6)
    const resistance = drag * 9.81 * (build.active && speed >= 150 ? 0.84 : 1)
    const traction = (loaded * 0.99 + total * 0.58) * 9.81
    const thrust = Math.min(traction, power * 735.5 * 0.87 / velocity)
    return (thrust - resistance) / loaded - 0.14
  }

  function deceleration(speed: number) {
    const { total, drag } = aero(build, speed)
    return 9.81 * (brakingGrip * (1 + total / loaded) + drag / loaded)
  }

  function cornerGrip(speed: number) {
    return 1.38 * efficiency * (1 + aero(build, speed).total / loaded)
  }

  return { mass, power, load, balance, acceleration, deceleration, cornerGrip }
}

export const shiftSpeeds = [88, 138, 187, 234, 278]

export function simulateBuild(build: Build) {
  const car = vehicle(build)
  let seconds = 0
  let gear = 1
  let braking = 0
  const envelope = [{ speed: 0, seconds, gear }]
  for (let speed = 1; speed <= 300; speed++) {
    const mid = speed - 0.5
    if (shiftSpeeds.includes(speed)) {
      seconds += 0.16
      gear++
    }
    seconds += 1 / (3.6 * car.acceleration(mid))
    if (speed <= 200) braking += mid / (3.6 ** 2 * car.deceleration(mid))
    envelope.push({ speed, seconds, gear })
  }
  return {
    mass: car.mass,
    power: car.power,
    powerToWeight: 1000 * car.power / car.mass,
    downforce: car.load.total,
    balance: car.balance,
    acceleration: envelope[200].seconds,
    braking,
    envelope
  }
}

export type Performance = ReturnType<typeof simulateBuild>
