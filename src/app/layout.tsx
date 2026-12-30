import type { Metadata, Viewport } from "next"
import { Bodoni_Moda } from "next/font/google"
import localFont from "next/font/local"
import { site } from "@/content"
import Instrument from "@/instrument"
import { SmoothScroll } from "@/ui"
import "./globals.css"

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--bodoni",
  display: "swap"
})

const geist = localFont({ src: "./type/geist-latin.woff2", weight: "100 900", variable: "--geist", display: "swap" })
const mono = localFont({ src: "./type/geist-mono-latin.woff2", weight: "100 900", variable: "--geist-mono", display: "swap" })

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: site.title,
  description: site.description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.brand,
    title: site.title,
    description: site.description
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description }
}

export const viewport: Viewport = { themeColor: "#0a0a0b", colorScheme: "dark", viewportFit: "cover" }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bodoni.variable} ${geist.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#content">
          {site.skip}
        </a>
        <SmoothScroll />
        <Instrument />
        {children}
      </body>
    </html>
  )
}
