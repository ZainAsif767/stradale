import type { Runtime } from "./createRuntime"

export function measure(runtime: Runtime, stage: HTMLElement) {
  const { left, top } = stage.getBoundingClientRect()
  runtime.regions = Array.from(stage.querySelectorAll<HTMLElement>("[data-art]"), art => {
    const box = art.getBoundingClientRect()
    return { x: box.left - left, y: box.top - top, width: box.width, height: box.height }
  })
  runtime.resize?.()
}

export function fits(stage: HTMLElement) {
  const stacked = window.innerWidth < 768
  const panels = stage.querySelectorAll<HTMLElement>(".panel")
  for (const panel of panels) {
    const footer = panel.querySelector<HTMLElement>(".rail")!.getBoundingClientRect()
    const heading = panel.querySelector<HTMLElement>(".title-block")!.getBoundingClientRect()
    const details = panel.querySelector<HTMLElement>(".details")!.getBoundingClientRect()
    const controls = panel.querySelector<HTMLElement>(".lab-controls")?.getBoundingClientRect()
    const grid = panel.querySelector<HTMLElement>(".grid-shell")!.getBoundingClientRect()
    if (heading.top < grid.top - 1 || details.bottom > footer.top + 1 || footer.bottom > window.innerHeight + 1) return false
    if (controls && !stacked && details.bottom > controls.top) return false
    if (stacked && !controls && !panel.classList.contains("panel-5")) {
      const art = panel.querySelector<HTMLElement>(".art")!.getBoundingClientRect()
      if (details.top < art.bottom || heading.bottom > art.top + 1) return false
    }
  }
  return true
}
