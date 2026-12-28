import { aero, type Build, vehicle } from "./physics"

type Vertex = [x: number, y: number, apexSpeed?: number]

interface Circuit {
  length: number
  splits: [number, number]
  vertices: Vertex[]
}

export const circuits: Record<string, Circuit> = {
  "Monza GP": {
    length: 5793, splits: [0.33, 0.68],
    vertices: [
      [184, 128], [101, 128], [94, 127, 83], [92, 119], [82, 117],
      [48, 115], [30, 109], [18, 97], [14, 80], [18, 64], [30, 50],
      [48, 39], [52, 32, 108], [60, 34], [82, 22], [93, 19, 170],
      [101, 23], [113, 40], [115, 50, 155], [110, 65], [115, 72],
      [173, 95], [182, 94, 185], [189, 86], [196, 87], [201, 95],
      [214, 99], [272, 99], [282, 103, 158], [286, 111], [282, 120],
      [270, 126], [254, 128]
    ]
  },
  "Spa-Francorchamps": {
    length: 7004, splits: [0.31, 0.72],
    vertices: [
      [68, 129], [31, 129], [24, 126, 72], [27, 118], [48, 107],
      [86, 86], [91, 78], [102, 77, 230], [110, 71], [123, 65],
      [218, 20], [228, 19, 141], [232, 26], [243, 24], [254, 32, 165],
      [257, 46], [273, 54], [276, 63, 97], [269, 69], [243, 63],
      [233, 67, 156], [219, 82], [188, 93], [181, 104, 206],
      [184, 119], [197, 125], [218, 126, 129], [221, 115], [233, 113, 157],
      [249, 119], [252, 130, 152], [245, 140], [218, 144], [169, 142],
      [142, 136], [123, 124, 246], [113, 121], [97, 121, 84], [95, 130], [86, 129]
    ]
  },
  "Imola": {
    length: 4909, splits: [0.32, 0.67],
    vertices: [
      [118, 120], [158, 129], [197, 130], [209, 125, 129], [212, 117],
      [228, 118], [242, 113], [270, 88], [278, 85, 164], [281, 75],
      [275, 58], [266, 54, 85], [246, 67], [221, 68],
      [205, 51, 151], [203, 37], [193, 29], [177, 33],
      [154, 58, 178], [149, 71], [138, 76, 114], [132, 68],
      [109, 58], [98, 50], [94, 38, 97], [83, 41], [76, 35],
      [53, 19], [31, 19, 126], [23, 28], [19, 53, 101], [26, 68],
      [61, 91], [76, 107], [92, 115]
    ]
  }
}

const samples = 360

function racingLine({ vertices }: Circuit) {
  const line = [{ x: vertices[0][0], y: vertices[0][1], distance: 0 }]
  const apexes: { distance: number, speed: number }[] = []
  const size = vertices.length
  for (let i = 0; i < size; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(j => vertices[(i + j + size) % size])
    if (b[2]) apexes.push({ distance: line.at(-1)!.distance, speed: b[2] })
    for (let step = 1; step <= 16; step++) {
      const t = step / 16
      const h = t * t * (3 - 2 * t)
      const axis = (k: 0 | 1) => b[k] + (c[k] - b[k]) * h +
        0.32 * t * (1 - t) * ((1 - t) * (c[k] - a[k]) - t * (d[k] - b[k]))
      const x = axis(0)
      const y = axis(1)
      const last = line.at(-1)!
      line.push({ x, y, distance: last.distance + Math.hypot(x - last.x, y - last.y) })
    }
  }
  const spacing = line.at(-1)!.distance / samples
  let cursor = 1
  const points = Array.from({ length: samples }, (_, i) => {
    const distance = i * spacing
    while (line[cursor].distance < distance) cursor++
    const a = line[cursor - 1]
    const b = line[cursor]
    const t = (distance - a.distance) / (b.distance - a.distance)
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
  })
  return { points, apexes: apexes.map(a => ({ ...a, index: Math.round(a.distance / spacing) % samples })) }
}

const tracks = Object.fromEntries(Object.entries(circuits).map(([key, circuit]) => [key, racingLine(circuit)]))

export function simulateLap(build: Build, name: string) {
  const { length, splits } = circuits[name]
  const { points, apexes } = tracks[name]
  const ds = length / samples
  const car = vehicle(build)
  const speeds = Array<number>(samples).fill(320)

  for (const { index, speed } of apexes) {
    speeds[index] = speed * Math.sqrt(car.cornerGrip(speed) / (1.38 * (1 + 0.56 * (speed / 250) ** 2)))
  }
  for (let i = samples * 2 - 1; i >= 0; i--) {
    const next = speeds[(i + 1) % samples]
    const limit = Math.sqrt((next / 3.6) ** 2 + 2 * ds * car.deceleration(next)) * 3.6
    speeds[i % samples] = Math.min(speeds[i % samples], limit)
  }
  for (let i = 0; i < samples * 2; i++) {
    const prev = speeds[(i + samples - 1) % samples]
    const limit = Math.sqrt((prev / 3.6) ** 2 + 2 * ds * car.acceleration(prev)) * 3.6
    speeds[i % samples] = Math.min(speeds[i % samples], limit)
  }

  let elapsed = 0
  const sectors = [0, 0, 0]
  const data = Array.from({ length: samples + 1 }, (_, i) => {
    const distance = i * ds
    const sector = i / samples < splits[0] ? 0 : i / samples < splits[1] ? 1 : 2
    const point = points[i % samples]
    const speed = speeds[i % samples]
    const before = points[(i + samples - 4) % samples]
    const after = points[(i + 4) % samples]
    const a = Math.atan2(point.y - before.y, point.x - before.x)
    const b = Math.atan2(after.y - point.y, after.x - point.x)
    const curvature = Math.atan2(Math.sin(b - a), Math.cos(b - a)) / (4 * ds)
    const grip = car.cornerGrip(speed)
    const lateral = Math.min(grip, Math.abs(curvature) * (speed / 3.6) ** 2 / 9.81)
    const sample = { ...point, speed, distance, elapsed, sector, lateral, downforce: aero(build, speed).total }
    if (i < samples) {
      const time = 7.2 * ds / (speed + speeds[(i + 1) % samples])
      sectors[sector] += time
      elapsed += time
    }
    return sample
  })
  const lateral = data.map(point => point.lateral)
  data.forEach((point, i) => {
    let filtered = 0
    for (let k = -4; k <= 4; k++) {
      filtered += lateral[(i + samples + k) % samples] * (5 - Math.abs(k)) / 25
    }
    point.lateral = Math.min(car.cornerGrip(point.speed), filtered)
  })
  return { data, sectors, length, time: elapsed }
}

export function lapTime(seconds: number) {
  const ms = Math.round(seconds * 1000)
  const rest = ((ms % 60000) / 1000).toFixed(3).padStart(6, "0")
  return `${Math.floor(ms / 60000)}:${rest}`
}
