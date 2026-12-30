import { useState } from "react"
import { Arrow, Brand } from "./Primitives"
import { commission, nav } from "./instrument"
import { preview, sheetCopy } from "./EngineeringBench.copy"
import styles from "./EngineeringBench.module.css"

export function SetupSheet({ sheet }: { sheet: Record<string, string> }) {
  const [message, setMessage] = useState("")
  const [manual, setManual] = useState(false)
  const text = Object.entries(sheet).map(([key, value]) => key + "  " + value).join("\n")
  function download() {
    const file = new Blob([JSON.stringify(sheet, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(file)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = sheetCopy.file
    anchor.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(sheetCopy.prepared)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setManual(false)
      setMessage(sheetCopy.copied)
    } catch {
      setManual(true)
      setMessage(sheetCopy.manual)
    }
  }

  return (
    <section className={styles.sheet}>
      <div className={`${styles.actions} ${styles.interactive}`}>
        <h3>{sheetCopy.title}</h3>
        <button className="action" onClick={download}>{sheetCopy.download}<Arrow direction="down" /></button>
        <button className={styles.copy} onClick={copy}>
          {sheetCopy.copy}
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" fill="none" strokeWidth="1.35" aria-hidden="true">
            <path d="M6 6h10v10H6zM12 4V2H2v10h2" />
          </svg>
        </button>
      </div>
      <p role="status">{message}</p>
      {manual && <textarea aria-label={sheetCopy.text} readOnly rows={6} value={text} onFocus={event => event.target.select()} />}
      <details>
        <summary>{sheetCopy.preview}<span aria-hidden="true" /></summary>
        <dl>
          {Object.entries(sheet).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
        </dl>
      </details>
    </section>
  )
}

export function CommissionPreview() {
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [note, setNote] = useState("")

  return (
    <>
      <section id="commission" aria-labelledby="commission-title" className={styles.commission}>
        <header className="align-in">
          <p className={`eyebrow ${styles.chapter}`}><span>{preview.chapter}</span><span>/</span>{commission.label}</p>
          <h2 className="display" id="commission-title">{commission.title}</h2>
          <p className={`${styles.intro} ${styles.interactive}`}>{commission.description}</p>
          <noscript><p className={styles.intro}>{preview.static}</p></noscript>
        </header>
        <form className={styles.interactive} onChange={() => setCode("")} onSubmit={event => {
          event.preventDefault()
          if (name.trim()) setCode("T01-" + crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase().padStart(8, "0"))
        }}>
          <label htmlFor="commission-name">{preview.name}</label>
          <input id="commission-name" autoComplete="off" required maxLength={80} pattern=".*\S.*" value={name} onChange={event => setName(event.target.value)} />
          <label htmlFor="commission-note">{preview.note}</label>
          <textarea id="commission-note" rows={3} maxLength={500} value={note} onChange={event => setNote(event.target.value)} />
          <p>{commission.privacy}</p>
          <button className="action" type="submit">{preview.submit}<Arrow /></button>
          <div role="status">
            {code && <div className={styles.reference}>
              <strong>{code}</strong>
              <p>{name.trim()}</p>
              {note && <p>{note}</p>}
            </div>}
          </div>
        </form>
        <a className={styles.draft} href={commission.mailto}>{commission.draft}<Arrow direction="up-right" size={18} /></a>
      </section>
      <footer className={styles.footer}>
        <Brand />
        <a href={nav[0].href}>{preview.top}<span className="round"><Arrow direction="up" /></span></a>
      </footer>
    </>
  )
}
