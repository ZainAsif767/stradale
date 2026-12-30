import Link from "next/link"
import { Arrow, Brand } from "@/components/Primitives"
import { brand, hero, plates } from "@/components/instrument"
import { missing } from "@/components/site"
import styles from "./not-found.module.css"

export const metadata = {
  title: `${missing.title} — ${brand}`,
  description: null,
  openGraph: null,
  twitter: null
}

export default function NotFound() {
  const diffuser = plates[2]
  return (
    <>
      <header className={styles.header}>
        <Link href="/"><Brand /></Link>
        <span className="eyebrow">{hero.serial}</span>
      </header>
      <main id="content" tabIndex={-1} className={styles.page}>
        <div className={styles.message}>
          <p className={styles.code}>{missing.code}</p>
          <h1 className={`display ${styles.title}`}>{missing.title}</h1>
          <Link className="action" href="/">
            <Arrow direction="left" />
            {missing.home}
          </Link>
        </div>
        <div className={styles.photo}>
          <img src={diffuser.src} alt={diffuser.alt} width="1152" height="864" fetchPriority="high" />
        </div>
      </main>
    </>
  )
}
