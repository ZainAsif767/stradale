const brand = "Stradale"
const model = "Tipo 01"
const name = `${brand} ${model}`

export const site = {
  origin: "https://stradale-wheat.vercel.app",
  brand,
  model,
  name,
  title: `${name} | V12, six-speed manual, twelve cars`,
  description:
    "A naturally aspirated 4.0 L V12, a six-speed manual and one analogue dial. Twelve cars. See the Stradale Tipo 01 at night, one gear at a time.",
  skip: "Skip to content",
} as const
