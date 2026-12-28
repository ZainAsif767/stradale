import { type Build } from "@/engine/physics"
import { approach, ease } from "./instrument"
import { Stream } from "./Streamlines"

export default function Approach({ p, speed, build }: { p: number, speed: number, build: Build }) {
  const emergence = ease(p, 0, 10)
  const track = ease(p, 4, 28)
  const zoom = 1.64 - .21 * track
  const lift = 8 + (speed - 40) * .066 + build.splitter + (build.active ? 3 : 0)
  const trail = 392 - build.wing * 3
  const x = 640 - track * 32
  const y = 402 + track * 8
  const toX = (point: number) => x + zoom * (point - 778)
  const toY = (point: number) => y + zoom * (point - 449)
  const rise = ease(p, 9, 12) * (1 - ease(p, 23, 25))

  return (
    <>
      <defs>
        <path id="nose" d="M467 529L480 519Q483 475 489 465L513 431Q546 387 650 398L660 392Q644 382 675 375L679 377Q716 352 756 343Q799 332 856 334L875 332L887 334Q937 337 988 361L1095 363L1094 507L1067 508L864 537Q852 573 798 565L780 556Q666 572 512 547Q463 536 467 529Z" />
        <clipPath id="outline"><use href="#nose" /></clipPath>
        <linearGradient id="tail">
          <stop stopColor="white" /><stop offset=".68" stopColor="white" />
          <stop offset=".91" stopColor="#666" /><stop offset="1" />
        </linearGradient>
        <mask id="aperture" maskUnits="userSpaceOnUse" x="450" y="320" width="645" height="260">
          <rect x="450" y="320" width="645" height="260" fill="url(#tail)" />
        </mask>
        <image id="front-photo" href={approach} width="1280" height="720" />
        <linearGradient id="return" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".34" /><stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="return-fade" maskUnits="userSpaceOnUse" x="435" y="552" width="654" height="72">
          <rect x="435" y="552" width="654" height="72" fill="url(#return)" />
        </mask>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${zoom}) translate(-778 -449)`}>
        <ellipse cx="765" cy="554" rx="525" ry="64" fill="url(#pool)" />
        <use href="#front-photo" opacity={.12 + emergence * .12} mask="url(#studio)" />
        <g mask="url(#return-fade)" filter="url(#blur)">
          <g transform="translate(0 1135) scale(1 -1)" clipPath="url(#outline)">
            <use href="#front-photo" />
          </g>
        </g>
        <ellipse cx="774" cy="543" rx="364" ry="37" fill="url(#shade)" transform="rotate(-2 774 543)" />
        <ellipse cx="806" cy="564" rx="95" ry="7" fill="url(#shade)" />
        <g mask="url(#aperture)">
          <g clipPath="url(#outline)">
            <use href="#front-photo" opacity={.91 + .09 * emergence} />
            <rect x={668 + 690 * ease(p, 0, 23)} y="318" width="99" height="250" fill="url(#beam)" transform="skewX(-24)" />
          </g>
          <use href="#nose" fill="none" stroke="#d6e2ed" strokeWidth=".7" opacity={.46 * (1 - emergence)} />
        </g>
        <g opacity={1 - .5 * rise}>
          <Stream id="approach-flow" roof path={`M-1600 ${466-lift} H280 C433 ${466-lift} 451 ${395-lift} 564 ${391-lift} S717 ${327-lift} 839 ${327-lift} S981 ${trail-lift} 1178 ${trail-lift} H2700`} />
        </g>
      </g>
      <g className="annotations front-labels" opacity={rise}>
        <path d={`M${toX(582)} ${toY(431)} L272 227H144 M${toX(715)} ${toY(467)} L624 607H804 M${toX(490)} ${toY(530)} L112 602H357`} />
        <circle cx={toX(582)} cy={toY(431)} r="4.5" />
        <circle cx={toX(715)} cy={toY(467)} r="4.5" />
        <circle cx={toX(490)} cy={toY(530)} r="4.5" />
        <text x="144" y="218">S-DUCT HOOD VENT</text>
        <text x="626" y="598">RECESSED LED PROJECTORS</text>
        <text x="119" y="593">CARBON FRONT SPLITTER ENDPLATES</text>
      </g>
    </>
  )
}
