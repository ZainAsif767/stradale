"use client"

import { useState } from "react"
import { reference, type Build } from "@/engine/physics"
import AirflowStage from "./AirflowStage"
import Engineering from "./Engineering"
import EngineeringBench from "./EngineeringBench"

export default function StradaleInstrument() {
  const [speed, setSpeed] = useState(220)
  const [build, setBuild] = useState<Build>(reference)
  const [imperial, setImperial] = useState(false)
  const settings = { build, speed, setSpeed, imperial }

  return (
    <>
      <AirflowStage {...settings} />
      <Engineering />
      <EngineeringBench {...settings} setBuild={setBuild} setImperial={setImperial} />
    </>
  )
}
