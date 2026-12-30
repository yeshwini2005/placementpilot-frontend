import { useAction } from "../lib/useAction"
import {
  ArrowLeft,
  CalendarDays,
  Building2,
  Clock3,
  Edit3,
  Trash2,
  CheckCircle2,
  Circle,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useApplications } from "../context/ApplicationContext"

function ApplicationDetails() {
  const { busy, error, run } = useAction()
  const { id } = useParams()
  const navigate = useNavigate()
  const { applications, deleteApplication } = useApplications()

  const application = applications.find(
    (item) => item.id.toString() === id
  )

  if (!application) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Application not found
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          This application may have been removed.
        </p>

        <Link
          to="/applications"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft size={17} />
          Back to Applications
        </Link>
      </div>
    )
  }

  const handleDelete = () => {
    const confirmed = window.confirm(
      `Delete ${application.company} application?`
    )

    if (!confirmed) return

    run(async () => {
      await deleteApplication(application.id)
      navigate("/applications")
    })
  }

  const timeline = [
    {
      title: "Application Submitted",
      date: application.appliedDate,
      completed: true,
    },
    {
      title: "Online Assessment",
      date:
        application.status === "Online Assessment" ||
        application.status === "Interview" ||
        application.status === "Offer"
          ? "Completed / In Progress"
          : null,
      completed:
        application.status === "Online Assessment" ||
        application.status === "Interview" ||
        application.status === "Offer",
    },
    {
      title: "Technical Interview",
      date:
        application.status === "Interview" ||
        application.status === "Offer"
          ? "Interview stage"
          : null,
      completed:
        application.status === "Interview" ||
        application.status === "Offer",
    },
    {
      title: "Offer",
      date: application.status === "Offer" ? "Offer received" : null,
      completed: application.status === "Offer",
    },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {/* Back */}
      <Link
        to="/applications"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to Applications
      </Link>

      {/* Header card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

          <div className="flex gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Building2 size={27} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  {application.company}
                </h1>

                <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                  {application.status}
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {application.role}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              to={`/applications/${application.id}/edit`}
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

        {/* Metadata */}
        <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <CalendarDays size={17} className="text-slate-500" />
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Applied Date
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {application.appliedDate || "Not provided"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-slate-100 p-2">
              <Clock3 size={17} className="text-slate-500" />
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Deadline
              </p>
              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {application.deadline || "No deadline"}
              </p>
            </div>
          </div>

        </div>

        {/* Notes */}
        {application.notes && (
          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Notes
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {application.notes}
            </p>
          </div>
        )}
      </div>

      {/* Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Application Timeline
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track your progress through the recruitment process.
          </p>
        </div>

        <div className="mt-8">
          {timeline.map((item, index) => (
            <div
              key={item.title}
              className="relative flex gap-4 pb-8 last:pb-0"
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
                  {item.date || "Not reached yet"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default ApplicationDetails