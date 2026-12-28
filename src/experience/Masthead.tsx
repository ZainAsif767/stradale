import { ArrowUpRight, Command, Menu } from "lucide-react"
import { chapters } from "@/content/chapters"
import SoundToggle from "@/audio/SoundToggle"
import { useRuntime } from "@/runtime/createRuntime"

export default function Masthead({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  const runtime = useRuntime()
  return <>
    <header className="masthead">
      <div className="mast-inner">
        <a className="brand" href="#prologue" aria-label="Stradale home">
          <svg width="38" height="26" viewBox="0 0 40 26" aria-hidden="true">
            <path fill="currentColor" d="M40 1H14L3 14h23l-10 5H6l-5 6h25L38 11H15l10-4h10z" />
          </svg>Stradale
        </a>
        <div className="current mono"><span data-key>00</span><span data-name>Prologue</span></div>
        <nav aria-label="Main navigation">
          <button className="index-trigger" aria-label="Chapter index" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K" onClick={() => runtime.show("index")}>
            <Menu className="menu-icon" strokeWidth={1.5} size={21} /><span>Index</span><kbd><Command size={12}/> K</kbd>
          </button>
          <SoundToggle sound={sound} toggle={toggle}/>
          <a href="#commissioning" className="commission-link" aria-label="Commissioning">Commission <ArrowUpRight size={16} /></a>
        </nav>
      </div>
    </header>
    <nav className="progress" aria-label="Chapter progress">
      {chapters.map(({ id, name }, i) => <a href={`#${id}`} key={id} aria-label={`0${i} ${name}`} aria-current={i === 0 ? "step" : undefined}>
        <span>0{i}</span>
      </a>)}
      <i aria-hidden="true"/>
    </nav>
  </>
}
