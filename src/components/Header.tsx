"use client"

import { useEffect, useRef, useState } from "react"
import { Arrow, Brand } from "./Primitives"
import { commission, nav } from "./instrument"
import { navigation } from "./Hero.copy"
import styles from "./Header.module.css"

const destinations = [...nav, commission]

export default function Header() {
  const [active, setActive] = useState<string>(nav[0].href)
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDetailsElement>(null)

  function closeMenu() {
    if (menu.current) menu.current.open = false
  }

  useEffect(() => {
    const bar = header.current!
    const sections = destinations.map(({ href }) => document.querySelector(href))
    let frame = 0

    function observePosition() {
      frame = 0
      const offset = bar.offsetHeight + window.innerHeight * .2
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1
      let current: string = nav[0].href
      sections.forEach((section, i) => {
        if (section && (section.getBoundingClientRect().top <= offset || end)) {
          current = destinations[i].href
        }
      })
      setActive(current)
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(observePosition)
    }

    function outside(event: Event) {
      if (!bar.contains(event.target as Node)) closeMenu()
    }

    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    observePosition()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("hashchange", schedule)
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("hashchange", schedule)
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [])

  return (
    <header className={styles.header} ref={header} onKeyDown={event => {
      if (menu.current?.open && event.key === "Escape") {
        closeMenu()
        menu.current.querySelector("summary")?.focus()
      }
    }}>
      <a className={styles.home} href={nav[0].href} onClick={closeMenu}><Brand /></a>
      <details ref={menu} className={styles.menu}>
        <summary aria-controls="navigation">
          <span className="sr-only">{navigation.open}</span>
          <span className="sr-only">{navigation.close}</span>
        </summary>
      </details>
      <nav id="navigation" className={styles.nav} aria-label={navigation.title}>
        {nav.map(({ label, href }) => (
          <a key={href} href={href} onClick={closeMenu} aria-current={href === active ? "location" : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <a href={commission.href} className={`action ${styles.commission}`} onClick={closeMenu}
        aria-current={active === commission.href ? "location" : undefined}>
        {commission.label}<Arrow size={18} direction="up-right" />
      </a>
    </header>
  )
}
