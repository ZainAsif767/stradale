import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"

const display = localFont({
  src: [
    { path: "./fonts/cormorant-garamond-500.woff2", weight: "500" },
    { path: "./fonts/cormorant-garamond-400-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/cormorant-garamond-300.woff2", weight: "300" },
    { path: "./fonts/cormorant-garamond-400.woff2", weight: "400" },
    { path: "./fonts/cormorant-garamond-600.woff2", weight: "600" },
  ],
  display: "swap", variable: "--font-display", adjustFontFallback: "Times New Roman"
})

const sans = localFont({
  src: [
    { path: "./fonts/space-grotesk-400.woff2", weight: "400" },
    { path: "./fonts/space-grotesk-500.woff2", weight: "500" },
    { path: "./fonts/space-grotesk-600.woff2", weight: "600" },
    { path: "./fonts/space-grotesk-700.woff2", weight: "700" }
  ],
  display: "swap", variable: "--font-sans"
})

const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-400.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-500.woff2", weight: "500" },
    { path: "./fonts/jetbrains-mono-600.woff2", weight: "600" }
  ],
  display: "swap", variable: "--font-mono", adjustFontFallback: false
})

export const metadata: Metadata = {
  title: "STRADALE — The shape of speed",
  description: "Explore the aerodynamics, V12 hybrid powertrain and bespoke materials of the Stradale Tipo 01."
}

export const viewport: Viewport = { themeColor: "#08090B", viewportFit: "cover" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
    <body>{children}</body>
  </html>
}
