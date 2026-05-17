import { useState } from "react"
import hypeLogo from "../assets/hype-logo-header.png"
import { t } from "../i18n/translations"

const accessCode =
  "krych06"

const storageKey =
  "tvbms-studio-access"

export default function AccessGate({
  onUnlock,
}) {
  const [code, setCode] =
    useState("")

  const [error, setError] =
    useState("")

  function handleSubmit(event) {
    event.preventDefault()

    if (code.trim() !== accessCode) {
      setError("Invalid access code")

      return
    }

    localStorage.setItem(storageKey, "granted")
    onUnlock()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020817] px-6 text-white">

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(250,204,21,0.18),transparent_34%),radial-gradient(circle_at_78%_22%,rgba(34,211,238,0.16),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.06),transparent_48%)]" />

      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-cyan-300/60 to-transparent" />

      <form
        className="route-enter relative w-full max-w-md rounded-lg border border-white/10 bg-[#071123]/90 p-6 shadow-[0_32px_120px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur"
        onSubmit={handleSubmit}
      >

        <div className="mx-auto flex h-20 w-28 items-center justify-center overflow-hidden rounded-lg border border-yellow-200/40 bg-yellow-300 shadow-[0_0_42px_rgba(250,204,21,0.22)]">
          <img
            src={hypeLogo}
            alt="Hype"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-6 text-center">

          <h1 className="text-3xl font-bold tracking-wide">
            {t.app.name}
          </h1>

          <div className="mt-2 text-xs font-bold uppercase tracking-[0.24em] text-cyan-200/55">
            Authorized Broadcast Operations Preview
          </div>

        </div>

        <div className="mt-8">

          <label
            className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/45"
            htmlFor="access-code"
          >
            Access code
          </label>

          <input
            id="access-code"
            type="password"
            value={code}
            autoFocus
            className="mt-3 w-full rounded-lg border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/20"
            placeholder="Enter preview code"
            onChange={(event) => {
              setCode(event.target.value)
              setError("")
            }}
          />

          {error ? (
            <div className="mt-3 rounded-md border border-red-400/35 bg-red-400/10 px-3 py-2 text-sm text-red-100">
              {error}
            </div>
          ) : null}

        </div>

        <button
          type="submit"
          className="mt-6 w-full rounded-lg border border-yellow-200/50 bg-yellow-300 px-4 py-3 font-bold text-[#10150d] shadow-[0_0_34px_rgba(250,204,21,0.2)] transition duration-300 hover:-translate-y-0.5 hover:bg-yellow-200 hover:shadow-[0_0_42px_rgba(250,204,21,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-200"
        >
          Enter Studio
        </button>

      </form>

    </div>
  )
}
