"use client"

import { type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react"
import { gears, ui } from "@/content"
import Gate from "./Gate"
import GearLinks from "./GearLinks"
import type { Gears, Position } from "./useGears"
import styles from "./HeaderGate.module.css"

const compact = { pitch: 24, reach: 13, slot: 5, knob: 5.5, pad: 7 }
const full = { pitch: 124, reach: 42, slot: 17, knob: 15, pad: 18 }

/** At rest a small gate in the header; hover, focus or a tap opens the same gate with its engravings. */
export default function HeaderGate({ gear, lever, choose }: Gears) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const timer = useRef(0)
  const pointer = useRef("")

  function set(next: boolean, after = 0) {
    window.clearTimeout(timer.current)
    if (after) timer.current = window.setTimeout(() => setOpen(next), after)
    else setOpen(next)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      if (root.current?.contains(document.activeElement)) button.current?.focus()
      setOpen(false)
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  function onChoose(event: MouseEvent, position: Position, id?: string) {
    choose(event, position, id)
    if (event.defaultPrevented) set(false, 650)
  }

  const hover = (next: boolean, after: number) => (event: PointerEvent) => {
    if (event.pointerType === "mouse") set(next, after)
  }
  const current = gear && gears[gear - 1]

  return (
    <nav ref={root} className={styles.nav} aria-label={ui.nav.label} data-open={open || undefined}
      onPointerEnter={hover(true, 60)} onPointerLeave={hover(false, 180)}>
      <button ref={button} type="button" className={styles.compact} aria-expanded={open} aria-controls="gear-gate"
        onPointerDown={event => { pointer.current = event.pointerType }}
        onFocus={event => event.currentTarget.matches(":focus-visible") && !pointer.current && set(true)}
        onBlur={() => { pointer.current = "" }}
        onClick={event => {
          set(event.detail > 0 && pointer.current === "mouse" ? true : !open)
          pointer.current = ""
        }}>
        <span className="sr-only">
          {open ? ui.nav.close : ui.nav.open}{current && `. ${ui.nav.current}: ${current.n} ${current.ordinal}, ${current.label}`}
        </span>
        <Gate shape={compact} position={lever} />
      </button>
      <div id="gear-gate" className={styles.panel}>
        <Gate className={styles.gate} shape={full} position={lever} />
        <GearLinks className={styles.links} gear={gear} onChoose={onChoose} />
      </div>
    </nav>
  )
}
