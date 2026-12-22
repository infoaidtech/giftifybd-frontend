import "server-only"
import type { Product } from "./types"
const base = process.env.MEDUSA_BACKEND_URL || "http://localhost:9000"
export async function medusa<T>(
  path: string,
  options: RequestInit = {},
  cacheSeconds = 0
): Promise<T> {
  const key = process.env.MEDUSA_PUBLISHABLE_KEY
  if (!key) throw new Error("Store connection is not configured")
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-publishable-api-key": key,
      ...options.headers,
    },
    ...(cacheSeconds
      ? { next: { revalidate: cacheSeconds } }
      : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(20000),
  })
  const data = await response.json()
  if (!response.ok)
    throw Object.assign(new Error(
      response.status >= 500
        ? "The store is temporarily unavailable. Please try again."
        : data.message || "Unable to complete this request"
    ), { status: response.status })
  return data
}
export async function region() {
  const { regions } = await medusa<{
    regions: {
      id: string
      currency_code: string
      countries: { iso_2: string }[]
    }[]
  }>("/store/regions", {}, 60)
  const result = regions.find(
    (r) =>
      r.currency_code === "bdt" && r.countries.some((c) => c.iso_2 === "bd")
  )
  if (!result) throw new Error("Bangladesh store configuration is not ready")
  return result
}
export async function products() {
  const r = await region()
  const result = await medusa<{ products: Product[] }>(
    `/store/products?limit=100&region_id=${r.id}&fields=id,handle,title,description,thumbnail,metadata,variants.id,variants.title,variants.manage_inventory,variants.inventory_quantity,*variants.calculated_price`,
    {},
    60
  )
  return result.products.filter((p) => p.metadata?.giftify === true)
}
export const siteUrl = process.env.STOREFRONT_URL || "http://localhost:3000"
