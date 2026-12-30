import { brand, gallery, hero } from "./instrument"

export const site = {
  origin: "https://stradale-wheat.vercel.app",
  name: `${brand} ${hero.title}`,
  title: `${brand} ${hero.title} — ${hero.link}`,
  description: "Trace the airflow around the Stradale Tipo 01, inspect its naturally aspirated V12 and compare simulated chassis setups on three circuits.",
  skip: "Skip to content",
  social: {
    url: gallery[1].src,
    alt: gallery[1].alt,
    width: 1280,
    height: 720,
    type: "image/jpeg"
  }
}

export const missing = {
  code: "404",
  title: "Page not found",
  home: `Back to ${hero.title}`
}

export function schemaText(data: Record<string, unknown>) {
  return JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")
}
