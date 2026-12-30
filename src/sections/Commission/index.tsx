import { commission } from "@/content"
import { ChapterLabel, Statement } from "@/ui"
import BuildPlate from "./BuildPlate"
import LastLook from "./LastLook"
import Run from "./Run"
import styles from "./Commission.module.css"

const [first, ...rest] = commission.statement.split(" ")

export default function Commission() {
  return (
    <section id={commission.id} data-gear={6} className={styles.commission} aria-labelledby="commission-title">
      <div className={styles.scene}>
        <ChapterLabel gear={6} />
        <Statement as="h2" id="commission-title" className={styles.title}>
          {first} <br className={styles.turn} />
          {rest.join(" ")}
        </Statement>
        <Run />
      </div>
      <LastLook />
      <div className={styles.enquiry}>
        <p className="t-body">{commission.body}</p>
        <BuildPlate />
      </div>
    </section>
  )
}
