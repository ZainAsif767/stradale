"use client"

import { useEffect, useRef } from "react"
import { gears, ui } from "@/content"
import { matches, media } from "@/lib/motion"
import { PlateLink } from "@/ui"
import HeaderGate from "./HeaderGate"
import Menu from "./Menu"
import SoundToggle from "./SoundToggle"
import Wordmark from "./Wordmark"
import { type Gears, TOP_HREF } from "./useGears"
import styles from "./Header.module.css"

const TOP = 80
const SLACK = 10

const { id, label } = gears[5]

export default function Header(props: Gears) {
  const root = useRef<HTMLElement>(null)
  const { gear } = props

  useEffect(() => {
    const el = root.current!
    let mark = window.scrollY
    const scrolled = () => {
      const y = window.scrollY
      // While the hero is held nothing passes under the header, so it needs no ground of its own there.
      el.toggleAttribute("data-rolling", y > 8 && !(gear === 1 && matches(media.hero)))
      if (y < TOP) delete el.dataset.away
      else if (y > mark + SLACK) el.dataset.away = ""
      else if (y < mark - SLACK) delete el.dataset.away
      else return
      mark = y
    }
    scrolled()
    window.addEventListener("scroll", scrolled, { passive: true })
    return () => window.removeEventListener("scroll", scrolled)
  }, [gear])

  return (
    <header ref={root} className={styles.header}>
      <a className={styles.home} href={TOP_HREF} onClick={event => props.choose(event, 0)}>
        <Wordmark className={styles.wordmark} />
        <span className="sr-only">, {ui.nav.top}</span>
      </a>
      <div className={styles.gate}><HeaderGate {...props} /></div>
      <div className={styles.controls}>
        <SoundToggle />
        <PlateLink className={styles.commission} href={`/#${id}`} onClick={event => props.choose(event, 6, id)}>
          {label}
        </PlateLink>
        <div className={styles.menu}><Menu {...props} /></div>
      </div>
    </header>
  )
}
