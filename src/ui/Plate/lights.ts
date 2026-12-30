import { outlines } from "./outlines"

/**
 * One lamp per photograph, drawn in photo pixels like a colourist's power window.
 * Where there is an outline the light stays on the bodywork, so the car is lit and the room is not.
 */
export type Light = {
  outline?: string
  /** x, y, radius, and what is left of the light at that radius */
  lamp: [number, number, number, number]
  /** Free shapes: light on the floor, or the whole window when there is no outline */
  shapes: string
  blur: number
  /** Subject centre, % of the photo */
  focus: [number, number]
  /** Share of the photo width that must stay in frame on narrow screens */
  subject: number
  /** How far the room stays visible around the subject, radii in % of the photo */
  spill: [number, number]
  room: number
  key: number
  /** Contrast of the lit bodywork */
  bite: number
}

const approach: Light = {
  outline: outlines.approach,
  lamp: [640, 450, 470, 0.34],
  shapes: `<ellipse cx="650" cy="588" rx="300" ry="30" opacity=".3" filter="url(#floor)"/>`,
  blur: 2.5,
  focus: [61, 62],
  subject: 0.54,
  spill: [52, 60],
  room: 0.36,
  key: 1.16,
  bite: 1.3
}

const profile: Light = {
  outline: outlines.profile,
  lamp: [430, 380, 800, 0.3],
  shapes: `<ellipse cx="520" cy="566" rx="430" ry="24" opacity=".34" filter="url(#floor)"/>`,
  blur: 0.8,
  focus: [49, 56],
  subject: 0.86,
  spill: [56, 50],
  room: 0.2,
  key: 0.86,
  bite: 1.5
}

const v12: Light = {
  lamp: [640, 340, 560, 0],
  shapes: `<rect width="1280" height="720" fill="url(#lamp)"/>`,
  blur: 0,
  focus: [50, 48],
  subject: 0.56,
  spill: [62, 74],
  room: 0.4,
  key: 1,
  bite: 1.28
}

const monocoque: Light = {
  outline: outlines.monocoque,
  lamp: [720, 400, 660, 0.4],
  shapes: `<ellipse cx="800" cy="650" rx="330" ry="40" opacity=".3" filter="url(#floor)"/>`,
  blur: 2.5,
  focus: [50, 50],
  subject: 0.86,
  spill: [58, 60],
  room: 0.24,
  key: 1.12,
  bite: 1.28
}

const aero: Light = {
  lamp: [720, 520, 640, 0],
  shapes: `<path d="M0 170 110 300 130 440 94 520 100 740 420 806 800 818 1152 850V320L770 310 720 60 520 0H0Z" fill="url(#lamp)" filter="url(#soft)"/>`,
  blur: 6,
  focus: [62, 60],
  subject: 0.56,
  spill: [62, 60],
  room: 0.26,
  key: 1,
  bite: 1.28
}

const cockpit: Light = {
  lamp: [700, 380, 560, 0],
  shapes: `<path d="M584 158 616 164 614 118 650 74 760 46 950 96 1024 164 1002 330 916 414 860 440 980 640 700 864H0V240L460 200 552 330 560 200Z" fill="url(#lamp)" filter="url(#soft)"/>`,
  blur: 5,
  focus: [60, 46],
  subject: 0.56,
  spill: [54, 66],
  room: 0.26,
  key: 1.14,
  bite: 1.28
}

const fallback: Light = {
  lamp: [640, 390, 520, 0],
  shapes: `<rect width="100%" height="100%" fill="url(#lamp)"/>`,
  blur: 0,
  focus: [50, 54],
  subject: 0.7,
  spill: [52, 52],
  room: 0.32,
  key: 1,
  bite: 1.28
}

const lights: Record<string, Light> = {
  "/tipo-01/hero-01-approach.jpg": approach,
  "/tipo-01/hero-02-profile.jpg": profile,
  "/tipo-01/hero-03-v12.jpg": v12,
  "/tipo-01/plate-01-monocoque.jpg": monocoque,
  "/tipo-01/plate-02-aero.jpg": aero,
  "/tipo-01/plate-03-cockpit.jpg": cockpit
}

export const lightFor = (src: string) => lights[src] ?? fallback

export function windowMask({ outline, lamp, shapes, blur }: Light, width: number, height: number) {
  const [x, y, r, rest] = lamp
  const area = `filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"`
  const stop = (at: number, light: number) => `<stop offset="${at}" stop-color="#fff" stop-opacity="${(rest + (1 - rest) * light).toFixed(3)}"/>`
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    `<radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">`,
    stop(0, 1),
    stop(0.35, 0.92),
    stop(0.6, 0.6),
    stop(0.82, 0.2),
    stop(1, 0),
    `</radialGradient>`,
    `<filter id="soft" ${area}><feGaussianBlur stdDeviation="${blur}"/></filter>`,
    `<filter id="floor" ${area}><feGaussianBlur stdDeviation="46 15"/></filter>`,
    `<g fill="#fff">${shapes}`,
    outline ? `<path d="${outline}" fill="url(#lamp)" fill-rule="evenodd" filter="url(#soft)"/>` : "",
    `</g></svg>`
  ].join("")
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
