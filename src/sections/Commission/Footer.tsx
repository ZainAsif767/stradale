import { commission } from "@/content"
import Wordmark from "@/instrument/Wordmark"
import Reverse from "./Reverse"
import styles from "./Footer.module.css"

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Wordmark className={styles.wordmark} />
      <p className="t-mark">{new Date().getFullYear()}</p>
      <p className="t-note">{commission.footer.smallPrint}</p>
      <Reverse />
    </footer>
  )
}
