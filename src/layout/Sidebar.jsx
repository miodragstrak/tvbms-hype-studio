import { NavLink } from "react-router-dom"
import { t } from "../i18n/translations"

const workspaces = [
  {
    label: t.nav.dashboard,
    path: "/dashboard",
  },
  {
    label: t.nav.schedule,
    path: "/workspace/schedule",
  },
  {
    label: t.nav.library,
    path: "/workspace/library",
  },
  {
    label: t.nav.assistant,
    path: "/workspace/assistant",
  },
  {
    label: t.nav.distribution,
    path: "/workspace/distribution",
  },
]

export default function Sidebar() {
  return (
    <aside className="w-64 border-r border-white/10 bg-[#081225] p-4 overflow-auto">

      <div className="text-sm uppercase tracking-widest text-white/50 mb-4">
        {t.channels.navigationTitle}
      </div>

      <div className="space-y-2">

        {workspaces.map((workspace) => (
          <NavLink
            key={workspace.path}
            to={workspace.path}
            className={({ isActive }) => `
              block
              rounded-lg
              border
              p-3
              transition
              ${
                isActive
                  ? "border-cyan-300/45 bg-cyan-300/10 text-cyan-100 shadow-[0_0_26px_rgba(103,232,249,0.12)]"
                  : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
              }
            `}
          >
            {workspace.label}
          </NavLink>
        ))}

      </div>

      <div className="mt-8 text-sm uppercase tracking-widest text-white/50 mb-4">
        {t.channels.title}
      </div>

      <div className="space-y-2">

        {t.channels.names.map((channel) => (
          <div
            key={channel}
            className="rounded-lg border border-white/10 bg-black/15 p-3 text-sm text-white/55"
          >
            {channel}
          </div>
        ))}

      </div>

    </aside>
  )
}
