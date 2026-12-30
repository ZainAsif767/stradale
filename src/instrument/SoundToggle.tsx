"use client"

import { useSyncExternalStore } from "react"
import { ui } from "@/content"
import { sound } from "./sound"
import styles from "./SoundToggle.module.css"

const silent = () => false

export default function SoundToggle() {
  const on = useSyncExternalStore(sound.subscribe, sound.on, silent)
  return (
    <button type="button" className={styles.toggle} aria-pressed={on} onClick={() => sound.toggle()}>
      <svg viewBox="0 0 20 12" aria-hidden="true">
        <path className={styles.wave} d="M0 6h3l1.6-4 2.6 8 2.6-9 2.6 10 2.6-8L16.6 6H20" />
        <path className={styles.flat} d="M0 6h20" />
      </svg>
      <span>{ui.sound.name} {ui.sound.states[on ? "on" : "off"]}</span>
    </button>
  )
}
