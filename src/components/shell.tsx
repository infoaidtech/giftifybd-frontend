"use client"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect } from "react"
import { usePreference } from "@/lib/preferences"
import { Lang, text } from "@/lib/types"
export function Header({ lang }: { lang: Lang }) {
  const path = usePathname()
  const [theme, setTheme] = usePreference("giftify-theme", "light")
  const dark = theme === "dark"
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  return (
    <>
      <div className="announcement">
        {text(
          lang,
          "A little thought. A lot of love.",
          "একটু ভাবনা, অনেকটা ভালোবাসা।"
        )}{" "}
        <span>GiftifyBD</span>
      </div>
      <header className="header">
        <Link href={`/${lang}`} className="brand" aria-label="GiftifyBD home">
          <Image
            src="/assets/raspberry.svg"
            alt="GiftifyBD"
            width="180"
            height="64"
          />
        </Link>
        <nav aria-label={text(lang, "Main navigation", "প্রধান নেভিগেশন")}>
          <Link href={`/${lang}/shop`}>
            {text(lang, "All gifts", "সব উপহার")}
          </Link>
          <Link href={`/${lang}/shop?occasion=birthday`}>
            {text(lang, "Birthdays", "জন্মদিন")}
          </Link>
          <Link href={`/${lang}/shop?occasion=anniversary`}>
            {text(lang, "Anniversaries", "বার্ষিকী")}
          </Link>
        </nav>
        <div className="header-actions">
          <Link
            href={path.replace(/^\/(en|bn)/, lang === "bn" ? "/en" : "/bn")}
            lang={lang === "bn" ? "en" : "bn"}
          >
            {lang === "bn" ? "EN" : "বাংলা"}
          </Link>
          <button
            className="icon-button"
            aria-label={text(lang, "Switch colour theme", "থিম পরিবর্তন করুন")}
            aria-pressed={dark}
            onClick={() => {
              setTheme(dark ? "light" : "dark")
            }}
          >
            ◐
          </button>
          <Link
            href={`/${lang}/account`}
            aria-label={text(lang, "My account", "আমার অ্যাকাউন্ট")}
          >
            ♙
          </Link>
          <Link
            href={`/${lang}/saved`}
            aria-label={text(lang, "Saved gifts", "সংরক্ষিত উপহার")}
          >
            ♡
          </Link>
          <Link className="bag-link" href={`/${lang}/cart`}>
            {text(lang, "Bag", "ব্যাগ")} ↗
          </Link>
        </div>
      </header>
    </>
  )
}
export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer>
      <div>
        <strong className="wordmark">GiftifyBD</strong>
        <p>
          {text(
            lang,
            "Thoughtfully chosen. Joyfully given.",
            "যত্ন করে বেছে নিন, আনন্দে উপহার দিন।"
          )}
        </p>
      </div>
      <nav aria-label="Footer">
        {[
          ["delivery", "Delivery", "ডেলিভারি"],
          ["returns", "Returns", "ফেরত"],
          ["privacy", "Privacy", "গোপনীয়তা"],
          ["terms", "Terms", "শর্তাবলি"],
          ["contact", "Contact", "যোগাযোগ"],
        ].map(([slug, en, bn]) => (
          <Link key={slug} href={`/${lang}/${slug}`}>
            {text(lang, en, bn)}
          </Link>
        ))}
      </nav>
      <p className="fine">
        {text(
          lang,
          "Development preview · Sample catalog · Payments are not live",
          "ডেভেলপমেন্ট প্রিভিউ · নমুনা পণ্য · সরাসরি পেমেন্ট চালু নয়"
        )}
      </p>
    </footer>
  )
}
