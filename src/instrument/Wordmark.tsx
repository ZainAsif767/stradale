import { site } from "@/content"
import styles from "./Wordmark.module.css"

export default function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className ? `${styles.wordmark} ${className}` : styles.wordmark}>
      <svg aria-hidden="true" viewBox="0 0 35 16">
        <path d="M8 0h7L7 16H0zm10 0h7l-8 16h-7zm10 0h7l-8 16h-7z" />
      </svg>
      {site.brand}
    </span>
  )
}
