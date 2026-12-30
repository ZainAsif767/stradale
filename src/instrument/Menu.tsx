"use client"

import { type KeyboardEvent, type MouseEvent, useEffect, useRef } from "react"
import { gears, ui } from "@/content"
import { media } from "@/lib/media"
import { lockScroll } from "@/lib/scroll"
import Gate from "./Gate"
import GearLinks from "./GearLinks"
import SoundToggle from "./SoundToggle"
import Wordmark from "./Wordmark"
import type { Gears, Position } from "./useGears"
import styles from "./Menu.module.css"

const button = { pitch: 9, reach: 7, slot: 1.4, knob: 3.3, pad: 4 }
const full = { pitch: 90, reach: 76, slot: 18, knob: 17, pad: 20 }

export default function Menu({ gear, lever, choose }: Gears) {
  const dialog = useRef<HTMLDialogElement>(null)
  const release = useRef<() => void>(null)

  useEffect(() => {
    const el = dialog.current!
    const wide = window.matchMedia(media.desktop)
    const grow = () => wide.matches && el.close()
    wide.addEventListener("change", grow)
    return () => {
      wide.removeEventListener("change", grow)
      release.current?.()
      release.current = null
    }
  }, [])

  function open() {
    dialog.current!.showModal()
    release.current?.()
    release.current = lockScroll()
  }

  function closed() {
    release.current?.()
    release.current = null
  }

  function close() {
    dialog.current!.close()
    // The close event is queued, and the page must be free again before it can be driven anywhere.
    closed()
  }

  function onChoose(event: MouseEvent, position: Position, id?: string) {
    choose(event, position, id, close)
  }

  function wrap(event: KeyboardEvent) {
    if (event.key !== "Tab") return
    const stops = dialog.current!.querySelectorAll<HTMLElement>("a, button")
    const edge = event.shiftKey ? stops[0] : stops[stops.length - 1]
    if (document.activeElement !== edge) return
    event.preventDefault()
    const next = event.shiftKey ? stops[stops.length - 1] : stops[0]
    next.focus()
  }

  const current = gear && gears[gear - 1]

  return (
    <>
      <button type="button" className={styles.open} aria-haspopup="dialog" onClick={open}>
        <span className="sr-only">{ui.nav.open}{current && `. ${ui.nav.current}: ${current.n} ${current.ordinal}, ${current.label}`}</span>
        <Gate shape={button} position={lever} />
      </button>
      <dialog ref={dialog} className={styles.menu} aria-label={ui.nav.label} data-lenis-prevent onClose={closed} onKeyDown={wrap}>
        <div className={styles.bar}>
          <Wordmark className={styles.wordmark} />
          <button type="button" className={styles.close} onClick={close}>
            <span className="sr-only">{ui.nav.close}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4 20 20M20 4 4 20" /></svg>
          </button>
        </div>
        <nav className={styles.nav} aria-label={ui.nav.label}>
          <Gate className={styles.gate} shape={full} position={lever} />
          <GearLinks className={styles.links} gear={gear} onChoose={onChoose} />
        </nav>
        <div className={styles.foot}><SoundToggle /></div>
      </dialog>
    </>
  )
}
