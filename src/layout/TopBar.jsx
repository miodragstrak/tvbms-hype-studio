import { Link } from "react-router-dom"
import { t } from "../i18n/translations"
import hypeLogo from "../assets/hype-logo-header.png"

export default function TopBar() {
  return (
    <header className="h-16 border-b border-white/10 bg-[#020817] flex items-center justify-between px-6">

      <Link
        to="/dashboard"
        className="group flex items-center gap-3 rounded-lg outline-none transition duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-cyan-300"
      >

        <div className="flex h-11 w-16 items-center justify-center overflow-hidden rounded-md border border-white/10 bg-yellow-300 shadow-[0_0_26px_rgba(250,204,21,0.12)] transition duration-300 group-hover:border-yellow-200/70 group-hover:shadow-[0_0_32px_rgba(250,204,21,0.22)]">
          <img
            src={hypeLogo}
            alt="Hype"
            className="h-full w-full object-contain"
          />
        </div>

        <div>

        <div className="text-xl font-semibold tracking-wide">
          {t.app.name}
        </div>

        <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/45">
          {t.app.subtitle}
        </div>

        </div>

      </Link>

      <div className="flex items-center gap-3">

        <div className="rounded-lg border border-emerald-300/25 bg-emerald-300/10 px-4 py-2 shadow-[0_0_24px_rgba(110,231,183,0.12)]">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-200/70">
            {t.status.playout}
          </div>
          <div className="text-sm font-bold text-emerald-100">
            {t.status.stable}
          </div>
        </div>

        <div className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 shadow-[0_0_24px_rgba(103,232,249,0.1)]">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/70">
            {t.status.aiModel}
          </div>
          <div className="text-sm font-bold text-cyan-100">
            {t.status.armed}
          </div>
        </div>

        <div className="rounded-lg border border-amber-300/25 bg-amber-300/10 px-4 py-2 shadow-[0_0_24px_rgba(251,191,36,0.1)]">
          <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-100/70">
            {t.status.regionalSync}
          </div>
          <div className="text-sm font-bold text-amber-100">
            {t.status.watch}
          </div>
        </div>

      </div>

    </header>
  )
}
