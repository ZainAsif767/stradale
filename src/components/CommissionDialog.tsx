"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@astryxdesign/core/Button"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog"
import { Stack } from "@astryxdesign/core/Stack"
import { Text } from "@astryxdesign/core/Text"
import { TextArea } from "@astryxdesign/core/TextArea"
import { TextInput } from "@astryxdesign/core/TextInput"
import { validate, type Inquiry, type Issues } from "@/commission/validation"

const empty: Inquiry = { name: "", email: "", brief: "", consent: false }

export function CommissionDialog({ open, onOpenChange, specification }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  specification: string
}) {
  const [form, setForm] = useState(empty)
  const [issues, setIssues] = useState<Issues>({})
  const [state, setState] = useState<"ready" | "sending" | "delivered" | "failed">("ready")
  const sending = state === "sending"
  const remaining = 1500 - specification.length - 2

  function update<K extends keyof Inquiry>(field: K, value: Inquiry[K]) {
    setForm(prev => ({ ...prev, [field]: value }))
    setIssues(prev => ({ ...prev, [field]: undefined }))
    setState("ready")
  }

  function status(field: keyof Inquiry) {
    return issues[field] ? { type: "error" as const, message: issues[field] } : undefined
  }

  function changeOpen(next: boolean) {
    if (sending) return
    if (!next) {
      setState("ready")
      setIssues({})
    }
    onOpenChange(next)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    const inquiry = {
      name: form.name.trim(), email: form.email.trim(), consent: form.consent,
      brief: [specification, form.brief.trim()].filter(Boolean).join("\n\n")
    }
    const errors = validate(inquiry)
    if (errors.brief) errors.brief = `Keep your note within ${remaining} characters.`
    setIssues(errors)
    if (Object.keys(errors).length) return
    setState("sending")
    try {
      const response = await fetch("/api/commission", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inquiry)
      })
      if (!response.ok || !(await response.json()).delivered) {
        setState("failed")
        return
      }
      setState("delivered")
      setForm(empty)
    } catch {
      setState("failed")
    }
  }

  return <Dialog isOpen={open} onOpenChange={changeOpen} purpose="form" width="32rem" maxHeight="90dvh" padding={6}>
    <DialogHeader title={state === "delivered" ? "Request received" : "Request allocation"}
      subtitle="Stradale Tipo 01 · Modena, Italia" onOpenChange={changeOpen} />
    {state === "delivered" ?
      <Stack gap={6}>
        <Text>Your specification and contact details have reached the atelier. We’ll be in touch by email.</Text>
        <Button variant="primary" label="Close" onClick={() => changeOpen(false)} />
      </Stack> :
      <form onSubmit={submit} noValidate>
        <Stack gap={4}>
          <details className="attachment">
            <summary>View attached specification</summary>
            <Text as="p" color="secondary">{specification}</Text>
          </details>
          <TextInput label="Full name" autoComplete="name" value={form.name} isRequired isDisabled={sending}
            status={status("name")} onChange={v => update("name", v)} />
          <TextInput label="Email address" type="email" autoComplete="email" value={form.email} isRequired isDisabled={sending}
            status={status("email")} onChange={v => update("email", v)} />
          <TextArea label="Note to the atelier" value={form.brief} rows={3} isOptional isDisabled={sending}
            htmlMaxLength={remaining} onChange={v => update("brief", v)} status={status("brief")} />
          <CheckboxInput label="I agree to be contacted about this request." value={form.consent} isDisabled={sending}
            onChange={v => update("consent", v)} status={status("consent")} />
          {state === "failed" && <p role="alert">Delivery is unavailable. Your request hasn’t been sent. Please try again later.</p>}
          <Stack direction="horizontal" gap={3} justify="end">
            <Button label="Cancel" variant="ghost" isDisabled={sending} onClick={() => changeOpen(false)} />
            <Button label="Send request" type="submit" variant="primary" isLoading={sending} />
          </Stack>
        </Stack>
      </form>
    }
  </Dialog>
}
