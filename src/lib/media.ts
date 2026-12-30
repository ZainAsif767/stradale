const motion = "(prefers-reduced-motion: no-preference)"
const scrolled = `(scripting: enabled) and ${motion}`
const room = "(min-width: 1024px) and (min-height: 600px) and (min-aspect-ratio: 5/4)"

/**
 * Every media query the scripts use. The last five decide a layout, so a stylesheet repeats each one:
 * change both together, or the script will drive a layout that is not there.
 */
export const media = {
  desktop: "(min-width: 1024px)",
  hover: "(hover: hover) and (pointer: fine)",
  reduced: "(prefers-reduced-motion: reduce)",
  motion,
  /** Overview.module.css: the hero holds the screen. */
  hero: scrolled,
  /** Tunnel.module.css: the wind tunnel holds the screen. */
  tunnel: `${scrolled} and (min-height: 480px)`,
  /** Bay.module.css and Power.module.css: on tall narrow screens the notes pass under the held engine. */
  passing: `(max-width: 1023.98px) and (min-height: 560px) and ${scrolled}`,
  /** Cockpit.module.css: one room wide enough to sit in, and the same room held while the lamp moves. */
  room,
  roomHeld: `${room} and ${scrolled}`
} as const
