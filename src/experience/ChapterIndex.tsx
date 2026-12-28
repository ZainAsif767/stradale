import { ArrowUpRight, Search } from "lucide-react"
import { useState } from "react"
import { chapters } from "@/content/chapters"
import { materials } from "@/content/materials"
import { modeNames } from "@/lab/modes"
import { useRuntime } from "@/runtime/createRuntime"

export default function ChapterIndex({ sound, toggle, jump }: { sound: boolean; toggle: () => void; jump: (index: number) => void }) {
  const [query, setQuery] = useState("")
  const runtime = useRuntime()
  const items = [
    ...chapters.map((chapter, i) => ({ label: chapter.name, code: "0" + i, action: () => jump(i) })),
    ...modeNames.map(mode => ({ label: mode, code: "Drive", action: () => { runtime.drive(mode); jump(3) } })),
    ...materials.map((material, i) => ({ label: material.name, code: "Atelier", action: () => { runtime.select(i); runtime.show(i) } })),
    { label: sound ? "Turn audio off" : "Turn audio on", code: "Sound", action: () => { toggle(); runtime.show(null) } }
  ].filter(item => (item.code + " " + item.label).toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <p className="eyebrow mono">Stradale</p>
    <h2 tabIndex={-1} id="dialog-title">Index</h2>
    <label className="search"><Search size={18}/><input type="search" value={query} onChange={e => setQuery(e.target.value)}
      placeholder="Search chapters, modes, materials…" aria-label="Search commands"
      onKeyDown={e => { if (e.key === "Enter") items[0]?.action() }} /></label>
    <div className="commands">
      {items.map(({ label, code, action }) =>
        <button key={label} onClick={action}><span className="mono">{code}</span>{label}<ArrowUpRight size={16}/></button>)}
      {!items.length && <p>No matching commands.</p>}
    </div>
  </>
}
