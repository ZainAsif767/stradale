import { useState } from "react"

export function SetupSheet({ sheet }: { sheet: Record<string, string> }) {
  const [message, setMessage] = useState("")
  const [manual, setManual] = useState(false)
  const text = Object.entries(sheet).map(([key, value]) => key + "  " + value).join("\n")
  function download() {
    const file = new Blob([JSON.stringify(sheet, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "stradale-tipo-01-setup.json"
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage("Setup sheet prepared.")
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setManual(false)
      setMessage("Setup text copied.")
    } catch {
      setManual(true)
      setMessage("Clipboard unavailable. Select and copy the text below.")
    }
  }
  return (
    <section className="export">
      <h3>Export setup sheet</h3>
      <div className="actions">
        <button onClick={download}>Download JSON <span aria-hidden="true">↓</span></button>
        <button onClick={copy}>Copy setup text</button>
      </div>
      <p role="status">{message}</p>
      {manual && <textarea aria-label="Setup text" readOnly value={text} onFocus={event => event.target.select()} />}
      <details>
        <summary>Setup sheet preview</summary>
        <dl>{Object.entries(sheet).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
      </details>
    </section>
  )
}

export function CommissionPreview() {
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [note, setNote] = useState("")
  return (
    <section className="commission">
      <h3>Commission preview</h3>
      <p className="small">LOCAL PREVIEW ONLY — NO DATA TRANSMITTED</p>
      <form onChange={() => setCode("")} onSubmit={event => {
        event.preventDefault()
        if (name.trim()) setCode("T01-" + crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8, "0"))
      }}>
        <label>Name<input autoComplete="off" required maxLength={80} pattern=".*\S.*" value={name} onChange={event => setName(event.target.value)} /></label>
        <label>Note<textarea rows={3} maxLength={500} value={note} onChange={event => setNote(event.target.value)} /></label>
        <button type="submit">Generate local preview</button>
        <div role="status">{code && <p>{name.trim()} · <strong>{code}</strong><br />{note}</p>}</div>
      </form>
    </section>
  )
}
