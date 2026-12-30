/** Streamlines drawn by hand against the profile photograph, in photo pixels (1280 x 720). Nose left, air left to right. */

export type Point = readonly [x: number, y: number]

export type Streamline = {
  points: Point[]
  /** Light at each point, 0 where the air is hidden inside or behind the car */
  light: number[]
  /** Local air speed at each point, 1 = free stream */
  pace: number[]
  /** How loose the line gets downstream, photo px */
  sway: number
  red?: boolean
}

const STEP = 5
const PHOTO_H = 720
const START = -60
const END = 1340

/** Smooth curve through every authored point, evenly sampled. */
function curve(knots: readonly Point[]): Point[] {
  const out: Point[] = []
  for (let i = 0; i < knots.length - 1; i++) {
    const p0 = knots[Math.max(0, i - 1)]
    const p1 = knots[i]
    const p2 = knots[i + 1]
    const p3 = knots[Math.min(knots.length - 1, i + 2)]
    const count = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / STEP))
    // Finite-difference tangents over uneven knots, so close pairs do not make loops.
    const span = p2[0] - p1[0]
    const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * span
    const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * span
    for (let n = 0; n < count; n++) {
      const t = n / count
      const t2 = t * t
      const t3 = t2 * t
      out.push([
        p1[0] + span * t,
        (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[1] + (t3 - t2) * m2
      ])
    }
  }
  out.push(knots[knots.length - 1])
  return out
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Repeatable scatter, so the lines are uneven like smoke but identical on every visit. */
const scatter = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Height at which the air decides: above goes over the car, below goes under. */
const STAGNATION = 437

/** Nose, bonnet, screen, roof, engine cover, wing, then thrown upward by the wing. */
const over = curve([
  [START, STAGNATION],
  [50, 436],
  [104, 431],
  [138, 414],
  [168, 393],
  [206, 362],
  [250, 344],
  [300, 339],
  [360, 341],
  [404, 334],
  [450, 311],
  [500, 285],
  [552, 267],
  [620, 260],
  [700, 261],
  [770, 270],
  [840, 289],
  [900, 302],
  [960, 299],
  [1040, 293],
  [1100, 291],
  [1150, 292],
  [1206, 280],
  [END, 238]
])

/** The body pushes the air aside, and the push fades with distance. REACH > tallest rise, or the lines would cross. */
const REACH = 236

function overLine(distance: number, light: number): Streamline {
  const fade = Math.exp(-distance / REACH)
  return {
    points: over.map(([x, y]) => [x, STAGNATION - distance - (STAGNATION - y) * fade] as const),
    light: over.map(() => light),
    pace: over.map(([, y]) => 1 + ((STAGNATION - y) / 170) * fade * 0.9),
    sway: 5 + distance * 0.02
  }
}

/** Front and rear tyres stand between us and the air under the floor. */
const tyres = [
  { x: 556, y: 449, rx: 77, ry: 93 },
  { x: 1047, y: 437, rx: 58, ry: 82 }
]
const behindTyre = ([x, y]: Point) =>
  tyres.reduce((light, t) => light * smooth(0.97, 1.05, Math.hypot((x - t.x) / t.rx, (y - t.y) / t.ry)), 1)

/** t 0 = against the floor, 1 = against the road. Squeezed at the throat, thrown open by the diffuser. */
function underLine(t: number, light: number, red = false): Streamline {
  const points = curve([
    [START, 494 + 58 * t],
    [40, 498 + 50 * t],
    [106, 514 + 28 * t],
    [190, 523 + 17 * t],
    [340, 527 + 14 * t],
    [490, 526 + 11 * t],
    [630, 517 + 8 * t],
    [780, 510 + 6 * t],
    [930, 505 + 6 * t],
    [1040, 501 + 6 * t],
    [1100, 491 + 10 * t],
    [1150, 468 + 24 * t],
    [1220, 428 + 56 * t],
    [END, 366 + 116 * t]
  ])
  return {
    points,
    light: points.map((p) => light * behindTyre(p)),
    pace: points.map(([x]) => 1 + 1.7 * smooth(140, 700, x) * (1 - smooth(960, 1200, x))),
    sway: 9,
    red
  }
}

type Hand = { through: readonly Point[]; light: number; pace?: number; sway?: number; hidden?: readonly [number, number]; ends?: number }

const byHand: Hand[] = [
  // Over the near wing, along the shoulder, across the rear haunch
  {
    light: 0.62,
    through: [[START, 447], [80, 447], [142, 438], [220, 411], [320, 384], [420, 361], [500, 343], [566, 338], [632, 348], [710, 361], [790, 360], [860, 344], [930, 326], [1020, 317], [1090, 326], [1150, 330], [1210, 312], [END, 262]]
  },
  // Down the door and into the side intake
  {
    light: 0.66,
    pace: 1.3,
    ends: 892,
    through: [[START, 456], [80, 457], [150, 452], [250, 431], [350, 405], [440, 380], [510, 353], [566, 346], [622, 358], [680, 380], [750, 392], [820, 389], [870, 384], [910, 386]]
  },
  // S-duct: in through the grille, out of the bonnet, up over the screen
  {
    light: 0.8,
    pace: 1.25,
    hidden: [176, 282],
    through: [[START, 466], [80, 468], [140, 470], [180, 466], [230, 418], [282, 370], [330, 346], [400, 326], [460, 298], [520, 270], [600, 251], [700, 249], [800, 266], [900, 288], [1000, 285], [1100, 278], [1200, 262], [END, 222]]
  },
  {
    light: 0.7,
    pace: 1.25,
    hidden: [190, 384],
    through: [[START, 476], [80, 479], [140, 482], [196, 478], [290, 420], [384, 368], [430, 344], [490, 310], [560, 282], [640, 273], [720, 275], [800, 289], [880, 308], [940, 317], [1060, 318], [1130, 322], [1200, 300], [END, 258]]
  },
  // Past the corner of the bumper and along the flank
  {
    light: 0.42,
    sway: 12,
    through: [[START, 487], [90, 490], [200, 492], [320, 484], [420, 462], [500, 440], [580, 428], [660, 430], [760, 440], [860, 444], [950, 430], [1040, 404], [1110, 388], [1180, 376], [END, 326]]
  },
  // Low, across the road in front of the wheels
  { light: 0.3, sway: 4, through: [[START, 566], [200, 566], [420, 566], [560, 564], [760, 552], [1000, 540], [1150, 532], [END, 512]] }
]

function handLine({ through, light, pace = 1.15, sway = 8, hidden, ends }: Hand): Streamline {
  const points = curve(through)
  return {
    points,
    light: points.map(([x]) => {
      const inside = hidden ? smooth(hidden[0] - 16, hidden[0], x) * (1 - smooth(hidden[1], hidden[1] + 24, x)) : 0
      return light * (1 - inside) * (ends ? 1 - smooth(ends - 50, ends, x) : 1)
    }),
    pace: points.map(() => pace),
    sway
  }
}

/**
 * @param scale CSS px per photo px. Small screens get fewer lines, never thinner gaps.
 * @param ceiling Highest visible photo y (negative when the plate is taller than the photo).
 * @param floor Lowest visible photo y. Below the photo the same air is only a sheen on the road.
 */
export function streamlines(scale: number, ceiling: number, floor: number): Streamline[] {
  const small = scale < 0.75
  const faint = small ? 0.26 : 0.1
  const lines: Streamline[] = []
  // The nearest line keeps clear of the bodywork, so it never thickens the car's own edge.
  let distance = 9
  for (let n = 0; distance < STAGNATION - ceiling + 60; n++) {
    lines.push(overLine(distance, (0.45 + 0.55 * scatter(n)) * (faint + (1 - faint) * Math.exp(-distance / 120))))
    distance += Math.max(8.5, 5.4 / scale) * (1 + n * 0.15) * (0.75 + 0.5 * scatter(n + 40))
  }
  const under = small ? 4 : 7
  for (let n = 0; n < under; n++) lines.push(underLine(n / (under - 1), 0.5 + 0.35 * scatter(n + 9)))
  byHand.forEach((hand, n) => (!small || n !== 1) && lines.push(handLine(hand)))
  for (let y = 640, n = 0; floor > PHOTO_H * 1.25 && y < floor; n++, y += 34 + n * 9)
    lines.push(handLine({ light: 0.22 * Math.exp(-n / 5) * (0.5 + 0.5 * scatter(n + 70)), sway: 4, through: [[START, y + 6], [300, y + 8], [640, y + 4], [980, y - 6], [END, y - 16]] }))
  lines.push(underLine(0.36, 1, true))
  return lines
}
