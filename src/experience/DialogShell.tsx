import { X } from "lucide-react"
import { useLayoutEffect, useRef, type ReactNode } from "react"
import { useRuntime } from "@/runtime/createRuntime"

export default function DialogShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const runtime = useRuntime()
  useLayoutEffect(() => {
    const modal = ref.current!
    const opener = document.activeElement
    runtime.lock?.(true)
    document.documentElement.classList.add("locked")
    modal.showModal()
    modal.querySelector("h2")?.focus({ preventScroll: true })
    return () => {
      modal.close()
      document.documentElement.classList.remove("locked")
      runtime.lock?.(false)
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [runtime])
  return <dialog ref={ref} aria-labelledby="dialog-title" data-lenis-prevent
    onCancel={event => { event.preventDefault(); runtime.show(null) }}
    onClick={event => { if (event.target === event.currentTarget) runtime.show(null) }}
    onKeyDown={event => {
      if (event.key === "Escape") {
        event.preventDefault()
        runtime.show(null)
        return
      }
      if (event.key !== "Tab") return
      const items = event.currentTarget.querySelectorAll<HTMLElement>("input, button:enabled, textarea, a[href]")
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement?.id === "dialog-title")) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }}>
    <div className="drawer">
      <button className="close" aria-label="Close" onClick={() => runtime.show(null)}><X strokeWidth={1.4} /></button>
      {children}
    </div>
  </dialog>
}
