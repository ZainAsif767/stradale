export const brand = "Stradale"
export const hero = {
  title: "Tipo 01",
  serial: "Chassis 001 / 012",
  engine: "4.0 L naturally aspirated V12",
  gearbox: "Six-speed manual",
  link: "Follow the air"
}

export const nav = [
  { label: "Overview", href: "#overview" },
  { label: "Airflow", href: "#airflow" },
  { label: "Engineering", href: "#engineering" },
  { label: "Setup", href: "#setup" }
] as const

export const commission = {
  label: "Commission",
  href: "#commission",
  title: "Commission preview",
  description: "Add your name and a note to prepare a reference for chassis 001.",
  privacy: "Your preview stays in this browser. No enquiry is sent.",
  draft: "Draft an enquiry in your email app",
  mailto: "mailto:?subject=Stradale%20Tipo%2001%20%E2%80%94%20Chassis%20001%2F012&body=I%20would%20like%20to%20discuss%20the%20commission%20dossier%20for%20Tipo%2001%2C%20chassis%20001%2F012."
} as const

export const airflow = {
  title: hero.link,
  description: "The front splitter divides the flow. Under the car, the passage narrows at the Venturi throat and opens out into the rear diffuser.",
  cutaway: "Venturi cutaway",
  caption: "ILLUSTRATIVE ORTHOGRAPHIC CUTAWAY · MATCHED TO TIPO 01 SILHOUETTE",
  primary: "Primary flow",
  velocity: "Velocity field",
  splitter: "Front splitter",
  wing: "Rear wing",
  throat: "Venturi throat",
  diffuser: "Diffuser",
  profileAlt: "Airflow over the Tipo 01 side profile",
  cutawayAlt: "Tipo 01 Venturi throat and diffuser cutaway"
}

export const bench = {
  title: "Chassis setup",
  description: "Start with a factory preset, then adjust the chassis and compare your lap with Pista Active.",
  disclaimer: "A simplified model simulates all performance figures and lap times."
}

export const model = "Illustrative simplified engineering model"
export const gears = ["Reveal", "Flow", "Engineering", "Setup"]
export const stops = [0, 42, 72, 100]
export const approach = "/tipo-01/hero-01-approach.jpg"
export const profile = "/tipo-01/hero-02-profile.jpg"

type Photograph = {
  name: string
  src: string
  alt: string
}

export type Plate = Photograph & {
  title: string
  description: string
  notes: string[]
  targets: [xPercent: number, yPercent: number][]
}

export const plates: Plate[] = [
  {
    name: "Powertrain",
    title: "4.0 L V12",
    src: "/tipo-01/hero-03-v12.jpg",
    alt: "Two rows of silver intake trumpets flank a carbon bridge in the gold-lined V12 engine bay.",
    description: "The mid-mounted V12 draws air through machined velocity stacks. Beneath them, heat has turned the titanium headers blue.",
    notes: ["Billet velocity stacks", "24-karat gold thermal foil", "Heat-blued titanium headers"],
    targets: [[31, 35], [80, 50], [19, 83]]
  },
  {
    name: "Structure",
    title: "Monocoque",
    src: "/tipo-01/plate-01-monocoque.jpg",
    alt: "An exposed carbon tub with a machined double-wishbone suspension assembly.",
    description: "A 2×2 twill weave follows the curves of the carbon-titanium tub. Machined pockets remove weight from the suspension subframe.",
    notes: ["Carbon-titanium tub", "Suspension pushrod", "Machined lightening pockets"],
    targets: [[30, 39], [67, 61], [86, 67]]
  },
  {
    name: "Rear aero",
    title: "Diffuser & exhaust",
    src: "/tipo-01/plate-02-aero.jpg",
    alt: "Four titanium exhaust outlets beside the deep carbon strakes of the rear diffuser.",
    description: "The Venturi diffuser divides the air leaving the floor into channels. Four titanium outlets sit in a carbon shroud just below the wing.",
    notes: ["Carbon diffuser strakes", "Stacked titanium exhausts", "Rear wing pylon"],
    targets: [[39, 71], [58, 58], [72, 29]]
  },
  {
    name: "Cockpit",
    title: "Driver controls",
    src: "/tipo-01/plate-03-cockpit.jpg",
    alt: "A carbon bucket seat beside a manual gear lever and a steering yoke framing a single dial.",
    description: "The yoke frames an analogue tachometer marked to 10,000 rpm. The six-speed manual leaves its machined aluminium linkage in full view.",
    notes: ["Alcantara bucket seat", "Analogue tachometer", "Exposed shift linkage"],
    targets: [[22, 48], [68, 24], [51, 77]]
  }
]

export const gallery: Photograph[] = [
  {
    name: "Approach",
    src: approach,
    alt: "The satin titanium Tipo 01 emerges from a stone arch, its carbon splitter just above the paving."
  },
  {
    name: "Profile",
    src: profile,
    alt: "The Stradale Tipo 01 in profile, with a low canopy, sculpted side intake and rear wing."
  },
  ...plates.map(({ name, src, alt }) => ({ name, src, alt }))
]

export function units(imperial: boolean) {
  return {
    speed: imperial ? "mph" : "km/h",
    force: imperial ? "lbf" : "kgf",
    mass: imperial ? "lb" : "kg",
    distance: imperial ? "ft" : "m",
    velocity: (value: number) => Math.round(value * (imperial ? 0.621371 : 1)),
    weight: (value: number) => value * (imperial ? 2.204623 : 1),
    length: (value: number) => value * (imperial ? 3.28084 : 1)
  }
}

export type Units = ReturnType<typeof units>
export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export function ease(value: number, start: number, end: number) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}
