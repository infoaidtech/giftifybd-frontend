import { cookies } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { medusa, region, siteUrl } from "@/lib/medusa"
import type { Cart } from "@/lib/types"
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: new URL(siteUrl).protocol === "https:",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
}
const json = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  })
const post = (body: unknown, headers: Record<string, string> = {}) => ({
  method: "POST",
  body: JSON.stringify(body),
  headers,
})
function errorText(req: NextRequest, message: string) {
  if (!req.headers.get("accept-language")?.startsWith("bn")) return message
  if (/sign in/i.test(message)) return "চালিয়ে যেতে সাইন ইন করুন।"
  if (/credentials|password|email.*password/i.test(message)) return "ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।"
  if (/payments are not live|payments are disabled/i.test(message)) return "পেমেন্ট এখনও চালু হয়নি। আপনার ব্যাগ সংরক্ষিত আছে।"
  if (/dhaka/i.test(message)) return "শুধু ঢাকা শহরে ডেলিভারি চালু আছে।"
  if (/terms/i.test(message)) return "এগিয়ে যেতে প্রিভিউ শর্তাবলিতে সম্মতি দিন।"
  if (/total changed/i.test(message)) return "মোট মূল্য বদলেছে। এগোনোর আগে ব্যাগের হিসাব দেখুন।"
  if (/stock|inventory/i.test(message)) return "এই পরিমাণ পণ্য মজুত নেই। সংখ্যা কমিয়ে আবার চেষ্টা করুন।"
  if (/promo|coupon|discount/i.test(message)) return "কুপনটি প্রয়োগ করা যায়নি। কোড যাচাই করে আবার চেষ্টা করুন।"
  if (/empty/i.test(message)) return "আপনার ব্যাগ খালি।"
  return "অনুরোধ সম্পন্ন হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।"
}
function value(data: Record<string, unknown>, key: string, max = 200) {
  const v = data[key]
  if (typeof v !== "string" || !v.trim() || v.length > max)
    throw new Error(`Please check ${key.replaceAll("_", " ")}`)
  return v.trim()
}
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  try {
    const { action } = await params
    const jar = await cookies()
    const token = jar.get("giftify_customer")?.value
    const id = jar.get("giftify_cart")?.value
    if (action === "cart")
      return json(
        id && /^cart_[a-zA-Z0-9]+$/.test(id)
          ? await medusa(`/store/carts/${id}`)
          : { cart: null }
      )
    if (!["account", "orders"].includes(action))
      return json({ error: "Not found" }, 404)
    if (!token)
      return json({ error: errorText(_req, "Please sign in to view your account") }, 401)
    return json(
      await medusa(
        action === "account"
          ? "/store/customers/me"
          : "/store/orders?fields=id,display_id,created_at,status,total,currency_code,*items",
        { headers: { Authorization: `Bearer ${token}` } }
      )
    )
  } catch (e) {
    return json({ error: errorText(_req, (e as Error).message) }, (e as {status?: number}).status === 401 ? 401 : 400)
  }
}
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  if (req.headers.get("origin") !== new URL(siteUrl).origin)
    return json({ error: "Request origin rejected" }, 403)
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return json({ error: "JSON required" }, 415)
  try {
    const raw = await req.text()
    if (raw.length > 16000) return json({ error: "Request too large" }, 413)
    const data = JSON.parse(raw) as Record<string, unknown>
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw new Error("Invalid request")
    const { action } = await params
    const jar = await cookies()
    const token = jar.get("giftify_customer")?.value
    const auth: Record<string, string> = token
      ? { Authorization: `Bearer ${token}` }
      : {}
    if (action === "logout") {
      jar.delete("giftify_customer")
      jar.delete("giftify_cart")
      return json({ ok: true })
    }
    if (action === "login" || action === "register") {
      const email = value(data, "email")
      const password = value(data, "password", 128)
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8)
        throw new Error(
          "Use a valid email and a password of at least 8 characters"
        )
      const credentials = { email, password }
      if (action === "register") {
        const registration = await medusa<{ token: string }>(
          "/auth/customer/emailpass/register",
          post(credentials)
        )
        await medusa(
          "/store/customers",
          post(
            { email, first_name: value(data, "first_name", 80) },
            { Authorization: `Bearer ${registration.token}` }
          )
        )
      }
      const login = await medusa<{ token: string }>(
        "/auth/customer/emailpass",
        post(credentials)
      )
      const cartId = jar.get("giftify_cart")?.value
      if (cartId && /^cart_[a-zA-Z0-9]+$/.test(cartId)) {
        await medusa(`/store/carts/${cartId}/customer`, post({}, { Authorization: `Bearer ${login.token}` }))
      }
      jar.set("giftify_customer", login.token, cookieOptions)
      return json({ ok: true })
    }
    let id = jar.get("giftify_cart")?.value
    if (id && !/^cart_[a-zA-Z0-9]+$/.test(id))
      throw new Error("Invalid cart session")
    if (action === "add" && !id) {
      const r = await region()
      const created = await medusa<{ cart: Cart }>(
        "/store/carts",
        post({ region_id: r.id }, auth)
      )
      id = created.cart.id
      jar.set("giftify_cart", id, cookieOptions)
    }
    if (!id) throw new Error("Your bag is empty")
    const base = `/store/carts/${id}`
    if (action === "add") {
      const variant = value(data, "variant_id", 100)
      const quantity = Number(data.quantity)
      if (
        !/^variant_[a-zA-Z0-9]+$/.test(variant) ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 10
      )
        throw new Error("Choose a valid variant and quantity")
      return json(
        await medusa(
          base + "/line-items",
          post(
            {
              variant_id: variant,
              quantity,
              metadata: {
                gift_note:
                  typeof data.note === "string" ? data.note.slice(0, 300) : "",
              },
            },
            auth
          )
        )
      )
    }
    if (action === "quantity") {
      const item = value(data, "item_id", 100)
      const quantity = Number(data.quantity)
      if (
        !/^cali_[a-zA-Z0-9]+$/.test(item) ||
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > 10
      )
        throw new Error("Invalid quantity")
      return json(
        await medusa(
          base + `/line-items/${item}`,
          quantity
            ? post({ quantity }, auth)
            : { method: "DELETE", headers: auth }
        )
      )
    }
    if (action === "coupon") {
      const code =
        typeof data.code === "string" ? data.code.trim().slice(0, 50) : ""
      return json(
        await medusa(base, post({ promo_codes: code ? [code] : [] }, auth))
      )
    }
    if (action === "delivery") {
      if (data.area !== undefined && data.area !== 0)
        throw new Error("Only Dhaka city delivery is available")
      const email = value(data, "email")
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw new Error("Check your email address")
      const address = {
        first_name: value(data, "first_name", 80),
        last_name: value(data, "last_name", 80),
        address_1: value(data, "address_1"),
        city: "Dhaka",
        postal_code: value(data, "postal_code", 20),
        country_code: "bd",
        phone: value(data, "phone", 30),
      }
      if (token) await medusa(base + "/customer", post({}, auth))
      await medusa(
        base,
        post(
          {
            email,
            shipping_address: address,
            billing_address: address,
            metadata: {
              terms_accepted: false,
              surprise: data.surprise === true,
            },
          },
          auth
        )
      )
      const options = await medusa<{
        shipping_options: { id: string; name: string; amount: number }[]
      }>(`/store/shipping-options?cart_id=${id}`, { headers: auth })
      return json(options)
    }
    if (action === "shipping") {
      const option = value(data, "option_id", 100)
      if (!/^so_[a-zA-Z0-9]+$/.test(option))
        throw new Error("Invalid delivery option")
      return json(
        await medusa(
          base + "/shipping-methods",
          post({ option_id: option }, auth)
        )
      )
    }
    if (action === "payment") {
      if (!token)
        throw new Error(
          "Please sign in before payment so your order is available in your account"
        )
      const provider = value(data, "provider_id", 100)
      if (
        !["pp_aidly_bkash", "pp_aidly_nagad", "pp_aidly_sslcommerz"].includes(
          provider
        )
      )
        throw new Error("Invalid payment option")
      if (process.env.GIFTIFY_PAYMENTS_ENABLED !== "true")
        return json(
          {
            error: errorText(req,
              "Payments are not live. Your bag is saved; sandbox credentials and gateway verification are still required.",
            ),
          },
          409
        )
      await medusa(base + "/customer", post({}, auth))
      let { cart } = await medusa<{ cart: Cart }>(base, { headers: auth })
      if (data.terms !== true)
        throw new Error("Please accept the preview terms")
      if (!cart.shipping_methods?.length)
        throw new Error("Choose delivery before payment")
      if (data.expected_total !== cart.total)
        throw new Error("Your total changed. Review your bag before continuing")
      await medusa(base, post({ metadata: {
        terms_version: "giftify-development-v1", terms_accepted: true,
      } }, auth))
      if (!cart.payment_collection) {
        await medusa("/store/payment-collections", post({ cart_id: id }, auth))
        cart = (await medusa<{ cart: Cart }>(base, { headers: auth })).cart
      }
      const result = await medusa<{
        payment_collection: Cart["payment_collection"]
      }>(
        `/store/payment-collections/${cart.payment_collection!.id}/payment-sessions`,
        post({ provider_id: provider }, auth)
      )
      const session = result.payment_collection?.payment_sessions?.find(
        (s) => s.provider_id === provider
      )
      return json({ redirect_url: session?.data.redirect_url })
    }
    if (action === "complete") {
      if (!token) throw new Error("Please sign in")
      if (process.env.GIFTIFY_PAYMENTS_ENABLED !== "true")
        throw new Error("Payments are not live")
      const result = await medusa<{
        type: string
        order?: { id: string }
        error?: { message: string }
      }>(base + "/complete", post({}, auth))
      if (result.type !== "order")
        throw new Error(result.error?.message || "Payment is not verified yet")
      jar.delete("giftify_cart")
      return json({ order_id: result.order?.id })
    }
    return json({ error: "Not found" }, 404)
  } catch (e) {
    return json({ error: errorText(req, (e as Error).message) }, 400)
  }
}
