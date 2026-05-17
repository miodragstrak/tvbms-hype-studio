import { t } from "../i18n/translations"

function flattenSchedule(schedule) {
  if (Array.isArray(schedule)) {
    return schedule
  }

  return Object.values(schedule).flat()
}

function WorkspaceShell({
  children,
  kicker,
  title,
}) {
  return (
    <section className="h-full overflow-auto bg-[#020817] p-6">

      <div className="mb-5">

        <div className="text-xs font-bold uppercase tracking-[0.26em] text-cyan-200/50">
          {kicker}
        </div>

        <h1 className="mt-2 text-3xl font-bold tracking-wide text-white">
          {title}
        </h1>

      </div>

      <div className="grid grid-cols-3 gap-4">
        {children}
      </div>

    </section>
  )
}

function WorkspaceCard({
  children,
  tone = "cyan",
  title,
}) {
  const accent =
    tone === "red"
      ? "from-red-400/20"
      : tone === "amber"
      ? "from-amber-300/20"
      : "from-cyan-300/20"

  return (
    <div className={`rounded-lg border border-white/10 bg-linear-to-br ${accent} to-white/[0.035] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_70px_rgba(0,0,0,0.3)]`}>

      <div className="text-sm font-bold text-white">
        {title}
      </div>

      <div className="mt-4 text-sm text-white/65">
        {children}
      </div>

    </div>
  )
}

export function LibraryWorkspace({
  schedule,
}) {
  const movies =
    flattenSchedule(schedule)

  const uniqueTitles =
    [...new Set(movies.map((movie) => movie.title))]

  return (
    <WorkspaceShell
      kicker={t.workspaces.library.kicker}
      title={t.workspaces.library.title}
    >

      <WorkspaceCard title={t.workspaces.library.availableMovies}>
        <div className="text-3xl font-bold text-white">{uniqueTitles.length}</div>
        <div className="mt-2">{t.workspaces.library.availableText}</div>
      </WorkspaceCard>

      <WorkspaceCard title={t.workspaces.library.trendingGenres}>
        {t.workspaces.library.trendingText}
      </WorkspaceCard>

      <WorkspaceCard
        title={t.workspaces.library.rightsWatch}
        tone="amber"
      >
        {t.workspaces.library.rightsText}
      </WorkspaceCard>

      {uniqueTitles.map((title) => (
        <WorkspaceCard
          key={title}
          title={title}
        >
          {t.workspaces.library.metadataText}
        </WorkspaceCard>
      ))}

    </WorkspaceShell>
  )
}

export function AssistantWorkspace({
  selectedMovie,
}) {
  return (
    <WorkspaceShell
      kicker={t.workspaces.assistant.kicker}
      title={t.workspaces.assistant.title}
    >

      <WorkspaceCard title={t.workspaces.assistant.selectedContext}>
        {selectedMovie
          ? `${selectedMovie.title} je izabran za ${selectedMovie.channel ?? "primarni feed"} u ${selectedMovie.start}.`
          : t.workspaces.assistant.noSelection}
      </WorkspaceCard>

      <WorkspaceCard title={t.workspaces.assistant.optimizer}>
        {t.workspaces.assistant.optimizerText}
      </WorkspaceCard>

      <WorkspaceCard
        title={t.workspaces.assistant.conflictModel}
        tone="amber"
      >
        {t.workspaces.assistant.conflictText}
      </WorkspaceCard>

    </WorkspaceShell>
  )
}

export function DistributionWorkspace() {
  const operators =
    ["SBB", "A1 Croatia", "Telekom Srbija", "HT Eronet", "Mtel"]

  return (
    <WorkspaceShell
      kicker={t.workspaces.distribution.kicker}
      title={t.workspaces.distribution.title}
    >

      {operators.map((operator, index) => (
        <WorkspaceCard
          key={operator}
          title={operator}
          tone={index === 2 ? "amber" : "cyan"}
        >
          {index === 2
            ? t.workspaces.distribution.syncDrift
            : t.workspaces.distribution.available}
        </WorkspaceCard>
      ))}

      <WorkspaceCard
        title={t.workspaces.distribution.outageMonitor}
        tone="red"
      >
        {t.workspaces.distribution.outageText}
      </WorkspaceCard>

    </WorkspaceShell>
  )
}
