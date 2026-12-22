"use client"
import { usePreference } from "@/lib/preferences"
import { Lang, text, Product } from "@/lib/types"
import { ProductGrid } from "./catalog"
function read(value: string): string[] {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed)
      ? parsed.filter((v) => typeof v === "string").slice(0, 100)
      : []
  } catch {
    return []
  }
}
export function SaveGift({ handle, lang }: { handle: string; lang: Lang }) {
  const [value, setValue] = usePreference("giftify-saved", "[]")
  const saved = read(value)
  const exists = saved.includes(handle)
  return (
    <button
      className="secondary save-gift"
      aria-pressed={exists}
      onClick={() =>
        setValue(
          JSON.stringify(
            exists ? saved.filter((h) => h !== handle) : [...saved, handle]
          )
        )
      }
    >
      {exists ? "♥" : "♡"}{" "}
      {text(
        lang,
        exists ? "Saved for later" : "Save for later",
        exists ? "সংরক্ষিত" : "পরে দেখার জন্য রাখুন"
      )}
    </button>
  )
}
export function SavedGifts({ items, lang }: { items: Product[]; lang: Lang }) {
  const [value] = usePreference("giftify-saved", "[]")
  const saved = read(value)
  return (
    <ProductGrid
      items={items.filter((p) => saved.includes(p.handle))}
      lang={lang}
    />
  )
}
