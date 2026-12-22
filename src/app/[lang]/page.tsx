import DesignPage from "@/components/design-page"
import type { Lang } from "@/lib/types"
export const revalidate = 60
export async function generateMetadata({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params
  return { title: lang === "bn" ? "বাংলাদেশে অনলাইন উপহারের দোকান" : "Online Gift Shop in Bangladesh | Flowers & Gift Boxes", alternates: { canonical: `/${lang}`, languages: { en: "/en", bn: "/bn" } } }
}
export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  return <DesignPage lang={(await params).lang} />
}
