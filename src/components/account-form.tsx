"use client"

import { useState } from "react"
import { createRoot, type Root } from "react-dom/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type AccountFormOptions = {
  target: HTMLElement
  register: boolean
  bn: boolean
  onMode: () => void
  onAuthenticate: (values: Record<string, FormDataEntryValue>) => Promise<void>
}

declare global {
  interface Window {
    giftifyAccountForm?: (options: AccountFormOptions) => void
    giftifyUnmountAccountForm?: () => void
  }
}

function AccountForm({ register, bn, onMode, onAuthenticate }: AccountFormOptions) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const t = (en: string, bangla: string) => bn ? bangla : en
  const title = register ? t("Create an account", "অ্যাকাউন্ট তৈরি করুন") : t("Sign in", "সাইন ইন")
  const submit = register ? t("Create account", "অ্যাকাউন্ট তৈরি করুন") : t("Sign in", "সাইন ইন")
  const field = (name: string, label: string, props: React.ComponentProps<typeof Input>) => {
    const message = fieldErrors[name]
    return <label>{label}<Input {...props} name={name} required aria-label={label}
      aria-invalid={message ? true : undefined}
      aria-describedby={message ? `account-${name}-error` : undefined}
      onInvalid={event => {
        const input = event.currentTarget
        setFieldErrors(errors => ({ ...errors, [name]: input.validationMessage }))
      }}
      onInput={event => {
        if (!(name in fieldErrors)) return
        const input = event.currentTarget
        setFieldErrors(errors => ({ ...errors, [name]: input.validity.valid ? "" : input.validationMessage }))
      }}
    />{message && <small id={`account-${name}-error`} className="formError fieldError">{message}</small>}</label>
  }
  return <form id="customerForm" className="accountForm" data-react-account="true" onSubmit={async event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    try { await onAuthenticate(values) }
    catch (failure) { setError(failure instanceof Error ? failure.message : t("Please try again.", "আবার চেষ্টা করুন।")) }
    finally { setBusy(false) }
  }}>
    <h2>{title}</h2>
    <div className="shippingFields">
      {register && field("first_name", t("Name", "নাম"), { autoComplete: "given-name", maxLength: 80 })}
      {field("email", t("Email", "ইমেইল"), { type: "email", autoComplete: "email" })}
      {field("password", t("Password", "পাসওয়ার্ড"), { type: "password", minLength: 8, maxLength: 128, autoComplete: register ? "new-password" : "current-password" })}
    </div>
    <p className="formError" role="alert">{error}</p>
    <Button disabled={busy} aria-busy={busy || undefined} aria-label={busy ? `${submit} — ${t("Please wait", "অপেক্ষা করুন")}` : undefined}>{submit}</Button><Button variant="link" type="button" id="accountMode" onClick={onMode}>{register ? t("Already have an account?", "অ্যাকাউন্ট আছে?") : t("Create an account", "অ্যাকাউন্ট তৈরি করুন")}</Button>
  </form>
}

export function installAccountForm() {
  let root: Root | undefined
  let container: HTMLElement | undefined
  const unmount = () => { root?.unmount(); root = undefined; container = undefined }
  window.giftifyUnmountAccountForm = unmount
  window.giftifyAccountForm = options => {
    if (container !== options.target) {
      unmount()
      container = options.target
      root = createRoot(container)
    }
    root!.render(<AccountForm key={options.register ? "register" : "login"} {...options} />)
  }
  return () => { unmount(); delete window.giftifyAccountForm; delete window.giftifyUnmountAccountForm }
}
