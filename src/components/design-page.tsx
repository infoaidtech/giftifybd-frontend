/* eslint-disable @next/next/no-css-tags -- Load the precompiled, reset-free account utilities only on the account route. */
import templates from "@/design/v10/templates.json"
import discovery from "@/design/v10/discovery.mjs"
import reference from "@/lib/catalog-reference.json"
import { products } from "@/lib/medusa"
import type { Lang } from "@/lib/types"
import DesignRuntime from "./design-runtime"
import { notFound } from "next/navigation"

const escape = (s: unknown) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;")
const json = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c")

/** Trusted, versioned v10 markup; customer and catalog values are escaped separately. */
export default async function DesignPage({ lang, page = "index.html", initialAction = "", query = {}, info, accountForm = false }: { lang: Lang; page?: string; initialAction?: string; query?: Record<string, string | string[] | undefined>; info?: {title: string; description: string}; accountForm?: boolean }) {
  const name = `${lang === "bn" ? "bn/" : ""}${page}` as keyof typeof templates
  const template = templates[name]
  if (!template) notFound()
  const catalog = await products()
  let body = template.body
  // Keep the supplied layout while describing the configured development store.
  for (const [from, to] of [
    ["Cash on delivery, bKash or Nagad", "bKash, Nagad or SSLCommerz · Preview only"],
    ["ক্যাশ অন ডেলিভারি, বিকাশ অথবা নগদ", "বিকাশ, নগদ বা SSLCommerz · প্রিভিউ"],
    ["With cash on delivery, the recipient pays the full amount.", "Payments are disabled in this preview."],
    ["ক্যাশ অন ডেলিভারিতে প্রাপক পুরো টাকা দেবেন।", "এই প্রিভিউতে পেমেন্ট বন্ধ রয়েছে।"],
    ["Cash on delivery", "Payments disabled"],
    ["ক্যাশ অন ডেলিভারি", "পেমেন্ট বন্ধ"],
    ["Delivery across Bangladesh", "Dhaka delivery preview"],
    ["Send a gift anywhere in Bangladesh.", "Explore gifts for delivery in Dhaka."],
    ["সারা বাংলাদেশে ডেলিভারি", "ঢাকায় ডেলিভারি প্রিভিউ"],
  ]) body = body.split(from).join(to)
  // Both theme assets participate in the original layout; CSS chooses the
  // correct image before the deferred controller runs, without hiding the page.
  body = body.replace(/<img src="\/assets\/gifts\.webp"[^>]*>/, image =>
    image.replace("<img ", '<img class="heroLight" ') +
    image.replace("<img ", '<img class="heroDark" ').replace("/assets/gifts.webp", "/assets/midnight.webp"))
  // Use the archive's exact DOM, including SVGs, dimensions and native dialogs.
  // Only navigation destinations and public Medusa catalog values are adapted.
  body = body.replace(/(href|action)="\/(?!assets\/)([^"#]*)"/g, (_, attr, path: string) => {
    const target = path.startsWith("bn/") ? `/bn/${path.slice(3)}` : `/en/${path}`
    return `${attr}="${target}"`
  })
  const catalogMatch = body.match(/<script type="application\/json" id="catalog">([\s\S]*?)<\/script>/)
  if (catalogMatch) {
    const rows = JSON.parse(catalogMatch[1]) as unknown[][]
    for (const row of rows) {
      const item = catalog.find(p => p.handle === row[1])
      if (item) { row[2] = item.variants[0]?.calculated_price?.calculated_amount ?? row[2]; row[3] = item.title; row[4] = item.metadata?.title_bn ?? item.title }
    }
    body = body.replace(catalogMatch[0], `<script type="application/json" id="catalog">${json(rows)}</script>`)
  }
  for (const ref of reference) {
    const item = catalog.find(p => p.handle === ref.handle)
    if (!item) continue
    const title = lang === "bn" ? item.metadata?.title_bn || item.title : item.title
    const original = lang === "bn" ? ref.title_bn : ref.title
    const jsonStart = body.indexOf('<script type="application/json"')
    let markup = body.slice(0, jsonStart)
    markup = markup.split(escape(original)).join(escape(title))
    if (original !== escape(original)) markup = markup.split(original).join(escape(title))
    body = markup + body.slice(jsonStart)
    const locale = lang === "bn" ? "bn-BD" : "en-US"
    const amount = item.variants[0]?.calculated_price?.calculated_amount
    if (amount !== undefined) body = body.split(`৳${ref.price.toLocaleString(locale)}`).join(`৳${amount.toLocaleString(locale)}`)
  }
  if (page === "shop/index.html") {
    const extra = body.match(/<script type="application\/json" id="extra">([\s\S]*?)<\/script>/)!
    const [palette, details, collections] = JSON.parse(extra[1]) as [Record<string, string[]>, Record<string, [string[], string, ...unknown[]]>, Record<string, string[]>]
    const q = new URLSearchParams()
    for (const [k, v] of Object.entries(query)) for (const value of Array.isArray(v) ? v : v ? [v] : []) q.append(k, value)
    if (q.has("occasion")) q.set("occ", q.get("occasion")!)
    if (q.has("max")) q.set("maxPrice", q.get("max")!)
    const alias = q.get("filter")
    if (alias === "budget") q.set("budget", "budget")
    else if (alias) q.set("type", alias)
    const collection = collections[q.get("collection") || ""]
    let visible = reference.filter(ref => {
      const p = catalog.find(p => p.handle === ref.handle)
      const price = p?.variants[0]?.calculated_price?.calculated_amount ?? ref.price
      const index = discovery.index({terms: [ref.title, ref.title_bn, ref.keywords].join(" "), tags: ref.tags}, palette, details[ref.key])
      return (!collection || collection.includes(ref.key)) && discovery.matches(index, discovery.words(q.get("q") || "")) &&
        (!q.has("minPrice") || price >= Number(q.get("minPrice"))) && (!q.has("maxPrice") || price <= Number(q.get("maxPrice"))) &&
        ["type", "occ", "who", "color", "delivery", "budget"].every(k => !q.has(k) || q.getAll(k).some(v =>
          k === "color" ? ref.colors.includes(v) : k === "type" ? details[ref.key][1] === v || (v === "flowers" && ref.tags.includes(v)) :
          k === "delivery" ? (v === "dhaka" ? ref.local : !ref.local) :
          k === "budget" ? (v === "budget" ? price < 1000 : v === "mid" ? price >= 1000 && price <= 2000 : price > 2000) : ref.tags.includes(v)))
    })
    if (q.get("sort")) visible = visible.sort((a,b) => (q.get("sort") === "high" ? -1 : 1) * ((catalog.find(p=>p.handle===a.handle)?.variants[0]?.calculated_price?.calculated_amount ?? a.price) - (catalog.find(p=>p.handle===b.handle)?.variants[0]?.calculated_price?.calculated_amount ?? b.price)))
    const cards = [...body.matchAll(/<article[^>]*data-key="([^"]+)"[\s\S]*?<\/article>/g)]
    const ordered = [...visible.map(ref => cards.find(c=>c[1]===ref.key)![0].replace(/<article\s+hidden/, "<article")), ...cards.filter(c=>!visible.some(ref=>ref.key===c[1])).map(c=>c[0].replace(/<article(?:\s+hidden)?/, "<article hidden"))]
    let n = 0
    body = body.replace(/<article[^>]*data-key="([^"]+)"[\s\S]*?<\/article>/g, () => ordered[n++])
    body = body.replace(/(<[^>]*id="matches"[^>]*>)[^<]*/, `$1${visible.length.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")}${lang === "bn" ? "টি উপহার" : " gifts"}`)
  }
  if (info) body = body.replace(/<main[\s\S]*?<\/main>/, `<main class="wrap history"><div class="historyTitle"><h1>${escape(info.title)}</h1></div><p class="intro">${escape(info.description)}</p></main>`)
  if (page === "orders/index.html") {
    body = body.replace(/<p class="intro">[\s\S]*?<\/p>/, `<p class="intro">${lang === "bn" ? "আপনার অ্যাকাউন্ট ও অর্ডার। পেমেন্ট এখনও চালু হয়নি।" : "Your account and orders. Payments are not live yet."}</p>`)
  }
  const data = catalog.map(p => ({ id: p.id, handle: p.handle, variants: p.variants, key: reference.find(r => r.handle === p.handle)?.key })).filter(p => p.key)
  return <>
    {accountForm && <link rel="stylesheet" href="/v10/account.css" />}
    <div id="giftify-design" lang={lang} data-page={template.key} data-action={initialAction} dangerouslySetInnerHTML={{ __html: body }} />
    <script id="medusa-catalog" type="application/json" dangerouslySetInnerHTML={{ __html: json(data) }} />
    <DesignRuntime lang={lang} accountForm={accountForm} />
  </>
}
