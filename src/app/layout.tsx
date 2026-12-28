import type { Metadata, Viewport } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Stradale — Tipo 01 · Follow the air",
  description: "Inspect the Stradale Tipo 01, trace its airflow and compare chassis setups on three circuits."
}

export const viewport: Viewport = { themeColor: "#090A0C", viewportFit: "cover" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">Skip to content</a>
        {children}
      </body>
    </html>
  )
}
