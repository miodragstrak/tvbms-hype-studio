import { useMemo, useState } from "react"
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { t } from "../i18n/translations"

const hours = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
]

const channels = [
  {
    id: "serbia",
    label: t.channels.names[0],
    region: "RS",
  },
  {
    id: "croatia",
    label: t.channels.names[1],
    region: "HR",
  },
  {
    id: "bosnia",
    label: t.channels.names[2],
    region: "BA",
  },
  {
    id: "montenegro",
    label: t.channels.names[3],
    region: "ME",
  },
]

const hourWidth = 192
const minuteWidth = hourWidth / 60
const snapMinutes = 5
const snapWidth = minuteWidth * snapMinutes
const laneWidth = hourWidth * hours.length
const timelineStartMinutes = 8 * 60
const maxTimelineMinutes = (hours.length - 1) * 60

function timeToMinutes(time) {
  const [hoursValue, minutesValue] =
    time.split(":").map(Number)

  return hoursValue * 60 + minutesValue
}

function minutesToTime(totalMinutes) {
  const hoursValue =
    Math.floor(totalMinutes / 60)

  const minutesValue =
    totalMinutes % 60

  return `${String(hoursValue).padStart(2, "0")}:${String(minutesValue).padStart(2, "0")}`
}

function roundToFiveMinutes(minutes) {
  return Math.round(minutes / snapMinutes) * snapMinutes
}

function getEndTime(item) {
  return item.startMinutes + item.duration
}

function detectGapsAndOverlaps(items) {
  const sortedItems =
    [...items].sort((firstItem, secondItem) =>
      firstItem.startMinutes - secondItem.startMinutes,
    )

  const overlapIds =
    new Set()

  const gaps =
    []

  sortedItems.forEach((item, index) => {
    const nextItem =
      sortedItems[index + 1]

    if (!nextItem) {
      return
    }

    const endMinutes =
      getEndTime(item)

    if (nextItem.startMinutes < endMinutes) {
      overlapIds.add(item.id)
      overlapIds.add(nextItem.id)

      return
    }

    const gapDuration =
      nextItem.startMinutes - endMinutes

    if (gapDuration > 4) {
      gaps.push({
        id: `${item.id}-${nextItem.id}`,
        duration: gapDuration,
        endMinutes: nextItem.startMinutes,
        startMinutes: endMinutes,
      })
    }
  })

  return {
    gaps,
    overlapIds,
  }
}

function getTimeLabel(minutesFromStart) {
  return timelineMinutesToTimeString(minutesFromStart)
}

function snapToGrid(value) {
  return Math.round(value / snapWidth) * snapWidth
}

function pixelsToTimelineMinutes(pixels) {
  return Math.round(snapToGrid(pixels) / minuteWidth)
}

function timelineMinutesToTimeString(minutesFromStart) {
  return minutesToTime(
    timelineStartMinutes + roundToFiveMinutes(minutesFromStart),
  )
}

function timelineMinutesToPixels(minutesFromStart) {
  return snapToGrid(minutesFromStart * minuteWidth)
}

function recalculateTimeline(scheduleItems) {
  return scheduleItems.map((movie) => ({
    ...movie,
    startMinutes: timeToMinutes(movie.start),
  }))
}

function removeTimelineMetadata(movie) {
  const nextMovie =
    { ...movie }

  delete nextMovie.startMinutes

  return nextMovie
}

function normalizeChannelSchedules(schedule) {
  if (!Array.isArray(schedule)) {
    return channels.reduce((schedules, channel) => {
      schedules[channel.id] =
        schedule?.[channel.id] ?? []

      return schedules
    }, {})
  }

  return channels.reduce((schedules, channel, channelIndex) => {
    schedules[channel.id] =
      schedule.map((movie) => ({
        ...movie,
        channel: channel.label,
        id: `${channel.id}-${movie.id}`,
        sourceId: movie.id,
        start: timelineMinutesToTimeString(
          timeToMinutes(movie.start) - timelineStartMinutes + channelIndex * 5,
        ),
      }))

    return schedules
  }, {})
}

function flattenChannelSchedules(channelSchedules) {
  return channels.flatMap((channel) =>
    channelSchedules[channel.id] ?? [],
  )
}

function applySchedulePush(scheduleItems, movedMovieId, nextStartMinutes) {
  const movedIndex =
    scheduleItems.findIndex((movie) => movie.id === movedMovieId)

  if (movedIndex === -1) {
    return scheduleItems
  }

  const roundedStartMinutes =
    roundToFiveMinutes(nextStartMinutes)

  const currentTimeline =
    recalculateTimeline(scheduleItems)

  const previousStartMinutes =
    currentTimeline[movedIndex].startMinutes

  const nextTimeline =
    currentTimeline.map((movie, index) =>
      index === movedIndex
        ? {
            ...movie,
            startMinutes: roundedStartMinutes,
            start: minutesToTime(roundedStartMinutes),
          }
        : movie,
    )

  if (roundedStartMinutes <= previousStartMinutes) {
    return nextTimeline.map(removeTimelineMetadata)
  }

  for (let index = movedIndex + 1; index < nextTimeline.length; index += 1) {
    const previousMovie =
      nextTimeline[index - 1]

    const movie =
      nextTimeline[index]

    const earliestStartMinutes =
      roundToFiveMinutes(getEndTime(previousMovie))

    if (movie.startMinutes >= earliestStartMinutes) {
      continue
    }

    nextTimeline[index] = {
      ...movie,
      startMinutes: earliestStartMinutes,
      start: minutesToTime(earliestStartMinutes),
    }
  }

  return nextTimeline.map(removeTimelineMetadata)
}

function getInitialPosition(movie) {
  return snapToGrid(Math.max(
    0,
    (timeToMinutes(movie.start) - timelineStartMinutes) * minuteWidth,
  ))
}

function getMovieWidth(movie) {
  return Math.max(movie.duration * minuteWidth, 180)
}

function snapDragToTimeGrid({ transform }) {
  return {
    ...transform,
    x: snapToGrid(transform.x),
    y: 0,
  }
}

function DraggableMovieBlock({
  movie,
  left,
  width,
  startLabel,
  isSelected,
  isOverlapping,
  onSelect,
}) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
  } =
    useDraggable({
      id: movie.id,
    })

  const x =
    transform?.x ?? 0

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      className={`
        absolute
        top-6
        h-28
        rounded-2xl
        border
        p-4
        text-left
        shadow-2xl
        cursor-grab
        touch-none
        outline-none
        ease-out
        hover:scale-[1.02]
        active:cursor-grabbing
        focus-visible:ring-2
        focus-visible:ring-sky-300

        ${
          isOverlapping
            ? `
                border-red-400
                ring-2
                ring-red-500/80
                bg-linear-to-br
                from-red-500
                via-orange-500
                to-yellow-400
                text-[#1d0606]
              `
            : isSelected
            ? `
                border-yellow-300
                ring-2
                ring-yellow-400
                bg-linear-to-br
                from-yellow-300
                to-orange-400
                text-[#191006]
              `
            : `
                border-yellow-400/30
                bg-linear-to-br
                from-yellow-400
                to-orange-500
                text-[#180b02]
              `
        }

        ${
          isSelected
            ? `
                outline-2
                outline-offset-2
                outline-yellow-300/90
              `
            : ``
        }

        ${
          isDragging
            ? `
                z-30
                opacity-95
                transition-[transform,box-shadow,filter,opacity]
                duration-100
                shadow-[0_24px_60px_rgba(251,191,36,0.36)]
                ring-4
                ring-sky-300/30
                saturate-150
              `
            : isOverlapping
            ? `
                z-20
                transition-[left,box-shadow,filter,opacity,transform]
                duration-300
                shadow-[0_0_0_1px_rgba(248,113,113,0.45),0_24px_60px_rgba(239,68,68,0.32)]
              `
            : `
                z-10
                transition-[left,box-shadow,filter,opacity,transform]
                duration-300
              `
        }
      `}
      style={{
        left,
        width,
        transform: `translate3d(${x}px, 0, 0)`,
      }}
      onClick={() => onSelect(movie, startLabel)}
    >

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <div className="truncate text-lg font-bold leading-tight">
            {movie.title}
          </div>

          <div className="mt-2 text-sm opacity-70">
            {startLabel}
          </div>

        </div>

        <div className="rounded-md border border-black/10 bg-black/10 px-2 py-1 text-[11px] font-bold uppercase tracking-widest">
          {isOverlapping ? t.timeline.conflict : t.timeline.tx}
        </div>

      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm font-medium">

        <span>
          {movie.duration} min
        </span>

        <span className="h-1.5 flex-1 rounded-full bg-black/15">
          <span className="block h-full w-2/3 rounded-full bg-white/60" />
        </span>

      </div>

    </button>
  )
}

export default function Timeline({
  schedule,
  setSchedule,
  setSelectedMovie,
  selectedMovie,
}) {
  const sensors =
    useSensors(
      useSensor(PointerSensor, {
        activationConstraint: {
          distance: 6,
        },
      }),
    )

  const channelSchedules =
    useMemo(
      () => normalizeChannelSchedules(schedule),
      [schedule],
    )

  const allMovies =
    useMemo(
      () => flattenChannelSchedules(channelSchedules),
      [channelSchedules],
    )

  const initialBlocks =
    useMemo(
      () =>
        allMovies.map((movie) => ({
          id: movie.id,
          left: getInitialPosition(movie),
        })),
      [allMovies],
    )

  const [blocks, setBlocks] =
    useState(initialBlocks)

  const [activeDrag, setActiveDrag] =
    useState(null)

  const blockMap =
    useMemo(
      () =>
        blocks.reduce((map, block) => {
          map[block.id] = block

          return map
        }, {}),
      [blocks],
    )

  const previewBlocks =
    useMemo(
      () =>
        blocks.map((block) => {
          if (block.id !== activeDrag?.id) {
            return block
          }

          const movie =
            allMovies.find((item) => item.id === block.id)

          if (!movie) {
            return block
          }

          const maxLeft =
            maxTimelineMinutes * minuteWidth - getMovieWidth(movie)

          const nextLeft =
            Math.min(
              Math.max(block.left + activeDrag.deltaX, 0),
              Math.max(maxLeft, 0),
            )

          return {
            ...block,
            left: snapToGrid(nextLeft),
          }
        }),
      [activeDrag, allMovies, blocks],
    )

  const previewBlockMap =
    useMemo(
      () =>
        previewBlocks.reduce((map, block) => {
          map[block.id] = block

          return map
        }, {}),
      [previewBlocks],
    )

  const channelAnalysis =
    useMemo(
      () => {
        return channels.reduce((analysis, channel) => {
          const analyzedItems =
            (channelSchedules[channel.id] ?? []).map((movie) => {
              const left =
                previewBlockMap[movie.id]?.left ?? getInitialPosition(movie)

              const startMinutes =
                timelineStartMinutes + pixelsToTimelineMinutes(left)

              return {
                ...movie,
                left,
                startMinutes,
                start: minutesToTime(startMinutes),
              }
            })

          analysis[channel.id] =
            detectGapsAndOverlaps(analyzedItems)

          return analysis
        }, {})
      },
      [channelSchedules, previewBlockMap],
    )

  function getBlockLeft(movie) {
    return blockMap[movie.id]?.left ?? getInitialPosition(movie)
  }

  function getSnappedBlockLeft(movie, deltaX) {
    const maxLeft =
      maxTimelineMinutes * minuteWidth - getMovieWidth(movie)

    const nextLeft =
      Math.min(
        Math.max(getBlockLeft(movie) + deltaX, 0),
        Math.max(maxLeft, 0),
      )

    return snapToGrid(nextLeft)
  }

  function selectMovie(movie, startLabel) {
    setSelectedMovie({
      ...movie,
      start: startLabel,
    })
  }

  function handleDragMove(event) {
    setActiveDrag({
      id: event.active.id,
      deltaX: event.delta.x,
    })
  }

  function handleDragEnd(event) {
    const { active, delta } =
      event

    const channel =
      channels.find((item) =>
        (channelSchedules[item.id] ?? []).some((movie) => movie.id === active.id),
      )

    const laneSchedule =
      channel ? channelSchedules[channel.id] : []

    const movie =
      laneSchedule.find((item) => item.id === active.id)

    if (!movie) {
      setActiveDrag(null)

      return
    }

    const snappedLeft =
      getSnappedBlockLeft(movie, delta.x)

    const nextStartMinutes =
      timelineStartMinutes + pixelsToTimelineMinutes(snappedLeft)

    const nextLaneSchedule =
      applySchedulePush(laneSchedule, active.id, nextStartMinutes)

    const nextBlocks =
      flattenChannelSchedules({
        ...channelSchedules,
        [channel.id]: nextLaneSchedule,
      }).map((scheduleMovie) => ({
        id: scheduleMovie.id,
        left: timelineMinutesToPixels(
          timeToMinutes(scheduleMovie.start) - timelineStartMinutes,
        ),
      }))

    setBlocks(nextBlocks)

    setSchedule((currentSchedule) => ({
      ...normalizeChannelSchedules(currentSchedule),
      [channel.id]: nextLaneSchedule,
    }))

    setActiveDrag(null)

    const selectedScheduleMovie =
      nextLaneSchedule.find((scheduleMovie) => scheduleMovie.id === selectedMovie?.id)

    if (selectedScheduleMovie) {
      setSelectedMovie(selectedScheduleMovie)
    }
  }

  function handleDragCancel() {
    setActiveDrag(null)
  }

  return (
    <main className="flex-1 overflow-auto bg-[#020817]">

      {/* HEADER */}

      <div className="sticky top-0 z-20 bg-[#020817] border-b border-white/10">

        <div className="px-6 pt-6 pb-4">

          <h1 className="text-3xl font-bold">
            {t.timeline.title}
          </h1>

          <div className="text-white/50 mt-1">
            {t.timeline.subtitle}
          </div>

        </div>

        {/* TIME RULER */}

        <div className="flex min-w-max border-t border-white/10">

          <div className="sticky left-0 z-30 w-48 shrink-0 border-r border-white/10 bg-[#020817] px-6 py-3 text-xs font-bold uppercase tracking-[0.24em] text-white/35">
            {t.timeline.channel}
          </div>

          {hours.map((hour) => (
            <div
              key={hour}
              className="w-48 shrink-0 border-r border-white/10 px-4 py-3 text-sm text-white/50"
            >
              {hour}
            </div>
          ))}

        </div>

      </div>

      {/* TIMELINE AREA */}

      <div className="p-6">

        <div className="relative min-w-max">

          {/* ROW */}

          <div className="mb-3 flex items-center text-xs uppercase tracking-[0.24em] text-white/35">

            <span className="w-48 shrink-0">
              {t.channels.regionalFeeds}
            </span>

            <span>
              {t.timeline.primaryPlayout}
            </span>

            <span className="ml-auto">
              {t.timeline.frameAccurateSchedule}
            </span>

          </div>

          <DndContext
            modifiers={[snapDragToTimeGrid]}
            sensors={sensors}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
            onDragMove={handleDragMove}
          >

            <div className="space-y-3">

              {channels.map((channel) => {
                const laneSchedule =
                  channelSchedules[channel.id] ?? []

                const laneAnalysis =
                  channelAnalysis[channel.id] ?? {
                    gaps: [],
                    overlapIds: new Set(),
                  }

                return (
                  <div
                    key={channel.id}
                    className="flex"
                  >

                    <div className="sticky left-0 z-30 flex h-44 w-48 shrink-0 flex-col justify-between rounded-l-2xl border border-white/10 bg-[#050c1a] p-4 shadow-[16px_0_40px_rgba(2,8,23,0.75)]">

                      <div>

                        <div className="text-sm font-bold text-white">
                          {channel.label}
                        </div>

                        <div className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/35">
                          {t.timeline.regionalFeed} {channel.region}
                        </div>

                      </div>

                      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-white/35">

                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.8)]" />

                        <span>
                          {t.timeline.automationArmed}
                        </span>

                      </div>

                    </div>

                    <div
                      className="relative h-44 overflow-hidden border-y border-r border-white/10 bg-[#081225] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_28px_80px_rgba(0,0,0,0.28)]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, rgba(255,255,255,0.055) 0 1px, transparent 1px 16px)",
                        width: laneWidth,
                      }}
                    >

                      <div className="absolute inset-0 flex">

                        {hours.map((hour) => (
                          <div
                            key={hour}
                            className="relative w-48 shrink-0 border-r border-white/5"
                          >

                            <div className="absolute inset-y-0 left-1/4 border-r border-white/3" />
                            <div className="absolute inset-y-0 left-1/2 border-r border-white/4" />
                            <div className="absolute inset-y-0 left-3/4 border-r border-white/3" />

                          </div>
                        ))}

                      </div>

                      <div className="absolute inset-x-0 top-0 h-8 border-b border-white/10 bg-white/3" />

                      <div className="absolute inset-x-0 bottom-0 h-9 border-t border-white/10 bg-black/20" />

                      <div className="absolute left-[37.5%] top-0 bottom-0 z-20 w-px bg-cyan-300/80 shadow-[0_0_24px_rgba(103,232,249,0.8)]">

                        <div className="absolute -left-8 top-2 rounded bg-cyan-300 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[#04111d]">
                          {t.timeline.live}
                        </div>

                      </div>

                      {laneAnalysis.gaps.map((gap) => {
                        const left =
                          (gap.startMinutes - timelineStartMinutes) * minuteWidth

                        const width =
                          Math.max(gap.duration * minuteWidth, snapWidth)

                        return (
                          <div
                            key={gap.id}
                            className="pointer-events-none absolute top-10 z-5 h-20 rounded-lg border border-amber-300/45 bg-amber-300/10 shadow-[0_0_28px_rgba(251,191,36,0.2)]"
                            style={{
                              left,
                              width,
                            }}
                          >

                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-amber-300 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[#211403] shadow-[0_8px_24px_rgba(251,191,36,0.25)]">
                              {t.timeline.gap} {gap.duration}m
                            </div>

                            <div className="absolute inset-y-2 left-1/2 border-l border-dashed border-amber-200/70" />

                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-amber-100/80">
                              {minutesToTime(gap.startMinutes)} - {minutesToTime(gap.endMinutes)}
                            </div>

                          </div>
                        )
                      })}

                      {laneSchedule.map((movie) => {
                        const left =
                          getBlockLeft(movie)

                        const width =
                          getMovieWidth(movie)

                        const startLabel =
                          getTimeLabel(left / minuteWidth)

                        return (
                          <DraggableMovieBlock
                            key={movie.id}
                            movie={movie}
                            left={left}
                            width={width}
                            startLabel={startLabel}
                            isSelected={selectedMovie?.id === movie.id}
                            isOverlapping={laneAnalysis.overlapIds.has(movie.id)}
                            onSelect={selectMovie}
                          />
                        )
                      })}

                    </div>

                  </div>
                )
              })}

            </div>

          </DndContext>

        </div>

      </div>

    </main>
  )
}
