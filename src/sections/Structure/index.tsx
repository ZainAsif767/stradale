import { structure } from "@/content"
import { Scene } from "./Scene"
import styles from "./Structure.module.css"

export default function Structure() {
  return (
    <section id={structure.id} data-gear={4} aria-labelledby="structure-title" className={styles.structure}>
      <Scene />
    </section>
  )
}
