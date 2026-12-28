import { createContext, useContext, type RefObject } from "react"
import { createModel } from "@/lab/model"
import { createRail, sampleRail } from "./rail"
import type { createEngine } from "@/audio/engine"
import type { Mode } from "@/lab/modes"

export type Overlay = "index" | "inquiry" | number | null
export type Region = { x: number; y: number; width: number; height: number }

export interface Runtime {
  lab: ReturnType<typeof createModel>
  rail: ReturnType<typeof createRail>
  progress: number
  time: number
  material: number
  motion: boolean
  dirty: boolean
  regions: Region[]
  engine?: ReturnType<typeof createEngine>
  advance?: (seconds: number) => void
  resize?: () => void
  navigate: (key: number, focus?: boolean) => void
  lock?: (lock: boolean) => void
  show: (dialog: Overlay) => void
  drive: (mode: Mode) => void
  select: (index: number) => void
  failed: () => void
  pick?: (x: number, y: number) => number
}

const noop = () => undefined

export function createRuntime(): Runtime {
  return {
    lab: createModel(), rail: sampleRail(createRail(), 0), progress: 0, time: 0,
    material: 0, motion: false, dirty: true, regions: [],
    navigate: noop, show: noop, drive: noop, select: noop, failed: noop
  }
}

export const RuntimeContext = createContext<RefObject<Runtime> | null>(null)

export function useRuntime() {
  const ref = useContext(RuntimeContext)
  if (!ref) throw new Error("Missing experience runtime")
  return ref.current
}
