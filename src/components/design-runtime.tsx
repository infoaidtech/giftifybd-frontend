"use client"
import { useEffect } from "react"
import type { Lang } from "@/lib/types"
export default function DesignRuntime({ lang, accountForm = false }: { lang: Lang; accountForm?: boolean }) {
  useEffect(() => {
    document.documentElement.lang = lang
    document.body.dataset.page = document.getElementById("giftify-design")?.dataset.page || ""
    // Archive links deliberately use full document navigation: the original
    // accessible dialog/controller lifecycle runs once for each server page.
    if (document.getElementById("giftify-controller")) return
    let cancelled = false
    let cleanup: (() => void) | undefined
    async function start() {
      if (accountForm) {
        const { installAccountForm } = await import("./account-form")
        if (cancelled) return
        cleanup = installAccountForm()
      }
      if (cancelled || document.getElementById("giftify-controller")) return
      const script = document.createElement("script")
      script.id = "giftify-controller"
      script.src = "/v10/runtime.js"
      document.body.appendChild(script)
    }
    void start()
    return () => { cancelled = true; cleanup?.() }
  }, [lang, accountForm])
  return null
}
