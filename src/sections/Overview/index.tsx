import { overview, ui } from "@/content"
import { ChapterLabel, Plate, Statement } from "@/ui"
import { Pull } from "./Pull"
import styles from "./Overview.module.css"

// Latches, while the HTML is parsed, whether the ignition curtain is up. The first light is pure CSS,
// so it starts when the curtain lifts and never waits for (or flashes at) hydration.
const wait = `(function(el){if(document.querySelector("[data-run]"))el.setAttribute("data-wait","")})(document.currentScript.previousElementSibling)`

const [first, ...rest] = overview.statement.split(" ")
const credits = [overview.serial, overview.engine, overview.gearbox]

export default function Overview() {
  return (
    <section id={overview.id} data-gear={1} aria-labelledby="overview-title" className={styles.overview}>
      <Pull className={styles.stage}>
        <div className={styles.scene}>
          <Plate
            photo={overview.photo}
            priority
            blade
            place={[72, 60]}
            onPhoto={<div className={styles.arch} />}
            className={styles.plate}
          >
            <div className={styles.floor} />
          </Plate>
          <div className={styles.card}>
            <ChapterLabel gear={1} className={styles.label} />
            <Statement as="h1" id="overview-title" light="manual" className={styles.title}>
              <span className="sr-only">
                {overview.brand} {overview.statement}
              </span>
              {/* Drawn from attributes, so the heading's text is the full name, once. */}
              <span className={styles.word} aria-hidden="true">
                <span className={styles.letters} data-text={first} />
              </span>
              <span className={styles.word} aria-hidden="true">
                {/* Bodoni Moda draws its 1 exactly like its l, with no alternate, so the title has its own. */}
                {Array.from(rest.join(" "), (figure, i) =>
                  figure === "1" ? (
                    <span key={i} className={styles.one} />
                  ) : (
                    <span key={i} className={styles.letters} data-text={figure} />
                  )
                )}
              </span>
            </Statement>
            <ul className={styles.credits}>
              {credits.map((credit) => (
                <li key={credit} className="t-mark">
                  {credit}
                </li>
              ))}
            </ul>
          </div>
          <p className={styles.hint} aria-hidden="true">
            <span className={`t-mark ${styles.cue}`}>{ui.scroll.hint}</span>
          </p>
        </div>
        <Statement size="line" light="manual" className={styles.line}>
          {overview.line}
        </Statement>
      </Pull>
      <script dangerouslySetInnerHTML={{ __html: wait }} />
    </section>
  )
}
