"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Cart, Lang, text, money } from "@/lib/types"
import { shop } from "@/lib/client"
type Shipping = { id: string; name: string; amount: number }
export default function Checkout({ lang }: { lang: Lang }) {
  const router = useRouter()
  const [cart, setCart] = useState<Cart | null>(null)
  const [options, setOptions] = useState<Shipping[]>([])
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [provider, setProvider] = useState("pp_aidly_bkash")
  useEffect(() => {
    shop<{ cart: Cart }>("cart")
      .then((r) => setCart(r.cart))
      .catch((e) => setError(e.message))
  }, [])
  async function run(fn: () => Promise<void>) {
    setBusy(true)
    setError("")
    try {
      await fn()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <p className="eyebrow">
        {text(lang, "MAKE IT PERSONAL", "নিজের মতো করে দিন")}
      </p>
      <h1>{text(lang, "Send a little happiness", "একটু আনন্দ পাঠান")}</h1>
      <p>
        {text(
          lang,
          "Development checkout · Use fictional details · Dhaka preview delivery only",
          "ডেভেলপমেন্ট চেকআউট · কাল্পনিক তথ্য দিন · শুধু ঢাকার নমুনা ডেলিভারি"
        )}
      </p>
      <div className="steps">
        <span aria-current={step === 1 ? "step" : undefined}>
          1. {text(lang, "Delivery", "ডেলিভারি")}
        </span>
        <span aria-current={step === 2 ? "step" : undefined}>
          2. {text(lang, "Shipping", "পাঠানো")}
        </span>
        <span aria-current={step === 3 ? "step" : undefined}>
          3. {text(lang, "Payment", "পেমেন্ট")}
        </span>
      </div>
      <p role="alert" className="error">
        {error}
      </p>
      {!cart?.items.length ? (
        <Link href={`/${lang}/shop`}>
          {text(lang, "Add gifts to get started", "শুরু করতে উপহার যোগ করুন")}
        </Link>
      ) : (
        <div className="checkout-grid">
          <div>
            {step === 1 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  run(async () => {
                    const r = await shop<{ shipping_options: Shipping[] }>(
                      "delivery",
                      {
                        ...Object.fromEntries(f),
                        terms: f.get("terms") === "on",
                        surprise: f.get("surprise") === "on",
                      }
                    )
                    setOptions(r.shipping_options)
                    setStep(2)
                  })
                }}
              >
                <div className="form-grid">
                  {[
                    [
                      "first_name",
                      "Recipient first name",
                      "প্রাপকের নাম",
                      "text",
                    ],
                    [
                      "last_name",
                      "Recipient last name",
                      "প্রাপকের পদবি",
                      "text",
                    ],
                    ["email", "Your email", "আপনার ইমেইল", "email"],
                    ["phone", "Recipient phone", "প্রাপকের ফোন", "tel"],
                    ["address_1", "Street address", "ঠিকানা", "text"],
                    ["postal_code", "Postal code", "পোস্ট কোড", "text"],
                  ].map(([name, en, bn, type]) => (
                    <label key={name}>
                      {text(lang, en, bn)}
                      <input name={name} type={type} required maxLength={200} />
                    </label>
                  ))}
                </div>
                <p>
                  {text(
                    lang,
                    "City: Dhaka · Bangladesh",
                    "শহর: ঢাকা · বাংলাদেশ"
                  )}
                </p>
                <label className="check">
                  <input type="checkbox" name="surprise" />
                  {text(
                    lang,
                    "It’s a surprise — the sender pays",
                    "এটি সারপ্রাইজ — প্রেরক মূল্য দেবেন"
                  )}
                </label>
                <label className="check">
                  <input type="checkbox" name="terms" required />
                  {text(
                    lang,
                    "I accept the development preview terms",
                    "ডেভেলপমেন্ট প্রিভিউর শর্তাবলি মেনে নিচ্ছি"
                  )}{" "}
                  <Link href={`/${lang}/terms`}>
                    {text(lang, "Read terms", "শর্তাবলি পড়ুন")}
                  </Link>
                </label>
                <button className="button" disabled={busy}>
                  {text(lang, "Choose delivery", "ডেলিভারি বেছে নিন")} →
                </button>
              </form>
            )}
            {step === 2 && (
              <>
                <h2>{text(lang, "Choose delivery", "ডেলিভারি বেছে নিন")}</h2>
                {options.length ? (
                  options.map((o) => (
                    <button
                      className="shipping-option"
                      key={o.id}
                      disabled={busy}
                      onClick={() =>
                        run(async () => {
                          const r = await shop<{ cart: Cart }>("shipping", {
                            option_id: o.id,
                          })
                          setCart(r.cart)
                          setStep(3)
                        })
                      }
                    >
                      {o.name}
                      <strong>{money(o.amount || 80, "bdt", lang)} →</strong>
                    </button>
                  ))
                ) : (
                  <p>
                    {text(
                      lang,
                      "No delivery option is available. Check your address.",
                      "ডেলিভারি অপশন পাওয়া যায়নি। ঠিকানা পরীক্ষা করুন।"
                    )}
                  </p>
                )}
              </>
            )}
            {step === 3 && (
              <>
                <h2>
                  {text(
                    lang,
                    "How would you like to pay?",
                    "কীভাবে মূল্য দেবেন?"
                  )}
                </h2>
                <p>
                  {text(
                    lang,
                    "Sandbox setup is pending. No money will be collected.",
                    "স্যান্ডবক্স সেটআপ বাকি। কোনো টাকা নেওয়া হবে না।"
                  )}
                </p>
                <fieldset>
                  <legend>
                    {text(lang, "Payment method", "পেমেন্ট পদ্ধতি")}
                  </legend>
                  {[
                    ["pp_aidly_bkash", "bKash"],
                    ["pp_aidly_nagad", "Nagad"],
                    ["pp_aidly_sslcommerz", "SSLCommerz"],
                  ].map(([id, name]) => (
                    <label className="payment-option" key={id}>
                      <input
                        type="radio"
                        name="provider"
                        value={id}
                        checked={provider === id}
                        onChange={() => setProvider(id)}
                      />
                      {name}
                    </label>
                  ))}
                </fieldset>
                <p>
                  <Link href={`/${lang}/account`}>
                    {text(
                      lang,
                      "Sign in or create an account",
                      "সাইন ইন বা অ্যাকাউন্ট তৈরি করুন"
                    )}
                  </Link>
                </p>
                <button
                  disabled={busy}
                  className="button"
                  onClick={() =>
                    run(async () => {
                      const r = await shop<{ redirect_url?: string }>(
                        "payment",
                        { provider_id: provider }
                      )
                      if (r.redirect_url) window.location.assign(r.redirect_url)
                    })
                  }
                >
                  {text(lang, "Continue to payment", "পেমেন্টে যান")} →
                </button>
                <p>
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const r = await shop<{ order_id: string }>(
                          "complete",
                          {}
                        )
                        if (r.order_id) router.push(`/${lang}/orders`)
                      })
                    }
                  >
                    {text(
                      lang,
                      "Returned from payment? Verify status",
                      "পেমেন্ট থেকে ফিরেছেন? অবস্থা যাচাই করুন"
                    )}
                  </button>
                </p>
              </>
            )}
            {step > 1 && (
              <button className="text-button" onClick={() => setStep(step - 1)}>
                {text(lang, "← Go back", "← ফিরে যান")}
              </button>
            )}
          </div>
          <aside className="summary">
            <h2>{text(lang, "Your gifts", "আপনার উপহার")}</h2>
            {cart.items.map((i) => (
              <p key={i.id}>
                {i.title} × {i.quantity}
              </p>
            ))}
            <dl>
              <dt>{text(lang, "Subtotal", "উপমোট")}</dt>
              <dd>{money(cart.subtotal, cart.currency_code, lang)}</dd>
              <dt>{text(lang, "Delivery", "ডেলিভারি")}</dt>
              <dd>{money(cart.shipping_total, cart.currency_code, lang)}</dd>
              <dt>{text(lang, "Tax", "কর")}</dt>
              <dd>{money(cart.tax_total, cart.currency_code, lang)}</dd>
              <dt>{text(lang, "Discount", "ছাড়")}</dt>
              <dd>−{money(cart.discount_total, cart.currency_code, lang)}</dd>
            </dl>
            <hr />
            <p className="total">
              {text(lang, "Total", "মোট")}
              <strong>{money(cart.total, cart.currency_code, lang)}</strong>
            </p>
          </aside>
        </div>
      )}
    </>
  )
}
