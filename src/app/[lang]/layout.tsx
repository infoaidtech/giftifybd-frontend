/* eslint-disable @next/next/no-css-tags -- Preserve the supplied v10 CSS byte-for-byte and in its original cascade order. */
import type { Metadata } from "next"
import { notFound } from "next/navigation"
export function generateStaticParams() { return [{ lang: "en" }, { lang: "bn" }] }
import { themeBootstrap } from "@/lib/theme"
import { siteUrl } from "@/lib/medusa"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GiftifyBD — Thoughtful gifts",
    template: "%s | GiftifyBD",
  },
  description:
    "Discover thoughtful gifts for birthdays, anniversaries and everyday moments in Bangladesh.",
  robots:
    process.env.STORE_LIVE === "yes"
      ? { index: true, follow: true }
      : { index: false, follow: false },
}
export default async function RootLayout({
  children, params,
}: {
  children: React.ReactNode
  params: Promise<{ lang?: string }>
}) {
  const { lang } = await params
  if (lang !== "en" && lang !== "bn") notFound()
  return (
    <html lang={lang === "bn" ? "bn" : "en"} suppressHydrationWarning>
      <head>
        <script id="giftify-theme-init" dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
        <link rel="stylesheet" href="/v15/style.css" />
        <link rel="stylesheet" href="/v15/midnight.css" />
        <link rel="stylesheet" href="/v15/checkout.css" />
        <link rel="stylesheet" href="/v10/theme-paint.css" />
        <link rel="stylesheet" href="/v10/control-tokens.css" />
        <link rel="stylesheet" href="/v10/controls.css" />
      </head>
      <body>{children}</body>
    </html>
  )
}
