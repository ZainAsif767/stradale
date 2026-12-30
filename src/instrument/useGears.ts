import { usePathname } from "next/navigation"
import { type MouseEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { revs } from "@/lib/revs"

// "#top" needs no element: browsers scroll to the start of the page for it.
export const TOP_HREF = "/#top"

/** 0 is reverse: the top of the page. */
export type Position = 0 | 1 | 2 | 3 | 4 | 5 | 6

// Pages without chapters (the 404) have no gear: the lever rests in neutral.
const readGear = () => document.querySelector("[data-gear]") ? revs.get().gear : undefined
const firstGear = () => 1 as const

/** The gear the page is in, and where the lever is: the lever moves first, the page follows. */
export function useGears() {
  // The layout outlives a client navigation, so the path is what prompts a second look at the page.
  usePathname()
  const gear = useSyncExternalStore(revs.subscribe, readGear, firstGear)
  const [chosen, setChosen] = useState<Position>()
  const departure = useRef(0)

  useEffect(() => () => window.clearTimeout(departure.current), [])

  useEffect(() => {
    if (chosen === undefined) return
    const settle = () => setChosen(undefined)
    const arrived = () => {
      const now = revs.get()
      if (chosen === 0 ? now.page < .001 : now.gear === chosen) settle()
    }
    const stopRevs = revs.subscribe(arrived)
    const stopShift = revs.onShift(settle)
    const early = window.setTimeout(arrived, 700)
    const late = window.setTimeout(settle, 4000)
    return () => {
      stopRevs()
      stopShift()
      window.clearTimeout(early)
      window.clearTimeout(late)
    }
  }, [chosen])

  const choose = useCallback((event: MouseEvent, position: Position, id?: string, before?: () => void) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = id ? document.getElementById(id) : document.querySelector<HTMLElement>("main")
    if (!target || !document.querySelector("[data-gear]")) return
    event.preventDefault()
    setChosen(position)
    window.clearTimeout(departure.current)
    departure.current = window.setTimeout(() => {
      before?.()
      const url = id ? `#${id}` : location.pathname + location.search
      if (location.hash !== (id ? url : "")) history.pushState(null, "", url)
      revs.goTo(position)
      // What a native anchor does: the next Tab continues from the chapter.
      if (!target.hasAttribute("tabindex")) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }, before ? 420 : 0)
  }, [])

  return { gear, lever: chosen ?? gear, choose }
}

export type Gears = ReturnType<typeof useGears>
