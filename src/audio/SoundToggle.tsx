export default function SoundToggle({ sound, toggle }: { sound: boolean; toggle: () => void }) {
  return <button className="sound" aria-label={`Audio ${sound ? "On" : "Off"}`} aria-pressed={sound} onClick={toggle}>
    <svg width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M1 8v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4" />
    </svg>
    <span>Audio {sound ? "On" : "Off"}</span>
  </button>
}
