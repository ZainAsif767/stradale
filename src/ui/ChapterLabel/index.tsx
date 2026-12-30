import { gears } from "@/content"
import { cx } from "../cx"
import styles from "./ChapterLabel.module.css"

type Props = {
  gear: 1 | 2 | 3 | 4 | 5 | 6
  className?: string
}

export function ChapterLabel({ gear, className }: Props) {
  const entry = gears.find(({ n }) => n === gear)
  if (!entry) return null
  return (
    <p className={cx(styles.label, className)}>
      <span className={styles.numeral}>{gear}</span>
      <span className={styles.lever} aria-hidden />
      <span className={styles.ordinal} lang="it">
        {entry.ordinal}
      </span>
      <span className={styles.caption}>{entry.label}</span>
    </p>
  )
}
