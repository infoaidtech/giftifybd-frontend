import type { MetadataRoute } from "next"
import { products } from "@/lib/medusa"
import { siteUrl } from "@/lib/medusa"
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const reference = (await products()).filter(p => (p.metadata?.giftify_seo as Record<string, string> | undefined)?.hide !== "yes")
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
