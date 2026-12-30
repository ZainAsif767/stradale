import { useRef, type InputHTMLAttributes } from "react"

// A native slider can emit input on first contact, before the browser knows
// whether the visitor is scrolling the page. Wait for a tap or horizontal drag.
export function useRange(onValue: (value: number) => void): InputHTMLAttributes<HTMLInputElement> {
  const touch = useRef<{ x: number, y: number, value?: number } | null>(null)
  function commit() {
    if (touch.current?.value !== undefined) onValue(touch.current.value)
    touch.current = null
  }
  return {
    onPointerDown(event) {
      touch.current = event.pointerType === "touch" ? { x: event.clientX, y: event.clientY } : null
    },
    onPointerMove(event) {
      const start = touch.current
      if (start && Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y) + 5) commit()
    },
    onPointerCancel() { touch.current = null },
    onPointerUp: commit,
    onChange(event) {
      const value = event.target.valueAsNumber
      if (touch.current) touch.current.value = value
      else onValue(value)
    },
  }
}
