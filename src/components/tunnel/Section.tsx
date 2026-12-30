import { memo } from "react"
import styles from "./Tunnel.module.css"

// The photographic mask and the section share the original Drawing.tsx bodyline.
export const outline = "M111 510L116 506 132 496 132 487 145 446Q135 436 144 426L162 406Q185 367 231 351C265 339 325 346 368 352L389 350 407 338 404 332Q418 322 432 321L435 324Q497 282 528 277C581 264 663 261 729 269Q743 268 755 273C813 284 868 305 901 314L931 312C966 302 1032 301 1091 301Q1109 301 1119 306L1144 317 1136 334 1122 343 1143 350Q1145 362 1129 375L1122 393 1116 441 1141 460 1130 478 1091 490Q1071 520 1045 518L998 518Q981 517 969 503L615 514Q593 541 552 540L514 540Q496 539 488 524L284 525Q250 533 217 520L135 516Q109 514 111 510Z"

function Wheel({ hatch }: { hatch: string }) {
  return (
    <g>
      <circle r="90" fill="var(--stone)" strokeWidth="2" />
      <circle r="87" strokeWidth=".7" />
      <circle r="83" strokeDasharray="1 3" strokeWidth="3.5" />
      <circle r="77" strokeWidth="4" stroke={hatch} />
      <circle r="74" fill="var(--paper)" />
      <circle r="70" strokeWidth=".9" />
      <circle r="57" fill={hatch} strokeWidth=".7" />
      <circle r="51" fill="var(--stone)" />
      <circle r="46" strokeDasharray="2 5" strokeWidth="3" />
      <circle r="36" strokeDasharray="1 4" />
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} transform={`rotate(${i * 72})`} fill="var(--paper)"
          d="M-12 -12L-21 -68H-18L-4 -32Q0 -24 4 -32L18 -68H21L12 -12Z" />
      ))}
      <circle r="16" fill="var(--paper)" />
      <path d="M-6 -10H6L12 0 6 10H-6L-12 0Z" strokeWidth="2" />
      <circle r="5" />
      <path d="M-103 0H103M0 -105V105" strokeDasharray="10 3 2 3" strokeWidth=".7" />
    </g>
  )
}

const Section = memo(function Section({ prefix }: { prefix: string }) {
  const hatch = `url(#${prefix}hatch)`
  return (
    <g fill="none" stroke="var(--carbon)" strokeLinejoin="round" className={styles.section}>
      <defs>
        <pattern id={prefix + "hatch"} width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M0 0V5" stroke="var(--muted)" strokeWidth="1" />
        </pattern>
        <g id={prefix + "wheel"}><Wheel hatch={hatch} /></g>
      </defs>
      <g stroke="var(--muted)" strokeWidth=".7">
        <path d="M111 209V559M1144 209V559M555 259V558M1046 279V558M84 450H1170M84 540H1170" strokeDasharray="12 4 2 4" />
        <path d="M111 225H1144M105 231L117 219M1138 231L1150 219M555 245H1046M549 251L561 239M1040 251L1052 239M555 234V260M1046 234V281" />
        <path d="M90 545H1164V552H90Z" fill={hatch} stroke="none" />
      </g>
      <use href={"#" + prefix + "outline"} fill="var(--paper)" strokeWidth="1.7" />
      <g clipPath={`url(#${prefix}skin)`}>
        <path d="M134 447Q228 467 426 421Q488 335 552 338C654 338 738 352 779 335L819 300M158 418Q253 338 386 351L243 389 284 385 397 351M303 426Q359 393 450 386L432 410Z" />
        <path d="M143 447Q265 468 422 425L371 487Q361 497 308 497L148 500M182 475L173 501M238 467L221 500M278 462L249 499" />
        <path d="M394 350Q492 283 534 279Q598 267 646 281Q677 286 646 343L421 344Z" fill="var(--stone)" />
        <path d="M655 342Q670 277 708 283Q798 288 812 304Q792 340 759 339Z" fill="var(--stone)" />
        <path d="M446 338L511 293 546 283M701 289L791 299 803 309M662 344Q663 365 623 381M814 304L854 361Q861 372 829 436L832 475M685 446L745 502" />
        <path d="M688 323Q704 306 748 319Q758 336 739 337L678 344 675 351 668 350 672 339 695 333Z" fill="var(--muted)" />
        <path d="M839 338Q947 323 923 371Q903 421 871 433L831 442Q901 358 839 338Z" fill={hatch} />
        <path d="M637 443L866 434 990 417M923 378L1132 371M908 314L934 325Q1040 302 1111 338L1143 347M932 311Q1079 294 1116 323L1144 316M1107 337L1115 323 1139 325 1127 340Z" />
        <path d="M459 494Q474 343 557 350Q637 354 639 477M982 475Q981 347 1045 347Q1104 348 1112 452" strokeWidth="2" />
        <path d="M116 507L351 503 472 449 661 445 688 454 903 454 941 446 1114 409 1145 461 1045 499 630 521 133 521Z" fill={hatch} />
        <path d="M184 398Q242 327 381 356L285 358Q219 367 184 398ZM171 416Q224 363 322 361L240 386M202 415Q211 421 264 418L371 369M186 426Q205 436 301 422M152 431L168 411M318 420L348 408L431 395L427 400ZM383 410L436 404" />
        <path d="M412 338L465 314 508 293M496 299Q616 261 655 291M635 342Q663 286 677 284M768 338L799 310 793 300M663 346L831 350M549 335L640 337M924 315Q1070 300 1117 323" strokeWidth=".8" />
        <path d="M843 356L909 349M856 362L910 356M857 368L909 364M856 375L903 371M856 382L899 378" />
        <path d="M454 479L472 424 379 494M616 493L732 490 694 446M830 464L978 449 954 458 843 475 817 477M1119 380L1141 357 1102 369" strokeWidth="1.5" />
      </g>
      <use href={"#" + prefix + "wheel"} transform="translate(555 449) scale(.82 1)" />
      <use href={"#" + prefix + "wheel"} transform="translate(1046 435) scale(.64 .91)" />
      <path d="M111 510L345 503 416 482H644L700 496 778 497 909 478 1115 424 1142 460Q1027 509 770 520L144 516Z" fill="var(--stone)" strokeWidth="1.5" />
      <path d="M115 509L291 507Q424 502 464 489H636L693 502 778 503Q924 492 1115 438L1135 457Q986 508 779 519L147 514Z" fill={hatch} strokeWidth="1.25" />
      <path d="M111 511Q390 515 709 519Q916 518 1141 460L1140 507Q920 544 695 536L111 538Z" fill="var(--red)" opacity=".13" stroke="none" />
      <path d="M876 509Q1005 494 1141 460L1129 478Q1026 510 876 516ZM916 516L1109 485 1095 495 916 520Z" fill="var(--stone)" />
      <path d="M953 510L1129 474M973 514L1105 488M438 497H633L692 510 798 510M198 510H406M941 490L1118 448" />
      <path d="M111 511Q390 515 709 519Q916 518 1141 460" stroke="var(--red)" strokeWidth="3" />
    </g>
  )
})

export default Section
