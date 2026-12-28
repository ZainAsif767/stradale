export function Stamp() {
  return (
    <header className="stamp">
      <div className="brand">STRADALE</div>
      <h1><span className="sr-only">Tipo 01</span>
      <svg viewBox="0 0 365 55" aria-hidden="true" fill="currentColor">
      <g transform="skewX(-14) translate(14 1)" fillRule="evenodd">
      <path d="M0 0H59V11H37V53H22V11H0ZM65 0H80V53H65ZM89 0H137Q151 0 151 13V22Q151 35 137 35H104V53H89ZM104 11V24H132Q136 24 136 20V15Q136 11 132 11Z"/>
      <path id="oval" d="M173 0H209Q224 0 224 14V39Q224 53 209 53H173Q158 53 158 39V14Q158 0 173 0ZM179 11Q173 11 173 17V36Q173 42 179 42H203Q209 42 209 36V17Q209 11 203 11Z"/>
      <use href="#oval" x="92"/><path d="M322 7L337 0H350V53H335V13L322 18Z"/>
      </g>
      </svg>
      </h1>
      <div className="serial">CHASSIS 001 / 012</div>
    </header>
  )
}
