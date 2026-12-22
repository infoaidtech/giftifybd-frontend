import { products, siteUrl } from "@/lib/medusa"
import { Lang } from "@/lib/types"
import { notFound } from "next/navigation"
import DesignPage from "@/components/design-page"

export const revalidate = 60
export async function generateStaticParams() {
  const reference = await products()
  return ["en", "bn"].flatMap((lang) =>
    reference.map((p) => ({ lang, handle: p.handle }))
  )
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: Lang; handle: string }>
}) {
  const { lang, handle } = await params
  const p = (await products()).find((p) => p.handle === handle)
  if (!p) return {}
  const seo = (p.metadata?.giftify_seo || {}) as Record<string, string>
  const suffix = lang === "bn" ? "Bn" : ""
  return {
    title: seo["title" + suffix] || String(lang === "bn" ? p.metadata?.title_bn || p.title : p.title),
    description: seo["description" + suffix] || String(
      lang === "bn"
        ? p.metadata?.description_bn || p.description
        : p.description
    ),
    alternates: {
      canonical: `/${lang}/products/${handle}`,
      languages: { en: `/en/products/${handle}`, bn: `/bn/products/${handle}` },
    },
    openGraph: { title: seo["ogTitle" + suffix] || seo["title" + suffix] || p.title, description: seo["ogDescription" + suffix] || seo["description" + suffix] || p.description, images: [seo.shareImage || p.thumbnail] },
    ...(p.metadata?.development_only || seo.hide === "yes"
      ? { robots: { index: false, follow: false } }
      : {}),
  }
}
export default async function Page({
  params,
}: {
  params: Promise<{ lang: Lang; handle: string }>
}) {
  const { lang, handle } = await params
  const p = (await products()).find((p) => p.handle === handle)
  if (!p) notFound()
  const price = p.variants[0]?.calculated_price
  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: String(lang === "bn" ? p.metadata?.title_bn || p.title : p.title),
    description: String(
      lang === "bn"
        ? p.metadata?.description_bn || p.description
        : p.description
    ),
    image: p.thumbnail,
    ...(price && !p.metadata?.development_only
      ? {
          offers: {
            "@type": "Offer",
            price: price.calculated_amount,
            priceCurrency: price.currency_code.toUpperCase(),
            url: `${siteUrl}/${lang}/products/${handle}`,
            availability: p.variants.some(
              (v) => !v.manage_inventory || (v.inventory_quantity || 0) > 0
            )
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        }
      : {}),
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structured).replace(/</g, "\\u003c"),
        }}
      />
      <DesignPage lang={lang} page={`products/${handle}/index.html`} />
    </>
  )
}
