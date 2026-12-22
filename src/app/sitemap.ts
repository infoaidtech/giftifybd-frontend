import type { MetadataRoute } from "next"
import reference from "@/lib/catalog-reference.json"
import { siteUrl } from "@/lib/medusa"
export default function sitemap(): MetadataRoute.Sitemap {
  return ["en", "bn"].flatMap((lang) =>
    ["", "/shop", ...reference.map((p) => `/products/${p.handle}`)].map(
      (path) => ({
        url: `${siteUrl}/${lang}${path}`,
        alternates: {
          languages: { en: `${siteUrl}/en${path}`, bn: `${siteUrl}/bn${path}` },
        },
      })
    )
  )
}
