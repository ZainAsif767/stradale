import type { AnchorHTMLAttributes } from "react"
import { cx } from "../cx"
import styles from "./PlateLink.module.css"

/** A machined plate with an arrow that swings like a needle. */
export function PlateLink({ children, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a className={cx(styles.plate, className)} {...rest}>
      <span className={styles.label}>{children}</span>
      <svg className={styles.dial} viewBox="0 0 28 28" width="28" height="28" aria-hidden>
        <path
          className={styles.ticks}
          d="M22.23 5.77 20.46 7.54M25.09 9.41 22.78 10.37M26 14 23.5 14M25.09 18.59 22.78 17.63M22.23 22.23 20.46 20.46"
        />
        <g className={styles.needle}>
          <path d="M4 14H20M15.5 10 20 14 15.5 18" />
          <circle cx="4" cy="14" r="1.6" />
        </g>
      </svg>
    </a>
  )
}
