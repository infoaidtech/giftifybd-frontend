import DesignPage from "@/components/design-page"
import type { Lang } from "@/lib/types"
export const dynamic = "force-dynamic"
export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params
  return { title: lang === "bn" ? "সব উপহার" : "All gifts", alternates: { canonical: `/${lang}/shop`, languages: { en: "/en/shop", bn: "/bn/shop" } } }
}
export default async function Shop({ params, searchParams }: { params: Promise<{ lang: Lang }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <DesignPage lang={(await params).lang} page="shop/index.html" query={await searchParams} />
}
