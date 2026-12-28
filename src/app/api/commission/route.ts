import { deliver } from "@/commission/deliver.server"
import { parseInquiry, validate } from "@/commission/validation"

const respond = (status: number) => Response.json({ delivered: status === 200 }, {
  status, headers: { "Cache-Control": "no-store" }
})

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return respond(415)
  if (Number(request.headers.get("content-length")) > 16384) return respond(413)
  const reader = request.body?.getReader()
  if (!reader) return respond(400)
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true })
    let raw = ""
    let length = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > 16384) {
        await reader.cancel()
        return respond(413)
      }
      raw += decoder.decode(value, { stream: true })
    }
    const inquiry = parseInquiry(JSON.parse(raw + decoder.decode()))
    if (!inquiry || Object.keys(validate(inquiry)).length) return respond(400)
    return respond(await deliver(inquiry) ? 200 : 503)
  } catch {
    return respond(400)
  }
}
