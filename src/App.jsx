import { useState } from "react"
import { Navigate, Route, Routes, useLocation } from "react-router-dom"

import TopBar from "./layout/TopBar"
import Sidebar from "./layout/Sidebar"
import AssistantPanel from "./layout/AssistantPanel"
import AccessGate from "./components/AccessGate"
import Dashboard from "./components/Dashboard"
import Timeline from "./components/Timeline"
import {
  AssistantWorkspace,
  DistributionWorkspace,
  LibraryWorkspace,
} from "./components/Workspaces"
import { mockSchedule } from "./data/mockSchedule"
import { t } from "./i18n/translations"

const channels = [
  {
    id: "serbia",
    label: t.channels.names[0],
    offset: 0,
  },
  {
    id: "croatia",
    label: t.channels.names[1],
    offset: 5,
  },
  {
    id: "bosnia",
    label: t.channels.names[2],
    offset: 10,
  },
  {
    id: "montenegro",
    label: t.channels.names[3],
    offset: 15,
  },
]

function addMinutes(time, offset) {
  const [hours, minutes] =
    time.split(":").map(Number)

  const totalMinutes =
    hours * 60 + minutes + offset

  return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`
}

function createChannelSchedules() {
  return channels.reduce((schedules, channel) => {
    schedules[channel.id] =
      mockSchedule.map((movie) => ({
        ...movie,
        channel: channel.label,
        id: `${channel.id}-${movie.id}`,
        sourceId: movie.id,
        start: addMinutes(movie.start, channel.offset),
      }))

    return schedules
  }, {})
}

export default function App() {

  const [hasAccess, setHasAccess] =
    useState(() => localStorage.getItem("tvbms-studio-access") === "granted")

  const [schedule, setSchedule] =
    useState(createChannelSchedules)

  const [selectedMovie, setSelectedMovie] =
    useState(null)

  const location =
    useLocation()

  if (!hasAccess) {
    return (
      <AccessGate
        onUnlock={() => setHasAccess(true)}
      />
    )
  }

  return (
    <div className="h-screen bg-[#020817] text-white flex flex-col">

      <TopBar />

      <div className="flex flex-1 overflow-hidden">

        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

          <div
            key={location.pathname}
            className="route-enter flex min-h-0 flex-1 flex-col overflow-hidden"
          >

            <Routes>

              <Route
                path="/"
                element={<Navigate to="/dashboard" replace />}
              />

              <Route
                path="/dashboard"
                element={(
                  <Dashboard
                    schedule={schedule}
                  />
                )}
              />

              <Route
                path="/workspace/schedule"
                element={(
                  <Timeline
                    schedule={schedule}
                    setSchedule={setSchedule}
                    selectedMovie={selectedMovie}
                    setSelectedMovie={setSelectedMovie}
                  />
                )}
              />

              <Route
                path="/workspace/library"
                element={(
                  <LibraryWorkspace
                    schedule={schedule}
                  />
                )}
              />

              <Route
                path="/workspace/assistant"
                element={(
                  <AssistantWorkspace
                    selectedMovie={selectedMovie}
                  />
                )}
              />

              <Route
                path="/workspace/distribution"
                element={<DistributionWorkspace />}
              />

              <Route
                path="*"
                element={<Navigate to="/dashboard" replace />}
              />

            </Routes>

          </div>

        </div>

        <AssistantPanel
          schedule={schedule}
          selectedMovie={selectedMovie}
        />

      </div>

    </div>
  )
}
