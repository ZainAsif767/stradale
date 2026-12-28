"use client"

import { Component, type ReactNode, useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { ACESFilmicToneMapping, SRGBColorSpace } from "three"
import type { Runtime } from "@/runtime/createRuntime"
import WorldDirector from "./WorldDirector"

class Guard extends Component<{ children: ReactNode; fail: () => void }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  componentDidCatch() { this.props.fail() }
  render() { return this.state.error ? null : this.props.children }
}

export default function StageCanvas({ runtime, loaded }: { runtime: Runtime; loaded: () => void }) {
  const [supported, setSupported] = useState(false)
  useEffect(() => {
    const test = document.createElement("canvas").getContext("webgl2")
    if (test) {
      test.getExtension("WEBGL_lose_context")?.loseContext()
      setSupported(true)
    } else runtime.failed()
  }, [runtime])
  if (!supported) return null
  return <div className="world" aria-hidden="true">
    <Guard fail={runtime.failed}>
      <Canvas dpr={[1, 2]} frameloop="never" gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping
          gl.toneMappingExposure = 1
          gl.outputColorSpace = SRGBColorSpace
          gl.debug.onShaderError = (context, program, vertex, fragment) => {
            console.error(context.getProgramInfoLog(program), context.getShaderInfoLog(vertex), context.getShaderInfoLog(fragment))
            runtime.failed()
          }
        }}>
        <WorldDirector runtime={runtime} loaded={loaded} />
      </Canvas>
    </Guard>
  </div>
}
