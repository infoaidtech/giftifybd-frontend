"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Lang, text, money } from "@/lib/types"
import { shop } from "@/lib/client"
type Order = {
  id: string
  display_id: number
  created_at: string
  status: string
  total: number
  currency_code: string
  items: { id: string; title: string; quantity: number }[]
}
export default function Account({
  lang,
  ordersOnly = false,
}: {
  lang: Lang
  ordersOnly?: boolean
}) {
  const [customer, setCustomer] = useState<{
    email: string
    first_name: string
  } | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [register, setRegister] = useState(false)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    shop<{ customer: { email: string; first_name: string } }>("account")
      .then((r) => {
        setCustomer(r.customer)
        return shop<{ orders: Order[] }>("orders")
      })
      .then((r) => setOrders(r.orders))
      .catch(() => {})
  }, [])
  return (
    <>
      <h1>
        {text(
          lang,
          ordersOnly ? "Your orders" : "A little space for you",
          ordersOnly ? "আপনার অর্ডার" : "আপনার নিজের জায়গা"
        )}
      </h1>
      <p className="error" role="alert">
        {error}
      </p>
      {customer ? (
        <>
          <p>
            {text(lang, "Welcome back", "স্বাগতম")},{" "}
            {customer.first_name || customer.email}
          </p>
          <button
            className="secondary"
            onClick={async () => {
              await shop("logout", {})
              setCustomer(null)
              setOrders([])
            }}
          >
            {text(lang, "Sign out", "সাইন আউট")}
          </button>
          <h2>{text(lang, "Your orders", "আপনার অর্ডার")}</h2>
          {orders.length ? (
            orders.map((o) => (
              <details className="order" key={o.id}>
                <summary>
                  #{o.display_id} ·{" "}
                  {new Date(o.created_at).toLocaleDateString(
                    lang === "bn" ? "bn-BD" : "en-GB"
                  )}{" "}
                  · {money(o.total, o.currency_code, lang)} · {o.status}
                </summary>
                {o.items.map((i) => (
                  <p key={i.id}>
                    {i.title} × {i.quantity}
                  </p>
                ))}
              </details>
            ))
          ) : (
            <div className="empty">
              <p>
                {text(
                  lang,
                  "No orders yet. Your next thoughtful gesture starts here.",
                  "এখনো কোনো অর্ডার নেই। এখান থেকেই শুরু হোক পরের উপহার।"
                )}
              </p>
              <Link href={`/${lang}/shop`}>
                {text(lang, "Explore gifts", "উপহার দেখুন")} →
              </Link>
            </div>
          )}
        </>
      ) : (
        <div className="account-form">
          <h2>
            {text(
              lang,
              register ? "Create an account" : "Welcome back",
              register ? "অ্যাকাউন্ট তৈরি করুন" : "সাইন ইন করুন"
            )}
          </h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              setError("")
              const data = Object.fromEntries(new FormData(e.currentTarget))
              try {
                await shop(register ? "register" : "login", data)
                setCustomer(
                  (
                    await shop<{
                      customer: { email: string; first_name: string }
                    }>("account")
                  ).customer
                )
                setOrders((await shop<{ orders: Order[] }>("orders")).orders)
              } catch (e) {
                setError((e as Error).message)
              } finally {
                setBusy(false)
              }
            }}
          >
            {register && (
              <label>
                {text(lang, "Your name", "আপনার নাম")}
                <input name="first_name" required autoComplete="given-name" />
              </label>
            )}
            <label>
              {text(lang, "Email", "ইমেইল")}
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              {text(lang, "Password", "পাসওয়ার্ড")}
              <input
                name="password"
                type="password"
                minLength={8}
                required
                autoComplete={register ? "new-password" : "current-password"}
              />
            </label>
            <button disabled={busy} className="button wide">
              {text(
                lang,
                register ? "Create account" : "Sign in",
                register ? "অ্যাকাউন্ট তৈরি করুন" : "সাইন ইন"
              )}
            </button>
          </form>
          <button
            className="text-button"
            onClick={() => setRegister(!register)}
          >
            {text(
              lang,
              register
                ? "Already have an account? Sign in"
                : "New here? Create an account",
              register ? "অ্যাকাউন্ট আছে? সাইন ইন করুন" : "নতুন? অ্যাকাউন্ট তৈরি করুন"
            )}
          </button>
          <p>
            <Link href={`/${lang}/checkout`}>
              {text(lang, "Back to checkout", "চেকআউটে ফিরে যান")}
            </Link>
          </p>
        </div>
      )}
    </>
  )
}
