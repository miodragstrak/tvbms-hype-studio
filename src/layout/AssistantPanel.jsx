import { t } from "../i18n/translations"

const severityStyles = {
  critical: {
    badge: "bg-red-400 text-[#210606]",
    border: "border-red-400/50",
    glow: "shadow-[0_0_30px_rgba(248,113,113,0.18)]",
    text: "text-red-200",
  },
  warning: {
    badge: "bg-amber-300 text-[#211403]",
    border: "border-amber-300/50",
    glow: "shadow-[0_0_30px_rgba(251,191,36,0.16)]",
    text: "text-amber-100",
  },
  info: {
    badge: "bg-cyan-300 text-[#04111d]",
    border: "border-cyan-300/45",
    glow: "shadow-[0_0_30px_rgba(103,232,249,0.14)]",
    text: "text-cyan-100",
  },
}

function timeToMinutes(time) {
  const [hours, minutes] =
    time.split(":").map(Number)

  return hours * 60 + minutes
}

function minutesToTime(totalMinutes) {
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`
}

function getEndMinutes(movie) {
  return timeToMinutes(movie.start) + movie.duration
}

function getChannelSchedule(schedule, selectedMovie) {
  if (!selectedMovie) {
    return []
  }

  if (Array.isArray(schedule)) {
    return schedule
  }

  const channelEntry =
    Object.values(schedule).find((movies) =>
      movies.some((movie) => movie.id === selectedMovie.id),
    )

  return channelEntry ?? []
}

function getBroadcastIntelligence(schedule, selectedMovie) {
  const channelSchedule =
    getChannelSchedule(schedule, selectedMovie)

  const orderedSchedule =
    [...channelSchedule].sort((firstMovie, secondMovie) =>
      timeToMinutes(firstMovie.start) - timeToMinutes(secondMovie.start),
    )

  const selectedIndex =
    orderedSchedule.findIndex((movie) => movie.id === selectedMovie?.id)

  const previousMovie =
    orderedSchedule[selectedIndex - 1]

  const nextMovie =
    orderedSchedule[selectedIndex + 1]

  const selectedStart =
    selectedMovie ? timeToMinutes(selectedMovie.start) : 0

  const selectedEnd =
    selectedMovie ? getEndMinutes(selectedMovie) : 0

  const previousOverlap =
    previousMovie && getEndMinutes(previousMovie) > selectedStart

  const nextOverlap =
    nextMovie && timeToMinutes(nextMovie.start) < selectedEnd

  const previousGap =
    previousMovie
      ? selectedStart - getEndMinutes(previousMovie)
      : null

  const nextGap =
    nextMovie
      ? timeToMinutes(nextMovie.start) - selectedEnd
      : null

  const gaps =
    [
      previousGap > 4
        ? {
            duration: previousGap,
            label: `${minutesToTime(getEndMinutes(previousMovie))} - ${selectedMovie.start}`,
            position: "before",
          }
        : null,
      nextGap > 4
        ? {
            duration: nextGap,
            label: `${minutesToTime(selectedEnd)} - ${nextMovie.start}`,
            position: "after",
          }
        : null,
    ].filter(Boolean)

  const overlaps =
    [
      previousOverlap
        ? {
            duration: getEndMinutes(previousMovie) - selectedStart,
            title: previousMovie.title,
          }
        : null,
      nextOverlap
        ? {
            duration: selectedEnd - timeToMinutes(nextMovie.start),
            title: nextMovie.title,
          }
        : null,
    ].filter(Boolean)

  const riskLevel =
    overlaps.length > 0
      ? "critical"
      : gaps.length > 0
      ? "warning"
      : "info"

  const recommendations =
    [
      overlaps.length > 0
        ? "Resolve collision by pushing the downstream break or trimming transition padding."
        : "No hard collision detected for this selected item.",
      gaps.length > 0
        ? "Fill open airtime with a regional promo, bumper, or compliance ident."
        : "Continuity is tight enough for uninterrupted playout.",
      selectedMovie?.duration > 130
        ? "Schedule a mid-roll promo checkpoint for long-form retention."
        : "Keep standard promo rotation around this shorter slot.",
    ]

  const engagement =
    selectedMovie?.duration > 130
      ? "High dwell potential"
      : "Fast rotation opportunity"

  return {
    engagement,
    gaps,
    overlaps,
    recommendations,
    riskLevel,
  }
}

function AlertCard({
  detail,
  severity,
  title,
}) {
  const styles =
    severityStyles[severity]

  return (
    <div className={`rounded-lg border ${styles.border} ${styles.glow} bg-white/5 p-3`}>

      <div className="flex items-center justify-between gap-3">

        <div className={`text-xs font-bold uppercase tracking-[0.2em] ${styles.text}`}>
          {title}
        </div>

        <div className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${styles.badge}`}>
          {severity}
        </div>

      </div>

      <div className="mt-2 text-sm text-white/70">
        {detail}
      </div>

    </div>
  )
}

export default function AssistantPanel({
  schedule,
  selectedMovie,
}) {
  const intelligence =
    getBroadcastIntelligence(schedule, selectedMovie)

  return (
    <aside className="w-80 border-l border-white/10 bg-[#081225] p-4 overflow-auto">

      <div className="mb-4">

        <div className="text-sm uppercase tracking-widest text-white/50">
          {t.assistant.title}
        </div>

        <div className="mt-1 text-xs uppercase tracking-[0.22em] text-cyan-200/50">
          {t.assistant.subtitle}
        </div>

      </div>

      {!selectedMovie ? (

        <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm text-white/45">
          {t.assistant.selectPrompt}
        </div>

      ) : (

        <div className="space-y-4">

          <div className="rounded-lg border border-white/10 bg-white/5 p-4">

            <div className="text-xs uppercase tracking-[0.22em] text-white/40">
              {t.assistant.selectedAsset}
            </div>

            <div className="mt-2 text-2xl font-bold">
              {selectedMovie.title}
            </div>

            <div className="mt-2 text-sm text-white/50">
              {selectedMovie.channel ?? t.assistant.primaryFeed} / {selectedMovie.start} / {selectedMovie.duration} min
            </div>

            <div className={`mt-4 inline-flex rounded px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${severityStyles[intelligence.riskLevel].badge}`}>
              {intelligence.riskLevel} {t.assistant.risk}
            </div>

          </div>

          <div className="space-y-3">

            {intelligence.overlaps.map((overlap) => (
              <AlertCard
                key={`overlap-${overlap.title}`}
                severity="critical"
                title={t.assistant.overlapDetected}
                detail={`${overlap.duration} minutes conflict with ${overlap.title}.`}
              />
            ))}

            {intelligence.gaps.map((gap) => (
              <AlertCard
                key={`gap-${gap.position}`}
                severity="warning"
                title={gap.position === "before" ? t.assistant.gapBefore : t.assistant.gapAfter}
                detail={`${gap.duration} minutes open from ${gap.label}.`}
              />
            ))}

            {intelligence.overlaps.length === 0 && intelligence.gaps.length === 0 ? (
              <AlertCard
                severity="info"
                title={t.assistant.continuityClear}
                detail={t.assistant.continuityDetail}
              />
            ) : null}

          </div>

          <div className="space-y-3">

            <div className="text-xs font-bold uppercase tracking-[0.22em] text-white/40">
              {t.assistant.recommendations}
            </div>

            {intelligence.recommendations.map((recommendation) => (
              <div
                key={recommendation}
                className="rounded-lg border border-cyan-300/20 bg-cyan-300/5 p-3 text-sm text-cyan-50/80"
              >
                {recommendation}
              </div>
            ))}

          </div>

          <div className="rounded-lg border border-white/10 bg-black/20 p-4">

            <div className="text-xs font-bold uppercase tracking-[0.22em] text-white/40">
              {t.assistant.engagementIndicators}
            </div>

            <div className="mt-3 text-lg font-bold text-cyan-100">
              {intelligence.engagement}
            </div>

            <div className="mt-3 h-2 rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-cyan-300 via-emerald-300 to-yellow-300"
                style={{
                  width: selectedMovie.duration > 130 ? "82%" : "64%",
                }}
              />
            </div>

          </div>

        </div>

      )}

    </aside>
  )
}
