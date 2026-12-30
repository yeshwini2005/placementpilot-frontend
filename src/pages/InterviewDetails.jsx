import { useAction } from "../lib/useAction"
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Video,
  MapPin,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
} from "lucide-react"
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom"
import { useInterviews } from "../context/InterviewContext"

function InterviewDetails() {
  const { busy, error, run } = useAction()
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    interviews,
    deleteInterview,
  } = useInterviews()

  const interview = interviews.find(
    (item) => item.id.toString() === id
  )

  if (!interview) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Interview not found
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          This interview may have been removed.
        </p>

        <Link
          to="/interviews"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={17} />
          Back to Interviews
        </Link>
      </div>
    )
  }

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Delete the ${interview.company} interview?`
    )

    if (!confirmed) return

    run(async () => {
      await deleteInterview(interview.id)
      navigate("/interviews")
    })
  }

  const timeline = [
    {
      title: "Interview Scheduled",
      completed: true,
      date: `${interview.date} · ${interview.time}`,
    },
    {
      title: interview.round,
      completed: true,
      date: interview.mode,
    },
    {
      title: "Interview Completed",
      completed: interview.status === "Completed",
      date:
        interview.status === "Completed"
          ? "Completed"
          : "Not completed yet",
    },
    {
      title: "Result",
      completed: Boolean(interview.outcome),
      date: interview.outcome || "Waiting for result",
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {/* Back */}
      <Link
        to="/interviews"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to Interviews
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div className="flex gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <CalendarDays size={27} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  {interview.company}
                </h1>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    interview.status === "Upcoming"
                      ? "bg-violet-50 text-violet-700"
                      : interview.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                  }`}
                >
                  {interview.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {interview.role}
              </p>

              <p className="mt-2 text-sm font-medium text-indigo-600">
                {interview.round}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Link
              to={`/interviews/${interview.id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Edit3 size={16} />
              Edit
            </Link>

            <button
              onClick={handleDelete} disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl border border-red-100 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>

        {/* Interview information */}
        <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <CalendarDays size={17} className="text-slate-500" />
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Date
              </p>

              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {interview.date}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <Clock3 size={17} className="text-slate-500" />
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Time
              </p>

              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {interview.time}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              {interview.mode === "Online" ? (
                <Video size={17} className="text-slate-500" />
              ) : (
                <MapPin size={17} className="text-slate-500" />
              )}
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Mode
              </p>

              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {interview.mode}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Notes + Timeline */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Preparation */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            Preparation Notes
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Things to review before this interview.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <p className="text-sm leading-7 text-slate-600">
              {interview.notes ||
                "No preparation notes have been added yet."}
            </p>
          </div>

          {interview.outcome && (
            <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Outcome
              </p>

              <p className="mt-1 font-semibold text-emerald-800">
                {interview.outcome}
              </p>
            </div>
          )}
        </div>

        {/* Timeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            Interview Timeline
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track the progress of this interview.
          </p>

          <div className="mt-7">
            {timeline.map((item, index) => (
              <div
                key={item.title}
                className="relative flex gap-4 pb-7 last:pb-0"
              >
                {index !== timeline.length - 1 && (
                  <div
                    className={`absolute left-3.5 top-8 h-full w-px ${
                      item.completed
                        ? "bg-indigo-200"
                        : "bg-slate-200"
                    }`}
                  />
                )}

                <div className="relative z-10">
                  {item.completed ? (
                    <CheckCircle2
                      size={28}
                      className="fill-indigo-50 text-indigo-600"
                    />
                  ) : (
                    <Circle
                      size={28}
                      className="bg-white text-slate-300"
                    />
                  )}
                </div>

                <div className="pt-0.5">
                  <p
                    className={`text-sm font-semibold ${
                      item.completed
                        ? "text-slate-900"
                        : "text-slate-400"
                    }`}
                  >
                    {item.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

export default InterviewDetails