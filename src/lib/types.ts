export type Lang = "en" | "bn"
export type Variant = {
  variant_rank?: number
  id: string
  title: string
  sku?: string
  thumbnail?: string
  metadata?: Record<string, unknown>
  inventory_quantity?: number
  manage_inventory?: boolean
  calculated_price?: { calculated_amount: number; currency_code: string }
}
export type Product = {
  id: string
  handle: string
  title: string
  description: string
  thumbnail: string
  images?: { url: string }[]
  categories?: { id: string; name: string; metadata?: Record<string, unknown> }[]
  variants: Variant[]
  metadata?: Record<string, unknown>
}
export type Cart = {
  id: string
  email?: string
  currency_code: string
  total: number
  subtotal: number
  item_subtotal?: number
  shipping_subtotal?: number
  shipping_total: number
  discount_total: number
  tax_total: number
  shipping_methods?: { id: string; shipping_option_id?: string; amount?: number }[]
  items: {
    id: string
    title: string
    quantity: number
    unit_price: number
    thumbnail?: string
    variant_id: string
    metadata?: Record<string, unknown>
  }[]
  payment_collection?: {
    id: string
    payment_sessions?: {
      id: string
      provider_id: string
      data: Record<string, unknown>
    }[]
  }
}
export const text = (lang: Lang, en: string, bn: string) =>
  lang === "bn" ? bn : en
export const money = (amount: number, currency = "bdt", lang: Lang = "en") =>
  new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-BD", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: 2,
  }).format(amount)
