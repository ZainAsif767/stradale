import { photos } from "./photos"
import { site } from "./site"

export const notFound = {
  code: "404",
  title: "Page not found",
  statement: "Missed gear.",
  line: "You reached for a page that is not in the gate.",
  home: { label: `Back to ${site.model}`, href: "/" },
  photo: photos.cockpit,
} as const
