import { chassis, chassisLabels, facts, figure, serial } from "./facts"
import { heading } from "./gears"
import { photos } from "./photos"
import { site } from "./site"
import type { Chapter } from "./types"

type Enquiry = { name?: string; note?: string }

function draft({ name = "", note = "" }: Enquiry = {}) {
  const subject = `${site.name}, chassis ${serial}`
  const body = [
    `I would like to talk about the ${site.name}, chassis ${serial}.`,
    note.trim(),
    name.trim(),
  ]
    .filter(Boolean)
    .join("\r\n\r\n")
  return { subject, body }
}

function mailto(enquiry?: Enquiry) {
  const { subject, body } = draft(enquiry)
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export const commission = {
  ...heading(6),
  statement: "Twelve cars.",
  line: "There is no thirteenth.",
  body: `Chassis ${chassis} of twelve. Write your name, and a line about why. It becomes an email in your own mail app, and you choose who receives it.`,
  photo: photos.approach,
  serial: `Chassis ${serial}`,
  chassisLabels,
  figures: [figure(facts.cars, "cars", `Chassis ${serial}`)],
  details: [],
  form: {
    name: { label: "Name" },
    note: { label: "Note" },
    submit: "Write the email",
    privacy: "Nothing is sent from this page. The address is left blank for you to fill in.",
  },
  draft,
  mailto,
  footer: {
    wordmark: site.brand,
    model: site.model,
    top: { label: "Back to top", gear: "R" },
    smallPrint: "Figures marked as a simplified model are illustrative. They are calculated, not measured.",
  },
} satisfies Chapter & Record<string, unknown>
