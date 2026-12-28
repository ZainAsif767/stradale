import { memo } from "react"

export const DrawingDefinitions = memo(function DrawingDefinitions() {
  return (
    <>
      <path id="bodyline" d="M111 510L116 506 132 496 132 487 145 446Q135 436 144 426L162 406Q185 367 231 351C265 339 325 346 368 352L389 350 407 338 404 332Q418 322 432 321L435 324Q497 282 528 277C581 264 663 261 729 269Q743 268 755 273C813 284 868 305 901 314L931 312C966 302 1032 301 1091 301Q1109 301 1119 306L1144 317 1136 334 1122 343 1143 350Q1145 362 1129 375L1122 393 1116 441 1141 460 1130 478 1091 490Q1071 520 1045 518L998 518Q981 517 969 503L615 514Q593 541 552 540L514 540Q496 539 488 524L284 525Q250 533 217 520L135 516Q109 514 111 510Z"/>
      <clipPath id="skin"><use href="#bodyline"/></clipPath>
      <linearGradient id="beam" gradientTransform="rotate(16 .5 .5)">
      <stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="white" stopOpacity=".23"/><stop offset="1" stopColor="white" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id="pool"><stop stopColor="#b1bac5" stopOpacity=".22"/><stop offset="1" stopColor="#97a1af" stopOpacity="0"/></radialGradient>
      <radialGradient id="shade"><stop/><stop offset=".78" stopOpacity=".74"/><stop offset="1" stopOpacity="0"/></radialGradient>
      <radialGradient id="vignette"><stop offset=".25" stopColor="white"/><stop offset=".55" stopColor="#aaa"/><stop offset=".84" stopColor="#141414"/><stop offset="1"/></radialGradient>
      <mask id="studio" maskUnits="userSpaceOnUse" x="0" width="1280" y="0" height="720"><ellipse cx="780" cy="443" rx="591" ry="252" fill="url(#vignette)"/></mask>
      <linearGradient id="fade" x2="0" y2="1"><stop stopColor="white" stopOpacity=".3"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
      <mask id="mirror"><rect x="0" width="1280" y="520" height="118" fill="url(#fade)"/></mask>
      <filter id="blur"><feGaussianBlur stdDeviation="3 5"/></filter>
      <filter id="glow" x="-10%" width="120%" y="-100%" height="300%"><feGaussianBlur stdDeviation="3.2"/></filter>
      <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V5" stroke="#9baaba" strokeWidth="1"/></pattern>
      <linearGradient id="alloy" x2=".12" y2="1"><stop stopColor="#58616a"/><stop offset=".4" stopColor="#20272f"/><stop offset="1" stopColor="#0d1115"/></linearGradient>
      <linearGradient id="channel" x2="0" y2="1"><stop stopColor="#e8451e" stopOpacity=".38"/><stop offset="1" stopColor="#e8451e" stopOpacity=".025"/></linearGradient>
      <g id="tire">
      <circle r="90" fill="#10151a"/><circle r="84" strokeWidth=".6"/>
      <circle r="77" strokeWidth="4" stroke="url(#hatch)"/><circle r="74"/>
      <circle r="69" strokeWidth=".5"/><circle r="58" fill="url(#hatch)" strokeWidth=".7"/>
      <circle r="51" fill="#14191e"/><circle r="46" strokeDasharray="2 5" strokeWidth="3"/>
      <circle r="36" strokeDasharray="1 4"/><circle r="23" fill="#14191e"/>
      <circle r="16"/><circle r="11" strokeWidth="2"/><circle r="5"/>
      <path d="M-103 0H103M0 -105V105" strokeDasharray="10 3 2 3" strokeWidth=".6"/>
      </g>
    </>
  )
})

export const Cutaway = memo(function Cutaway() {
  return (
    <>
      <g id="construction">
      <path d="M111 249V551M1144 249V551M555 254V570M1046 254V570M84 450H1170M84 540H1170" strokeDasharray="12 4 2 4"/>
      <path d="M111 255H1144M106 260L116 250M1139 260L1149 250M555 560H1046M550 565L560 555M1041 565L1051 555"/>
      <path d="M90 545H1164V552H90Z" fill="url(#hatch)" stroke="none"/>
      </g>
      <g id="draft">
      <use href="#bodyline" fill="url(#alloy)" strokeWidth="1.5"/>
      <g clipPath="url(#skin)">
      <path d="M134 447Q228 467 426 421Q488 335 552 338C654 338 738 352 779 335L819 300M158 418Q253 338 386 351L243 389 284 385 397 351M303 426Q359 393 450 386L432 410Z"/>
      <path d="M143 447Q265 468 422 425L371 487Q361 497 308 497L148 500M182 475L173 501M238 467L221 500M278 462L249 499"/>
      <path d="M394 350Q492 283 534 279Q598 267 646 281Q677 286 646 343L421 344Z" fill="#141b22"/>
      <path d="M655 342Q670 277 708 283Q798 288 812 304Q792 340 759 339Z" fill="#141b22"/>
      <path d="M446 338L511 293 546 283M701 289L791 299 803 309M662 344Q663 365 623 381M814 304L854 361Q861 372 829 436L832 475M685 446L745 502"/>
      <path d="M688 323Q704 306 748 319Q758 336 739 337L678 344 675 351 668 350 672 339 695 333Z" fill="#12161a"/>
      <path d="M839 338Q947 323 923 371Q903 421 871 433L831 442Q901 358 839 338Z" fill="url(#hatch)"/>
      <path d="M637 443L866 434 990 417M923 378L1132 371M908 314L934 325Q1040 302 1111 338L1143 347M932 311Q1079 294 1116 323L1144 316M1107 337L1115 323 1139 325 1127 340Z"/>
      <path d="M459 494Q474 343 557 350Q637 354 639 477M982 475Q981 347 1045 347Q1104 348 1112 452" strokeWidth="2"/>
      <path d="M116 507L351 503 472 449 661 445 688 454 903 454 941 446 1114 409 1145 461 1045 499 630 521 133 521Z" fill="url(#hatch)"/>
      </g>
      <use href="#tire" transform="translate(555 449) scale(.82 1)"/>
      <use href="#tire" transform="translate(1046 435) scale(.64 .91)"/>
      <path d="M111 510L345 503 416 482H644L700 496 778 497 909 478 1115 424 1142 460Q1027 509 770 520L144 516Z" fill="#11171d"/>
      <path d="M115 509L291 507Q424 502 464 489H636L693 502 778 503Q924 492 1115 438L1135 457Q986 508 779 519L147 514Z" fill="url(#hatch)" strokeWidth="1.25"/>
      <path d="M111 511Q390 515 709 519Q916 518 1141 460L1140 507Q920 544 695 536L111 538Z" fill="url(#channel)" stroke="none"/>
      <path d="M111 511Q390 515 709 519Q916 518 1141 460" strokeWidth="2.5"/>
      <path d="M876 509Q1005 494 1141 460L1129 478Q1026 510 876 516ZM916 516L1109 485 1095 495 916 520Z" fill="#252c34"/>
      <path d="M953 510L1129 474M973 514L1105 488M438 497H633L692 510 798 510M198 510H406M941 490L1118 448" strokeWidth=".8"/>
      </g>
    </>
  )
})

export function Ground() {
  return (
    <>
      <ellipse cx="635" cy="524" rx="832" ry="94" fill="url(#pool)"/>
      <g mask="url(#mirror)" filter="url(#blur)"><use href="#lateral" transform="matrix(1 -.06 0 -.84 0 1026)"/></g>
      <ellipse cx="620" cy="517" rx="554" ry="29" fill="url(#shade)" transform="rotate(-1.8 620 517)"/>
      <ellipse cx="544" cy="539" rx="112" ry="7" fill="url(#shade)"/>
      <ellipse cx="1032" cy="518" rx="104" ry="6" fill="url(#shade)"/>
    </>
  )
}

export function Labels({ exterior, interior }: { exterior: number, interior: number }) {
  return (
    <g className="annotations">
      <g opacity={exterior}>
      <path d="M145 509L207 591H317M1077 309L1139 217H1214"/>
      <circle cx="145" cy="509" r="4.5"/><circle cx="1077" cy="309" r="4.5"/>
      <text x="210" y="582">FRONT SPLITTER</text><text x="1142" y="208">REAR WING</text>
      </g>
      <g opacity={interior}>
      <path d="M146 511L186 590H302M726 519L679 590H553M1087 484L1028 382H925"/>
      <circle cx="146" cy="511" r="4.5"/><circle cx="726" cy="519" r="4.5"/><circle cx="1087" cy="484" r="4.5"/>
      <text x="189" y="581">FRONT SPLITTER</text><text x="555" y="581">VENTURI THROAT</text><text x="923" y="373">DIFFUSER</text>
      </g>
    </g>
  )
}
