import type { CSSProperties, Ref } from "react"
import Image from "next/image"
import type { Photo } from "@/content"
import styles from "./Lamp.module.css"

/** What the lamp may touch, in photo pixels: the cabin, never the daylight behind the glass. */
const cabin = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1152 864" width="1152" height="864">`,
  `<filter id="s" filterUnits="userSpaceOnUse" x="0" y="0" width="1152" height="864"><feGaussianBlur stdDeviation="6"/></filter>`,
  `<path d="M584 158 616 164 614 118 650 74 760 46 950 96 1024 164 1002 330 916 414 860 440 980 640 760 864H0V240L460 200 552 330 560 200Z" fill="#fff" filter="url(#s)"/></svg>`
].join("")
const mask = `url("data:image/svg+xml,${encodeURIComponent(cabin)}")`

/** A pool of light in photo space, placed with --lx and --ly (0..1 of the photograph). It hangs over the dial by default. */
export function Lamp({ photo, at, ref }: { photo: Photo; at?: [number, number]; ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={styles.pool} style={at && ({ "--lx": at[0], "--ly": at[1] } as CSSProperties)} aria-hidden>
      <div className={styles.cabin} style={{ maskImage: mask }}>
        <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes="100vw" draggable={false} className={styles.photo} />
      </div>
    </div>
  )
}
