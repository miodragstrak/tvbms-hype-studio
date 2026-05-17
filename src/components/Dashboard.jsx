import { Link } from "react-router-dom"
import { t } from "../i18n/translations"

const channelNames =
  t.channels.names

const quickActions =
  t.dashboard.quickActionLabels

function timeToMinutes(time) {
  const [hours, minutes] =
    time.split(":").map(Number)

  return hours * 60 + minutes
}

function flattenSchedule(schedule) {
  if (Array.isArray(schedule)) {
    return schedule
  }

  return Object.values(schedule).flat()
}

function getScheduleSignals(schedule) {
  const movies =
    flattenSchedule(schedule)

  const channelSchedules =
    Array.isArray(schedule)
      ? {
          primary: schedule,
        }
      : schedule

  const conflicts =
    Object.values(channelSchedules).reduce((count, moviesForChannel) => {
      const orderedMovies =
        [...moviesForChannel].sort((firstMovie, secondMovie) =>
          timeToMinutes(firstMovie.start) - timeToMinutes(secondMovie.start),
        )

      return count + orderedMovies.reduce((channelCount, movie, index) => {
        const nextMovie =
          orderedMovies[index + 1]

        if (!nextMovie) {
          return channelCount
        }

        const endMinutes =
          timeToMinutes(movie.start) + movie.duration

        return nextMovie && timeToMinutes(nextMovie.start) < endMinutes
          ? channelCount + 1
          : channelCount
      }, 0)
    }, 0)

  const deadAirGaps =
    Object.values(channelSchedules).reduce((count, moviesForChannel) => {
      const orderedMovies =
        [...moviesForChannel].sort((firstMovie, secondMovie) =>
          timeToMinutes(firstMovie.start) - timeToMinutes(secondMovie.start),
        )

      return count + orderedMovies.reduce((channelCount, movie, index) => {
        const nextMovie =
          orderedMovies[index + 1]

        if (!nextMovie) {
          return channelCount
        }

        const gapMinutes =
          timeToMinutes(nextMovie.start) - (timeToMinutes(movie.start) + movie.duration)

        return gapMinutes > 4
          ? channelCount + 1
          : channelCount
      }, 0)
    }, 0)

  return {
    confidence: conflicts > 0 ? "78%" : deadAirGaps > 0 ? "86%" : "94%",
    conflicts,
    deadAirGaps,
    movieCount: movies.length,
    premiereCount: movies.filter((movie) => movie.title === "The Matrix").length,
  }
}

function StatusDot({
  tone,
}) {
  const toneClass =
    tone === "red"
      ? "bg-red-400 shadow-[0_0_18px_rgba(248,113,113,0.85)]"
      : tone === "amber"
      ? "bg-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.8)]"
      : "bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]"

  return (
    <span className={`h-2 w-2 rounded-full ${toneClass}`} />
  )
}

function MetricCard({
  detail,
  label,
  tone = "green",
  value,
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_50px_rgba(0,0,0,0.22)]">

      <div className="flex items-center justify-between gap-3">

        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
          {label}
        </div>

        <StatusDot tone={tone} />

      </div>

      <div className="mt-3 text-2xl font-bold text-white">
        {value}
      </div>

      <div className="mt-1 text-xs text-white/45">
        {detail}
      </div>

    </div>
  )
}

function ConsoleSection({
  children,
  kicker,
  title,
  to,
}) {
  const Component =
    to ? Link : "div"

  return (
    <Component
      className="block rounded-lg border border-white/10 bg-[#071123]/85 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_22px_70px_rgba(0,0,0,0.28)] backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-cyan-300/35 hover:bg-[#0a172f]"
      to={to}
    >

      <div className="flex items-start justify-between gap-3">

        <div>

          <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-200/45">
            {kicker}
          </div>

          <div className="mt-1 text-sm font-bold text-white">
            {title}
          </div>

        </div>

        <div className="h-1.5 w-10 rounded-full bg-linear-to-r from-cyan-300 via-emerald-300 to-yellow-300 shadow-[0_0_24px_rgba(103,232,249,0.35)]" />

      </div>

      <div className="mt-4">
        {children}
      </div>

    </Component>
  )
}

export default function Dashboard({
  schedule,
}) {
  const signals =
    getScheduleSignals(schedule)

  return (
    <section className="h-full overflow-auto bg-[#020817] p-5">

      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#050c1a] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.36)]">

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(250,204,21,0.16),transparent_34%),radial-gradient(circle_at_78%_12%,rgba(34,211,238,0.16),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.06),transparent_45%)]" />

        <div className="relative">

          <div className="mb-5 flex items-end justify-between gap-6">

            <div>

              <div className="text-xs font-bold uppercase tracking-[0.26em] text-cyan-200/55">
                {t.dashboard.kicker}
              </div>

              <h1 className="mt-2 text-3xl font-bold tracking-wide text-white">
                {t.dashboard.title}
              </h1>

            </div>

            <div className="grid grid-cols-3 gap-3 text-right">

              <MetricCard
                detail={t.dashboard.details.regionalPlayout}
                label={t.dashboard.labels.channels}
                value={channelNames.length}
              />

              <MetricCard
                detail={t.dashboard.details.crossFeedAssets}
                label={t.dashboard.labels.movies}
                value={signals.movieCount}
              />

              <MetricCard
                detail={t.dashboard.details.scheduleModel}
                label={t.dashboard.labels.confidence}
                tone={signals.conflicts > 0 ? "red" : signals.deadAirGaps > 0 ? "amber" : "green"}
                value={signals.confidence}
              />

            </div>

          </div>

          <div className="grid grid-cols-3 gap-4">

            <ConsoleSection
              kicker={t.dashboard.channelOperations}
              title={t.dashboard.regionalFeedStatus}
              to="/workspace/schedule"
            >

              <div className="space-y-3">

                {channelNames.map((channel, index) => (
                  <div
                    key={channel}
                    className="flex items-center justify-between gap-3 rounded-md border border-white/10 bg-black/20 px-3 py-2"
                  >

                    <div>

                      <div className="text-sm font-semibold text-white/90">
                        {channel}
                      </div>

                      <div className="text-xs text-white/40">
                        {t.dashboard.messages.feedLocked.replace("{number}", index + 1)}
                      </div>

                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-200">
                      <StatusDot />
                      {t.dashboard.messages.onAir}
                    </div>

                  </div>
                ))}

              </div>

            </ConsoleSection>

            <ConsoleSection
              kicker={t.dashboard.aiAssistant}
              title={t.dashboard.schedulingIntelligence}
              to="/workspace/assistant"
            >

              <div className="grid grid-cols-2 gap-3">

                <MetricCard
                  detail={t.dashboard.details.collisionWarnings}
                  label={t.dashboard.labels.conflicts}
                  tone={signals.conflicts > 0 ? "red" : "green"}
                  value={signals.conflicts}
                />

                <MetricCard
                  detail={t.dashboard.details.deadAirWindows}
                  label={t.dashboard.labels.gaps}
                  tone={signals.deadAirGaps > 0 ? "amber" : "green"}
                  value={signals.deadAirGaps}
                />

              </div>

              <div className="mt-3 rounded-md border border-cyan-300/20 bg-cyan-300/5 p-3 text-sm text-cyan-50/75">
                {t.dashboard.messages.primeTime}
              </div>

            </ConsoleSection>

            <ConsoleSection
              kicker={t.dashboard.programmingOverview}
              title={t.dashboard.lineupConfidence}
              to="/workspace/schedule"
            >

              <div className="space-y-3 text-sm">

                <div className="flex items-center justify-between rounded-md bg-white/5 px-3 py-2">
                  <span className="text-white/60">{t.dashboard.messages.lineupToday}</span>
                  <span className="font-bold text-white">{signals.movieCount} {t.dashboard.messages.blocks}</span>
                </div>

                <div className="flex items-center justify-between rounded-md bg-white/5 px-3 py-2">
                  <span className="text-white/60">{t.dashboard.messages.premieres}</span>
                  <span className="font-bold text-cyan-100">{signals.premiereCount}</span>
                </div>

                <div className="flex items-center justify-between rounded-md bg-white/5 px-3 py-2">
                  <span className="text-white/60">{t.dashboard.messages.deadAirWarnings}</span>
                  <span className="font-bold text-amber-100">{signals.deadAirGaps}</span>
                </div>

              </div>

            </ConsoleSection>

            <ConsoleSection
              kicker={t.dashboard.contentLibrary}
              title={t.dashboard.rightsInventory}
              to="/workspace/library"
            >

              <div className="grid grid-cols-2 gap-3">

                <MetricCard
                  detail={t.dashboard.details.licensedToday}
                  label={t.dashboard.labels.available}
                  value="184"
                />

                <MetricCard
                  detail={t.dashboard.messages.trendingGenres}
                  label={t.dashboard.labels.trending}
                  value="2"
                />

              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-white/55">
                <div className="rounded-md border border-amber-300/20 bg-amber-300/5 p-3">{t.dashboard.messages.missingRegionalDubs}</div>
                <div className="rounded-md border border-red-300/20 bg-red-300/5 p-3">{t.dashboard.messages.expiringRights}</div>
              </div>

            </ConsoleSection>

            <ConsoleSection
              kicker={t.dashboard.distribution}
              title={t.dashboard.operatorsSync}
              to="/workspace/distribution"
            >

              <div className="space-y-3">

                {["SBB", "A1", "Telekom", "HT Eronet"].map((operator, index) => (
                  <div
                    key={operator}
                    className="flex items-center justify-between rounded-md bg-white/5 px-3 py-2 text-sm"
                  >
                    <span className="text-white/70">{operator}</span>
                    <span className={index === 2 ? "text-amber-100" : "text-emerald-200"}>
                      {index === 2 ? t.dashboard.messages.syncDrift : t.dashboard.messages.available}
                    </span>
                  </div>
                ))}

              </div>

            </ConsoleSection>

            <ConsoleSection
              kicker={t.dashboard.quickActions}
              title={t.dashboard.operationalCommands}
            >

              <div className="grid grid-cols-2 gap-3">

                {quickActions.map((action, index) => (
                  <Link
                    key={action}
                    to={index === 1 ? "/workspace/distribution" : index === 3 ? "/workspace/assistant" : "/workspace/schedule"}
                    className={`
                      rounded-lg
                      border
                      px-3
                      py-3
                      text-left
                      text-sm
                      font-bold
                      transition
                      hover:-translate-y-0.5
                      ${
                        index === 3
                          ? "border-red-400/40 bg-red-400/10 text-red-100 shadow-[0_0_28px_rgba(248,113,113,0.14)]"
                          : "border-white/10 bg-white/5 text-white/85 hover:border-cyan-300/40 hover:bg-cyan-300/10"
                      }
                    `}
                  >
                    {action}
                  </Link>
                ))}

              </div>

            </ConsoleSection>

          </div>

        </div>

      </div>

    </section>
  )
}
