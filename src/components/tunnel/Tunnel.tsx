"use client"

import { memo, useEffect, useId, useRef, useState } from "react"
import type { Build } from "@/engine/physics"
import { airflow, clamp, ease, profile } from "../instrument"
import Section, { outline } from "./Section"
import styles from "./Tunnel.module.css"

interface Props {
  build: Build
  speed: number
  paused: boolean
  cut: number
}

const WIDTH = 1216

// Keep the original 1280×720 plate coordinate system for every layer.
const Surface = memo(function Surface({ prefix }: { prefix: string }) {
  return (
    <>
      <defs>
        <radialGradient id={prefix + "shadow"}>
          <stop stopColor="var(--carbon)" />
          <stop offset=".65" stopColor="var(--carbon)" stopOpacity=".63" />
          <stop offset="1" stopColor="var(--carbon)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g fill={`url(#${prefix}shadow)`}>
        <ellipse cx="632" cy="527" rx="581" ry="44" transform="rotate(-1.2 632 527)" opacity=".25" />
        <ellipse cx="634" cy="523" rx="521" ry="17" transform="rotate(-1.2 634 523)" opacity=".52" />
        <ellipse cx="540" cy="539" rx="106" ry="7" opacity=".76" />
        <ellipse cx="1031" cy="517" rx="95" ry="6" opacity=".63" />
        <ellipse cx="251" cy="528" rx="89" ry="6" opacity=".62" />
      </g>
      <image href={profile} width="1280" height="720" clipPath={`url(#${prefix}skin)`} />
    </>
  )
})

const Flow = memo(function Flow({ build, speed, prefix }: Pick<Props, "build" | "speed"> & { prefix: string }) {
  const strength = clamp((speed - 40) / 280)
  const front = build.splitter - 2
  const rear = build.wing - 8
  const lift = (build.active ? 4 : 0) + strength * 12 + front * .8
  const pitch = 2.1 * rear + lift
  const density = 1.15 - strength * .3

  // Adjacent filaments compress across the canopy and expand in the wake.
  function upper(n: number) {
    const k = n * density
    const start = 453 - 26 * k - front * 3
    const nose = 327 - 13 * k - lift * .6
    const crown = 253 - 6.6 * k - lift
    const deck = 292 - 11 * k - lift
    const tail = 267 - 13.5 * k - pitch
    return `M-60 ${start} C111 ${start} 118 ${nose} 274 ${nose} C450 ${nose} 422 ${crown} 639 ${crown} C798 ${crown} 836 ${deck} 919 ${deck} S1099 ${tail + 15} 1124 ${tail + 10} S1239 ${tail} 1312 ${tail}`
  }

  function lower(n: number) {
    const k = n * density
    const start = 461 + 20 * k + front * 3
    const splitter = 532 + k * 7.6 + lift * .35
    const floor = 548 + k * 5.3 - lift * .1
    const exit = 436 - pitch - strength * 32 + k * 21
    return `M-45 ${start} C91 ${start} 60 ${splitter} 186 ${splitter} C416 ${splitter} 431 ${floor} 624 ${floor} C817 ${floor} 1010 ${floor - 2} 1100 ${floor - 34} S1189 ${exit} 1342 ${exit}`
  }

  return (
    <g fill="none" strokeLinecap="round">
      <defs>
        <linearGradient id={prefix + "mist"} gradientUnits="userSpaceOnUse" x1="20" x2="1236">
          <stop stopColor="var(--carbon)" stopOpacity=".06" />
          <stop offset=".15" stopColor="var(--carbon)" stopOpacity=".68" />
          <stop offset=".52" stopColor="var(--carbon)" />
          <stop offset=".86" stopColor="var(--carbon)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--carbon)" stopOpacity=".07" />
        </linearGradient>
      </defs>
      {[upper, lower].map((path, side) =>
        Array.from({ length: side ? 8 : 12 }, (_, i) => {
          const key = i + side * 12
          const primary = !side && i === 0
          const d = path(i)
          const length = 18 + (key * 7) % 31
          const fade = 1 - i / (side ? 8 : 12)
          return (
            <g key={key} opacity={fade} className={i % 2 ? styles.fine : undefined}>
              <path d={d} stroke={primary ? "var(--red)" : `url(#${prefix}mist)`} strokeWidth={primary ? 1.35 : .88} opacity={primary ? .83 : .31 + strength * .15} />
              <path d={d} className={styles.pulse} style={{ animationDelay: -key * .643 + "s" }}
                stroke={primary ? "var(--red-text)" : "var(--carbon)"} strokeWidth={primary ? 1.7 : 1.1}
                strokeDasharray={`${length} ${320 - length}`} opacity={primary ? .92 : .47} />
            </g>
          )
        })
      )}
    </g>
  )
})

function Labels({ cut }: Pick<Props, "cut">) {
  return (
    <g className={styles.labels}>
      <g>
        <path d="M145 510L214 601" />
        <circle cx="145" cy="510" r="4" />
        <text x="214" y="623">{airflow.splitter}</text>
      </g>
      <g opacity={1 - ease(cut, .03, .11)}>
        <path d="M1080 310L1006 206" />
        <circle cx="1080" cy="310" r="4" />
        <text x="1006" y="194" className={styles.wing}>{airflow.wing}</text>
      </g>
      <g opacity={ease(cut, .42, .52)}>
        <path d="M726 519L659 601" />
        <circle cx="726" cy="519" r="4" />
        <text x="659" y="623">{airflow.throat}</text>
      </g>
      <g opacity={ease(cut, .12, .2)}>
        <path d="M1087 484L1021 601" />
        <circle cx="1087" cy="484" r="4" />
        <text x="1021" y="623">{airflow.diffuser}</text>
      </g>
    </g>
  )
}

export default function Tunnel({ build, speed, paused, cut }: Props) {
  const prefix = useId().replace(/[^A-Za-z0-9]/g, "") + "tunnel"
  const drawing = useRef<SVGSVGElement>(null)
  const [visible, setVisible] = useState(false)
  const edge = WIDTH * (1 - clamp(cut)) + 20

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(drawing.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    // Preserve pulse positions as the driver changes the wind speed.
    for (const animation of drawing.current!.getAnimations({ subtree: true })) {
      animation.updatePlaybackRate(.3 + speed / 185)
    }
  }, [speed, visible])

  return (
    <div className={styles.table}>
      <svg ref={drawing} className={styles.art} viewBox="20 165 1216 476"
        data-moving={visible && !paused && cut < 1}
        role="img" aria-label={cut > 0 ? airflow.cutawayAlt : airflow.profileAlt}>
        <defs>
          <path id={prefix + "outline"} d={outline} />
          <clipPath id={prefix + "skin"}><use href={"#" + prefix + "outline"} /></clipPath>
          <clipPath id={prefix + "photo"}><rect x="20" y="165" width={edge - 20} height="476" /></clipPath>
          <clipPath id={prefix + "section"}><rect x={edge} y="165" width={1236 - edge} height="476" /></clipPath>
        </defs>
        <g clipPath={`url(#${prefix}photo)`}>
          <Surface prefix={prefix} />
          <Flow prefix={prefix} build={build} speed={speed} />
        </g>
        <g clipPath={`url(#${prefix}section)`}>
          <Section prefix={prefix} />
        </g>
        <Labels cut={cut} />
      </svg>
    </div>
  )
}
