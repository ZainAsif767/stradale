import type { Chapter, Gear, GearEntry } from "./types"

export const gears = [
  { n: 1, id: "overview", ordinal: "Prima", label: "Arrival" },
  { n: 2, id: "airflow", ordinal: "Seconda", label: "Air" },
  { n: 3, id: "engine", ordinal: "Terza", label: "Engine" },
  { n: 4, id: "structure", ordinal: "Quarta", label: "Tub" },
  { n: 5, id: "cockpit", ordinal: "Quinta", label: "Cockpit" },
  { n: 6, id: "commission", ordinal: "Sesta", label: "Commission" },
] as const satisfies readonly GearEntry[]

export function heading(n: Gear): Pick<Chapter, "gear" | "id" | "ordinal" | "caption"> {
  const { id, ordinal, label } = gears[n - 1]
  return { gear: n, id, ordinal, caption: label }
}
