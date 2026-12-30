"use client"

import { type CSSProperties, type FormEvent, type MouseEvent, useCallback, useEffect, useRef, useState } from "react"
import { commission, serial, site } from "@/content"
import { gsap, media, useGSAP } from "@/lib/motion"
import { PlateLink } from "@/ui"
import styles from "./BuildPlate.module.css"

const { form: copy, mailto } = commission
const [chassis, cars] = serial.split(" / ")
const screws = [18, 71, 132, 100]

/** Width in monospace cells: scripts outside the font fall back to glyphs nearly twice as wide. */
const cells = (text: string) => Array.from(text).reduce((sum, char) => sum + (char > "\u10ff" ? 1.75 : 1), 0)

export default function BuildPlate() {
  const plate = useRef<HTMLFormElement>(null)
  const sheen = useRef<HTMLDivElement>(null)
  const link = useRef<HTMLDivElement>(null)
  const [enquiry, setEnquiry] = useState({ name: "", note: "" })

  const read = useCallback(() => {
    const data = new FormData(plate.current!)
    setEnquiry({ name: String(data.get("name") ?? ""), note: String(data.get("note") ?? "") })
  }, [])

  // Browsers restore or autofill fields before React is listening.
  useEffect(read, [read])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(media.motion, () => {
        gsap.fromTo(
          sheen.current,
          { xPercent: -60 },
          { xPercent: 160, ease: "none", scrollTrigger: { trigger: plate.current, start: "top bottom", end: "bottom top", scrub: true } }
        )
      })
    },
    { scope: plate }
  )

  const check = (event: MouseEvent) => {
    if (!plate.current!.reportValidity()) event.preventDefault()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    link.current?.querySelector("a")?.click()
  }

  const name = enquiry.name.trim()
  const letters = Array.from(name)

  return (
    <form
      ref={plate}
      className={styles.plate}
      aria-label={commission.caption}
      action={mailto()}
      method="post"
      encType="text/plain"
      onInput={read}
      onSubmit={submit}
    >
      <div className={styles.face} aria-hidden>
        <div ref={sheen} className={styles.sheen} />
        {screws.map((angle) => (
          <svg key={angle} className={styles.screw} viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="6.25" />
            <path d="M2 7H12" transform={`rotate(${angle} 7 7)`} />
          </svg>
        ))}
      </div>

      <div className={styles.stamped} aria-hidden>
        <p className={styles.model}>
          <span>{site.brand}</span>
          <span>{site.model}</span>
        </p>
        <p className={styles.serial}>
          {chassis}
          <span>/ {cars}</span>
        </p>
        {name ? (
          <p className={styles.engraved} style={{ "--cells": cells(name) } as CSSProperties}>
            <span dir="auto">
              {letters.slice(0, -1).join("")}
              <span key={letters.length} className={styles.struck}>
                {letters.at(-1)}
              </span>
            </span>
          </p>
        ) : (
          <p className={styles.engraved} data-blank>
            {copy.name.label}
          </p>
        )}
      </div>

      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="enquiry-name">{copy.name.label}</label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            spellCheck={false}
            maxLength={60}
            pattern=".*\S.*"
            required
          />
        </div>
        <div className={styles.field}>
          <label htmlFor="enquiry-note">{copy.note.label}</label>
          <textarea id="enquiry-note" name="note" rows={3} maxLength={1000} autoComplete="off" data-lenis-prevent />
        </div>
        <div ref={link} className={styles.send}>
          <PlateLink href={mailto(enquiry)} onClick={check}>
            {copy.submit}
          </PlateLink>
          <p className="t-note">{copy.privacy}</p>
        </div>
      </div>
    </form>
  )
}
