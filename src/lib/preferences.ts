"use client"
import { useSyncExternalStore } from "react"
function subscribe(callback: () => void) {
  window.addEventListener("giftify-preferences", callback)
  window.addEventListener("storage", callback)
  return () => {
    window.removeEventListener("giftify-preferences", callback)
    window.removeEventListener("storage", callback)
  }
}
export function usePreference(key: string, fallback: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) || fallback
      } catch {
        return fallback
      }
    },
    () => fallback
  )
  const update = (value: string) => {
    try {
      localStorage.setItem(key, value)
      window.dispatchEvent(new Event("giftify-preferences"))
    } catch {
      /* Preferences are optional when browser storage is unavailable. */
    }
  }
  return [value, update] as const
}
