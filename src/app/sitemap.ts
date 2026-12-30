import type { MetadataRoute } from "next"
import { photos, site } from "@/content"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${site.origin}/`,
      images: Object.values(photos).map(({ src }) => `${site.origin}${src}`),
    },
  ]
}
