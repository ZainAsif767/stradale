import { engine } from "@/content"
import { Bay } from "./Bay"
import styles from "./Bay.module.css"

export default function Engine() {
  return (
    <section id={engine.id} data-gear={3} aria-labelledby="engine-title" className={styles.engine}>
      <Bay />
    </section>
  )
}
