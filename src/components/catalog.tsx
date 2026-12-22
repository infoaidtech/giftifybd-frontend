import Link from "next/link"
import Image from "next/image"
import { Lang, Product, text, money } from "@/lib/types"
export function ProductCard({
  product: p,
  lang,
}: {
  product: Product
  lang: Lang
}) {
  const price = p.variants[0]?.calculated_price
  return (
    <article className="product-card">
      <Link href={`/${lang}/products/${p.handle}`}>
        <div className="product-image">
          <Image
            src={p.thumbnail || "/assets/gifts.webp"}
            alt={String(
              lang === "bn" ? p.metadata?.title_bn || p.title : p.title
            )}
            fill
            sizes="(max-width: 600px) 46vw, 25vw"
          />
          <span className="product-tag">
            {text(lang, "Thoughtful pick", "যত্নের উপহার")}
          </span>
        </div>
        <div className="product-caption">
          <p className="eyebrow">
            {p.metadata?.local_only
              ? text(lang, "Fresh · Dhaka only", "তাজা · শুধু ঢাকা")
              : text(lang, "Made for a smile", "হাসি ফোটানোর উপহার")}
          </p>
          <h3>
            {String(lang === "bn" ? p.metadata?.title_bn || p.title : p.title)}
          </h3>
          <p className="price">
            {price
              ? money(price.calculated_amount, price.currency_code, lang)
              : text(lang, "Price unavailable", "দাম পাওয়া যায়নি")}{" "}
            <span>↗</span>
          </p>
        </div>
      </Link>
    </article>
  )
}
export function ProductGrid({ items, lang }: { items: Product[]; lang: Lang }) {
  return items.length ? (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} lang={lang} />
      ))}
    </div>
  ) : (
    <div className="empty">
      {text(
        lang,
        "No gifts match these filters. Try a different search.",
        "এই ফিল্টারে কোনো উপহার নেই। অন্যভাবে খুঁজুন।"
      )}
    </div>
  )
}
