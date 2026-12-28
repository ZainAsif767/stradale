export interface Inquiry {
  name: string
  email: string
  brief: string
  consent: boolean
}

export type Issues = Partial<Record<keyof Inquiry, string>>

export function parseInquiry(data: unknown): Inquiry | null {
  if (!data || typeof data !== "object") return null
  const { name, email, brief = "", consent } = data as Partial<Inquiry>
  if (typeof name !== "string" || typeof email !== "string" || typeof brief !== "string" || typeof consent !== "boolean") return null
  return { name: name.trim(), email: email.trim(), brief: brief.trim(), consent }
}

export function validate(form: Inquiry): Issues {
  const errors: Issues = {}
  if (!form.name.trim() || form.name.length > 100) errors.name = "Enter your name in 100 characters or fewer."
  if (form.email.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(form.email)) errors.email = "Enter a valid email address."
  if (form.brief.length > 1500) errors.brief = "Keep your brief within 1,500 characters."
  if (!form.consent) errors.consent = "Please agree to be contacted about your inquiry."
  return errors
}
