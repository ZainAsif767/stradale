"use client"

import { useEffect, useRef } from "react"
import { ignition } from "@/lib/ignition"
import { media } from "@/lib/media"
import Dial from "./Dial"
import Wordmark from "./Wordmark"
import styles from "./Ignition.module.css"

const KEY = "stradale:ignition"

// Runs while the HTML is parsed, so the curtain is there on the first paint and never flashes in
// after hydration. The sequence itself is CSS and clears itself even if the bundle never arrives.
const strike = `(function(el){try{
if(sessionStorage.getItem("${KEY}")||matchMedia("${media.reduced}").matches)return;
sessionStorage.setItem("${KEY}","1");el.setAttribute("data-run","")}catch(e){}
})(document.currentScript.previousElementSibling)`

export default function Ignition() {
  const curtain = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = curtain.current!
    const running = el.getAnimations().some(a => a.playState === "running")
    const clear = () => {
      el.removeAttribute("data-run")
      ignition.complete()
    }
    if (!running) {
      clear()
      return
    }
    const ended = (event: AnimationEvent) => event.target === el && clear()
    el.addEventListener("animationend", ended)
    return () => el.removeEventListener("animationend", ended)
  }, [])

  return (
    <>
      <div ref={curtain} className={styles.curtain} aria-hidden="true" suppressHydrationWarning>
        <div className={styles.set}>
          <Dial className={styles.dial} needleClass={styles.needle} />
          <Wordmark className={styles.wordmark} />
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: strike }} />
    </>
  )
}
