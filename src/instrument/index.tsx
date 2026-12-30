"use client"

import Header from "./Header"
import Ignition from "./Ignition"
import ShiftCut from "./ShiftCut"
import ShiftLights from "./ShiftLights"
import Tach from "./Tach"
import { useGears } from "./useGears"

export default function Instrument() {
  const gears = useGears()
  const { gear = 1 } = gears
  return (
    <>
      <Ignition />
      <Header {...gears} />
      <ShiftLights gear={gear} />
      <Tach gear={gear} />
      <ShiftCut />
    </>
  )
}
