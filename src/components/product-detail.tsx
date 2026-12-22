"use client"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Product, Lang, text, money } from "@/lib/types"
import { SaveGift } from "./save-gift"
import { shop } from "@/lib/client"
export default function ProductDetail({
  product: p,
  lang,
}: {
  product: Product
  lang: Lang
}) {
  const [v, setV] = useState(p.variants[0])
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [photo, setPhoto] = useState("")
  const key = String(p.metadata?.asset_key || "")
  const images = [
    `/assets/${key}.webp`,
    `/assets/${key}-alt.webp`,
    `/assets/${key}-life.webp`,
  ]
  return (
    <div className="product-detail">
      <div>
        <div className="detail-image">
          <Image
            src={photo || images[0]}
            alt={p.title}
            fill
            priority
            sizes="(max-width:700px) 100vw, 50vw"
          />
        </div>
        <div className="thumbnails">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setPhoto(src)}
              aria-label={`${text(lang, "View image", "ছবি দেখুন")} ${i + 1}`}
            >
              <Image src={src} alt="" width={90} height={90} />
            </button>
          ))}
        </div>
      </div>
      <section className="detail-copy">
        <p className="eyebrow">
          {text(lang, "A LITTLE SOMETHING SPECIAL", "বিশেষ ছোট্ট উপহার")}
        </p>
        <h1>
          {String(lang === "bn" ? p.metadata?.title_bn || p.title : p.title)}
        </h1>
        <p className="detail-price">
          {v.calculated_price
            ? money(
                v.calculated_price.calculated_amount,
                v.calculated_price.currency_code,
                lang
              )
            : text(lang, "Price unavailable", "দাম পাওয়া যায়নি")}
        </p>
        <p>
          {String(
            lang === "bn"
              ? p.metadata?.description_bn || p.description
              : p.description
          )}
        </p>
        <fieldset>
          <legend>{text(lang, "Choose a colour", "রং বেছে নিন")}</legend>
          <div className="variants">
            {p.variants.map((x) => (
              <button
                aria-pressed={x.id === v.id}
                key={x.id}
                onClick={() => setV(x)}
              >
                {x.title}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          {text(lang, "Quantity", "পরিমাণ")}
          <input
            type="number"
            min="1"
            max="10"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
        </label>
        <label>
          {text(lang, "Your gift note (optional)", "উপহারের বার্তা (ঐচ্ছিক)")}
          <textarea
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={text(
              lang,
              "A few words can mean everything…",
              "মনের কথাটুকু লিখুন…"
            )}
          />
        </label>
        <button
          className="button wide"
          disabled={
            busy ||
            !v.calculated_price ||
            (!v.inventory_quantity && v.manage_inventory) ||
            qty < 1 ||
            qty > 10
          }
          onClick={async () => {
            setBusy(true)
            setMessage("")
            try {
              await shop("add", { variant_id: v.id, quantity: qty, note })
              setMessage(text(lang, "Added to your bag.", "ব্যাগে যোগ হয়েছে।"))
            } catch (e) {
              setMessage((e as Error).message)
            } finally {
              setBusy(false)
            }
          }}
        >
          {busy
            ? text(lang, "Adding…", "যোগ হচ্ছে…")
            : text(lang, "Add to bag", "ব্যাগে যোগ করুন")}{" "}
          ↗
        </button>
        <p role="status">
          {message}{" "}
          {message && (
            <Link href={`/${lang}/cart`}>
              {text(lang, "View bag", "ব্যাগ দেখুন")}
            </Link>
          )}
        </p>
        <SaveGift handle={p.handle} lang={lang} />
        <div className="detail-note">
          {text(
            lang,
            "Development catalog. Sample prices and stock; no real payment or delivery.",
            "নমুনা পণ্য, দাম ও মজুত। প্রকৃত পেমেন্ট বা ডেলিভারি নয়।"
          )}
        </div>
      </section>
    </div>
  )
}
