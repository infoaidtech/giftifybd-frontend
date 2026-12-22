import DesignPage from "@/components/design-page"
import type { Lang } from "@/lib/types"
export const metadata = { robots: { index: false, follow: false } }
export default async function Page({ params }: { params: Promise<{ lang: Lang }> }) {
 return <DesignPage lang={(await params).lang} page="orders/index.html" initialAction="" accountForm />
}
