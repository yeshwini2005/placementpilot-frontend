import {
  Plus,
  CalendarDays,
  Clock3,
  Video,
  MapPin,
  MoreHorizontal,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useInterviews } from "../context/InterviewContext"

const statusStyles = {
  Upcoming: "bg-violet-50 text-violet-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-700",
}

function Interviews() {
  const { interviews } = useInterviews()

  const upcoming = interviews.filter(
    (interview) => interview.status === "Upcoming"
  )

  const completed = interviews.filter(
    (interview) => interview.status === "Completed"
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Interviews
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Stay prepared for every interview in your placement journey.
          </p>
        </div>

        <Link
          to="/interviews/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Interview
        </Link>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Interviews
          </p>

          <p className="mt-2 text-2xl font-bold text-slate-900">
            {interviews.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Upcoming
          </p>

          <p className="mt-2 text-2xl font-bold text-violet-600">
            {upcoming.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Completed
          </p>

          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {completed.length}
          </p>
        </div>
      </div>

      {/* Upcoming */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900">
            Upcoming Interviews
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Interviews you need to prepare for
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {upcoming.map((interview) => (
            <Link
              key={interview.id}
              to={`/interviews/${interview.id}`}
              className="block p-6 transition hover:bg-slate-50"
            >
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

                {/* Company */}
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <CalendarDays size={21} />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {interview.company}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[interview.status]}`}
                      >
                        {interview.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {interview.role}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-wrap gap-4 text-sm text-slate-500">

                  <div className="flex items-center gap-2">
                    <Clock3 size={16} />
                    {interview.date} · {interview.time}
                  </div>

                  <div className="flex items-center gap-2">
                    {interview.mode === "Online" ? (
                      <Video size={16} />
                    ) : (
                      <MapPin size={16} />
                    )}

                    {interview.mode}
                  </div>

                </div>

                <MoreHorizontal
                  size={20}
                  className="hidden text-slate-400 lg:block"
                />

              </div>

              <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {interview.round}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {interview.notes || "No preparation notes added."}
                </p>
              </div>
            </Link>
          ))}

          {upcoming.length === 0 && (
            <div className="px-6 py-16 text-center">
              <CalendarDays
                size={30}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 font-semibold text-slate-700">
                No upcoming interviews
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Add your next interview to start preparing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Completed */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 p-6">
          <h2 className="font-semibold text-slate-900">
            Completed Interviews
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Your previous interview rounds
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {completed.map((interview) => (
            <Link
              key={interview.id}
              to={`/interviews/${interview.id}`}
              className="flex flex-col justify-between gap-3 p-6 transition hover:bg-slate-50 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-semibold text-slate-800">
                  {interview.company}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {interview.role} · {interview.round}
                </p>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                {interview.outcome || "Completed"}
              </span>
            </Link>
          ))}

          {completed.length === 0 && (
            <p className="px-6 py-10 text-center text-sm text-slate-400">
              No completed interviews yet.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Interviews