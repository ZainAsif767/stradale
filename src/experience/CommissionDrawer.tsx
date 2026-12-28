import { ArrowUpRight, Check } from "lucide-react"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { validate, type Issues } from "@/commission/validation"

export default function CommissionDrawer() {
  const [state, setState] = useState<"idle" | "pending" | "sent" | "error">("idle")
  const [errors, setErrors] = useState<Issues>({})
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current || state === "sent") return
    const form = event.currentTarget
    const data = new FormData(form)
    const inquiry = {
      name: String(data.get("name")).trim(), email: String(data.get("email")).trim(),
      brief: String(data.get("brief")).trim(), consent: data.has("consent")
    }
    const issues = validate(inquiry)
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) {
      setState("idle")
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const controller = new AbortController()
    request.current = controller
    setState("pending")
    try {
      const response = await fetch("/api/commission", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiry), signal: controller.signal
      })
      if (!response.ok || !(await response.json()).delivered) throw new Error()
      setState("sent")
    } catch {
      if (!controller.signal.aborted) setState("error")
    } finally {
      request.current = null
    }
  }

  return <>
    <p className="eyebrow mono">Private allocation</p>
    <h2 tabIndex={-1} id="dialog-title">Commissioning</h2>
    {state !== "sent" && <form noValidate onSubmit={submit}>
      <p>Share your details with the atelier to begin a private conversation.</p>
      <label>Full name
        <input name="name" autoComplete="name" maxLength={100} required aria-invalid={!!errors.name} aria-describedby="name-error" />
        <span id="name-error">{errors.name}</span>
      </label>
      <label>Email address
        <input name="email" type="email" autoComplete="email" maxLength={254} required aria-invalid={!!errors.email} aria-describedby="email-error" />
        <span id="email-error">{errors.email}</span>
      </label>
      <label>Commission brief (optional)
        <textarea name="brief" rows={4} maxLength={1500} aria-invalid={!!errors.brief} aria-describedby="brief-error" />
        <span id="brief-error">{errors.brief}</span>
      </label>
      <label className="consent">
        <input name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby="consent-error" />
        I agree to be contacted by Stradale about this inquiry.
        <span id="consent-error">{errors.consent}</span>
      </label>
      <button disabled={state === "pending"} type="submit" className="primary">{state === "pending" ? "Sending…" : "Submit inquiry"}<ArrowUpRight size={18} /></button>
    </form>}
    <div className="status" role="status" aria-live="polite">
      {state === "sent" && <><Check size={24}/><p>Thank you. The atelier received your inquiry and will be in touch by email.</p></>}
      {state === "error" && <p>We couldn’t deliver your inquiry. Your details are still here. Please try again later.</p>}
    </div>
  </>
}
