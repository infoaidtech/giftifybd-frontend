import { products, siteUrl } from "@/lib/medusa"
import reference from "@/lib/catalog-reference.json"
import { Lang } from "@/lib/types"
import { notFound } from "next/navigation"
import DesignPage from "@/components/design-page"

export const revalidate = 60
export function generateStaticParams() {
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
  return {
    title: String(lang === "bn" ? p.metadata?.title_bn || p.title : p.title),
    description: String(
      lang === "bn"
        ? p.metadata?.description_bn || p.description
        : p.description
    ),
    alternates: {
      canonical: `/${lang}/products/${handle}`,
      languages: { en: `/en/products/${handle}`, bn: `/bn/products/${handle}` },
    },
    openGraph: { images: [p.thumbnail] },
    ...(p.metadata?.development_only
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
