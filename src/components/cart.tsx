"use client"
import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Cart, Lang, text, money } from "@/lib/types"
import { shop } from "@/lib/client"
export default function Bag({ lang }: { lang: Lang }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [code, setCode] = useState("")
  useEffect(() => {
    shop<{ cart: Cart | null }>("cart")
      .then((r) => setCart(r.cart))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])
  async function update(action: string, body: unknown) {
    setBusy(true)
    setError("")
    try {
      await shop(action, body)
      setCart((await shop<{ cart: Cart }>("cart")).cart)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h1>{text(lang, "Your gift bag", "আপনার উপহারের ব্যাগ")}</h1>
      <p role="status">
        {loading ? text(lang, "Opening your bag…", "ব্যাগ খোলা হচ্ছে…") : error}
      </p>
      {!loading && !cart?.items.length ? (
        <div className="empty">
          <p>
            {text(
              lang,
              "A little room for something lovely.",
              "সুন্দর কিছু উপহারের জন্য জায়গা আছে।"
            )}
          </p>
          <Link className="button" href={`/${lang}/shop`}>
            {text(lang, "Explore gifts", "উপহার দেখুন")}
          </Link>
        </div>
      ) : (
        cart && (
          <div className="checkout-grid">
            <div>
              {cart.items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <Image
                    src={item.thumbnail || "/assets/gifts.webp"}
                    alt=""
                    width={110}
                    height={110}
                  />
                  <div>
                    <h2>{item.title}</h2>
                    <p>{money(item.unit_price, cart.currency_code, lang)}</p>
                    {!!item.metadata?.gift_note && (
                      <p className="fine">{String(item.metadata.gift_note)}</p>
                    )}
                    <label>
                      {text(lang, "Quantity", "পরিমাণ")}
                      <select
                        disabled={busy}
                        value={item.quantity}
                        onChange={(e) =>
                          update("quantity", {
                            item_id: item.id,
                            quantity: Number(e.target.value),
                          })
                        }
                      >
                        {Array.from({ length: 10 }, (_, i) => (
                          <option key={i + 1}>{i + 1}</option>
                        ))}
                      </select>
                    </label>
                    <button
                      className="text-button"
                      disabled={busy}
                      onClick={() =>
                        update("quantity", { item_id: item.id, quantity: 0 })
                      }
                    >
                      {text(lang, "Remove", "সরান")}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <aside className="summary">
              <h2>{text(lang, "A little summary", "অর্ডারের সারাংশ")}</h2>
              <dl>
                <dt>{text(lang, "Gifts", "উপহার")}</dt>
                <dd>{money(cart.subtotal, cart.currency_code, lang)}</dd>
                <dt>{text(lang, "Discount", "ছাড়")}</dt>
                <dd>−{money(cart.discount_total, cart.currency_code, lang)}</dd>
                <dt>{text(lang, "Delivery", "ডেলিভারি")}</dt>
                <dd>{text(lang, "At checkout", "চেকআউটে")}</dd>
              </dl>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  update("coupon", { code })
                }}
              >
                <label>
                  {text(lang, "Promo code", "কুপন কোড")}
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </label>
                <button disabled={busy} className="secondary">
                  {text(lang, "Apply / clear", "প্রয়োগ / সরান")}
                </button>
              </form>
              <hr />
              <p className="total">
                {text(lang, "Current total", "বর্তমান মোট")}{" "}
                <strong>{money(cart.total, cart.currency_code, lang)}</strong>
              </p>
              <Link className="button wide" href={`/${lang}/checkout`}>
                {text(lang, "Continue to delivery", "ডেলিভারিতে যান")} →
              </Link>
              <p className="fine">
                {text(
                  lang,
                  "Sample catalog. No real charges or deliveries.",
                  "নমুনা পণ্য। প্রকৃত টাকা নেওয়া বা ডেলিভারি নয়।"
                )}
              </p>
            </aside>
          </div>
        )
      )}
    </>
  )
}
