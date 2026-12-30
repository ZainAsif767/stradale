import type { Metadata, Viewport } from "next"
import { brand } from "@/components/instrument"
import { schemaText, site } from "@/components/site"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: site.title,
  description: site.description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: brand,
    title: site.title,
    description: site.description,
    images: [site.social]
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [site.social]
  }
}

export const viewport: Viewport = { themeColor: "#f7f6f1", viewportFit: "cover" }

const website = schemaText({
  "@type": "WebSite",
  name: site.name,
  url: site.origin,
  description: site.description,
  inLanguage: "en"
})

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">{site.skip}</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: website }} />
        {children}
      </body>
    </html>
  )
}
