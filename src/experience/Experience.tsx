"use client"

import dynamic from "next/dynamic"
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { createEngine } from "@/audio/engine"
import { createRuntime, RuntimeContext, type Overlay } from "@/runtime/createRuntime"
import { frameLoop } from "@/runtime/frameLoop"
import Masthead from "./Masthead"
import ChapterIndex from "./ChapterIndex"
import MaterialDrawer from "./MaterialDrawer"
import CommissionDrawer from "./CommissionDrawer"
import DialogShell from "./DialogShell"

const StageCanvas = dynamic(() => import("@/world/StageCanvas"), { ssr: false })

export default function Experience({ children }: { children: ReactNode }) {
  const [runtime] = useState(createRuntime)
  const ref = useRef(runtime)
  const track = useRef<HTMLElement>(null)
  const [overlay, show] = useState<Overlay>(null)
  const [sound, setSound] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [eligible, setEligible] = useState(false)
  const [ready, setReady] = useState(false)
  const [fault, setFault] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const loaded = useCallback(() => setReady(true), [])
  const enhanced = eligible && !fault && ready

  useLayoutEffect(() => {
    runtime.show = show
    runtime.failed = () => { setFault(true); setReady(false) }
    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const viewport = matchMedia("(min-height: 720px) and (min-width: 350px)")
    function check() {
      setReduced(preference.matches)
      const enable = !preference.matches && viewport.matches
      setEligible(enable)
      if (!enable) setReady(false)
    }
    check()
    preference.addEventListener("change", check)
    viewport.addEventListener("change", check)
    return () => {
      preference.removeEventListener("change", check)
      viewport.removeEventListener("change", check)
      runtime.engine?.close()
      runtime.engine = undefined
    }
  }, [runtime])
  useLayoutEffect(() => frameLoop(runtime, track.current!, enhanced, reduced), [runtime, enhanced, reduced])

  useEffect(() => {
    function keys(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, textarea, select"))) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        show(value => value === "index" ? null : "index")
      }
    }
    window.addEventListener("keydown", keys)
    return () => window.removeEventListener("keydown", keys)
  }, [])
  function jump(index: number) {
    flushSync(() => show(null))
    runtime.navigate(index)
  }
  async function toggle() {
    try {
      runtime.engine ??= createEngine()
      setAudioError(false)
      setSound(!sound)
      await runtime.engine.enable(!sound)
    } catch {
      setSound(false)
      setAudioError(true)
    }
  }
  return <RuntimeContext.Provider value={ref}>
    <a href="#prologue" className="skip">Skip to content</a>
    <Masthead sound={sound} toggle={toggle}/>
    {audioError && <div role="status" className="audio-error">Audio is unavailable on this device.</div>}
    <main ref={track} className={`track${enhanced ? " enhanced" : ""}`}>
      <div className="stage">
        {eligible && !fault && <StageCanvas runtime={runtime} loaded={loaded} />}
        {children}
      </div>
    </main>
    {overlay !== null && <DialogShell key={overlay}>
      {overlay === "index" ? <ChapterIndex sound={sound} toggle={toggle} jump={jump}/> :
        overlay === "inquiry" ? <CommissionDrawer /> : <MaterialDrawer index={overlay} />}
    </DialogShell>}
  </RuntimeContext.Provider>
}
