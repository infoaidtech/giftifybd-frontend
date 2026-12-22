import type { MetadataRoute } from "next"
import { siteUrl } from "@/lib/medusa"
export default function robots(): MetadataRoute.Robots {
  return process.env.STORE_LIVE === "yes"
    ? {
        rules: {
          userAgent: "*",
          allow: "/",
          disallow: [
            "/api/",
            "/en/cart",
            "/bn/cart",
            "/en/checkout",
            "/bn/checkout",
            "/en/account",
            "/bn/account",
            "/en/orders",
            "/bn/orders",
          ],
        },
        sitemap: `${siteUrl}/sitemap.xml`,
      }
    : { rules: { userAgent: "*", disallow: "/" } }
}
