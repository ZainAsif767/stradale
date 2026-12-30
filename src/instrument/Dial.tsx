import type { ReactNode, Ref } from "react"
import { IDLE, REDLINE } from "@/lib/revs"
import { angleOf, polar } from "./needle"
import styles from "./Dial.module.css"

const ticks = Array.from({ length: 51 }, (_, i) => {
  const rpm = i * 200
  const major = i % 5 === 0
  const angle = angleOf(rpm)
  const from = polar(angle, major ? 80 : 86)
  const to = polar(angle, 92)
  return { rpm, major, d: `M${from.x} ${from.y}L${to.x} ${to.y}` }
})

const path = (red: boolean, major: boolean) =>
  ticks.filter(t => t.rpm >= REDLINE === red && t.major === major).map(t => t.d).join("")

const marks = [
  { className: styles.minor, d: path(false, false) },
  { className: styles.major, d: path(false, true) },
  { className: `${styles.minor} ${styles.red}`, d: path(true, false) },
  { className: `${styles.major} ${styles.red}`, d: path(true, true) }
]

const numerals = Array.from({ length: 11 }, (_, n) => ({ n, ...polar(angleOf(n * 1000), 66) }))

const arcFrom = polar(angleOf(REDLINE), 95.4)
const arcTo = polar(angleOf(10000), 95.4)

type Props = {
  needle?: Ref<SVGGElement>
  needleClass?: string
  className?: string
  children?: ReactNode
}

export default function Dial({ needle, needleClass, className, children }: Props) {
  return (
    <svg className={className ? `${styles.dial} ${className}` : styles.dial} viewBox="0 0 200 200" aria-hidden="true">
      <circle className={styles.face} cx="100" cy="100" r="98.5" />
      <g className={styles.marks}>
        {marks.map(mark => <path key={mark.className} {...mark} />)}
        <path className={styles.arc} d={`M${arcFrom.x} ${arcFrom.y}A95.4 95.4 0 0 1 ${arcTo.x} ${arcTo.y}`} />
        {numerals.map(({ n, x, y }) => <text key={n} x={x} y={y} dy=".355em">{n}</text>)}
      </g>
      <g ref={needle} className={needleClass ? `${styles.needle} ${needleClass}` : styles.needle}
        style={needleClass ? undefined : { transform: `rotate(${angleOf(IDLE)}deg)` }}>
        <path d="M98.1 100 99.2 17.5h1.6L101.9 100z" />
      </g>
      <circle className={styles.hub} cx="100" cy="100" r="21" />
      {children}
    </svg>
  )
}
