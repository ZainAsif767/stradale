export type Gear = 1 | 2 | 3 | 4 | 5 | 6

export type ChapterId = "overview" | "airflow" | "engine" | "structure" | "cockpit" | "commission"

export type GearEntry = {
  n: Gear
  id: ChapterId
  ordinal: string
  label: string
}

export type Photo = {
  src: string
  alt: string
  width: number
  height: number
}

export type Figure = {
  value: number
  decimals: number
  display: string
  unit: string
  caption: string
}

/** x and y are percentages of the uncropped photograph, from its top left corner. */
export type Detail = {
  label: string
  text: string
  x: number
  y: number
}

export type Chapter = {
  gear: Gear
  id: ChapterId
  ordinal: string
  caption: string
  statement: string
  line: string
  body?: string
  photo: Photo
  figures: readonly Figure[]
  details: readonly Detail[]
}
