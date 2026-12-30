import { airflow } from "@/content"
import { Exit } from "./Exit"
import { Tunnel } from "./Tunnel"
import styles from "./Airflow.module.css"

export default function Airflow() {
  return (
    <section id={airflow.id} data-gear={2} aria-labelledby="airflow-title" className={styles.airflow}>
      <Tunnel />
      <Exit />
    </section>
  )
}
