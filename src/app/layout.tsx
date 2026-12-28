import "./globals.css"
import type { Metadata } from "next"
import { Hanken_Grotesk, Instrument_Serif, JetBrains_Mono } from "next/font/google"

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--stradale-sans" })
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--stradale-serif"
})
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--stradale-mono", adjustFontFallback: false })

export const metadata: Metadata = {
  title: "Stradale Tipo 01 — Modena, Italia",
  description: "Explore the Tipo 01, a naturally aspirated V12 limited to fourteen chassis. Configure its aerodynamics and compare simulated laps across three circuits."
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="light" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
    <body>{children}</body>
  </html>
}
