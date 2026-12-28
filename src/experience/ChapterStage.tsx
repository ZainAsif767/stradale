"use client"

import { ArrowUpRight, Plus } from "lucide-react"
import { useState, useLayoutEffect } from "react"
import { materials } from "@/content/materials"
import { useRuntime } from "@/runtime/createRuntime"

export function Materials() {
  const runtime = useRuntime()
  const [chosen, setChosen] = useState(runtime.material)
  useLayoutEffect(() => {
    runtime.select = index => {
      runtime.material = index
      runtime.dirty = true
      setChosen(index)
    }
  }, [runtime])
  return <div className="material-list">
    {materials.map(({ name }, index) => <button key={name} aria-pressed={index === chosen} aria-haspopup="dialog"
      onFocus={() => runtime.select(index)} onPointerEnter={() => runtime.select(index)}
      onClick={() => { runtime.select(index); runtime.show(index) }}>
      <i className={`swatch swatch-${index}`} />{name}<Plus size={16} />
    </button>)}
  </div>
}

export function PlatePicker() {
  const runtime = useRuntime()
  const [hover, setHover] = useState(false)
  return <div className="picker" aria-hidden="true" style={{ cursor: hover ? "pointer" : "default" }}
    onPointerMove={event => {
      const index = runtime.pick?.(event.clientX, event.clientY) ?? -1
      if (index >= 0 && index !== runtime.material) runtime.select(index)
      if (hover !== (index >= 0)) setHover(index >= 0)
    }}
    onClick={event => {
      const index = runtime.pick?.(event.clientX, event.clientY) ?? -1
      if (index >= 0) {
        runtime.select(index)
        document.querySelectorAll<HTMLButtonElement>(".material-list button")[index].focus({ preventScroll: true })
        runtime.show(index)
      }
    }}/>
}

export function Invitation() {
  const runtime = useRuntime()
  return <button className="primary" onClick={() => runtime.show("inquiry")} aria-haspopup="dialog">
    Request an allocation <ArrowUpRight size={18} />
  </button>
}
