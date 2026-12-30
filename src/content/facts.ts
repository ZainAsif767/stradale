import type { Figure } from "./types"

export const facts = {
  chassis: 1,
  cars: 12,
  cylinders: 12,
  litres: 4,
  gears: 6,
  dialMax: 10000,
  powerPs: 890,
  massKg: 1180,
  downforceKgf: 573,
  downforceAtKmh: 220,
  downforceFrontPercent: 42,
  engine: "4.0 L naturally aspirated V12",
  gearbox: "Six-speed manual",
  paint: "Grigio Titanio Satinato",
} as const

export const powerPerTonne = Math.round((facts.powerPs / facts.massKg) * 1000)

const chassisLabel = (n: number) => String(n).padStart(3, "0")

export const chassisLabels = Array.from({ length: facts.cars }, (_, i) => chassisLabel(i + 1))

export const chassis = chassisLabel(facts.chassis)

export const serial = `${chassis} / ${chassisLabel(facts.cars)}`

export function formatNumber(value: number, decimals = 0) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function figure(value: number, unit: string, caption: string, decimals = 0): Figure {
  return { value, decimals, display: formatNumber(value, decimals), unit, caption }
}

/** The simplified model scales with the square of speed. */
export function downforceAt(kmh: number) {
  return facts.downforceKgf * (kmh / facts.downforceAtKmh) ** 2
}
