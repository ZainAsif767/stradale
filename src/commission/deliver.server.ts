import type { Inquiry } from "./validation"

export async function deliver(inquiry: Inquiry) {
  const endpoint = process.env.COMMISSION_ENDPOINT
  const token = process.env.COMMISSION_TOKEN
  if (!endpoint || !token) return false
  try {
    const url = new URL(endpoint)
    if (url.protocol !== "https:") return false
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(inquiry),
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10000)
    })
    return response.ok
  } catch {
    return false
  }
}
