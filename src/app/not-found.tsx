import type { Metadata } from "next"
import Link from "next/link"
import { notFound, site } from "@/content"
import styles from "./not-found.module.css"

export const metadata: Metadata = {
  title: `${notFound.title} | ${site.name}`,
  description: null,
  openGraph: null,
  twitter: null,
}

export default function NotFound() {
  const { photo } = notFound
  return (
    <main id="content" tabIndex={-1} className={styles.page}>
      <div className={styles.photo}>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} fetchPriority="high" />
      </div>
      <div className={styles.message}>
        <p className={styles.code}>
          {notFound.code}
          <span>{notFound.title}</span>
        </p>
        <h1 className={styles.statement}>{notFound.statement}</h1>
        <p className={styles.line}>{notFound.line}</p>
        <Link href={notFound.home.href} className={styles.home}>
          <svg aria-hidden="true" viewBox="0 0 24 10" width="24" height="10">
            <path d="M24 5H1M6 .5 1 5l5 4.5" />
          </svg>
          {notFound.home.label}
        </Link>
      </div>
    </main>
  )
}
