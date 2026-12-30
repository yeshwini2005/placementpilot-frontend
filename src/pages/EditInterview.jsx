import { useAction } from "../lib/useAction"
import {
  ArrowLeft,
  CalendarDays,
  Save,
} from "lucide-react"
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom"
import { useEffect, useState } from "react"
import { useInterviews } from "../context/InterviewContext"

function EditInterview() {
  const { busy, error, run } = useAction()
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    interviews,
    updateInterview,
  } = useInterviews()

  const interview = interviews.find(
    (item) => item.id.toString() === id
  )

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    round: "Technical Interview",
    date: "",
    time: "",
    mode: "Online",
    status: "Upcoming",
    notes: "",
    outcome: "",
  })

  useEffect(() => {
    if (interview) {
      setFormData({
        company: interview.company,
        role: interview.role,
        round: interview.round,
        date: interview.date,
        time: interview.time,
        mode: interview.mode,
        status: interview.status,
        notes: interview.notes || "",
        outcome: interview.outcome || "",
      })
    }
  }, [interview])

  if (!interview) {
    return (
      <div className="mx-auto max-w-3xl py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">
          Interview not found
        </h1>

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

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    run(async () => {
      await updateInterview(interview.id, formData)
      navigate(`/interviews/${interview.id}`)
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">

      {/* Header */}
      <div>
        <Link
          to={`/interviews/${interview.id}`}
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to Interview
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Edit Interview
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Update your interview information.
        </p>
      </div>

      {/* Form */}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-6">

          {/* Company + Role */}
          <div className="grid gap-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Company
              </label>

              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Role
              </label>

              <input
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

          </div>

          {/* Round */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Interview Round
            </label>

            <select
              name="round"
              value={formData.round}
              onChange={handleChange}
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option>Technical Interview</option>
              <option>HR Interview</option>
              <option>Managerial Interview</option>
              <option>Online Assessment</option>
              <option>Group Discussion</option>
            </select>
          </div>

          {/* Date + Time */}
          <div className="grid gap-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Time
              </label>

              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

          </div>

          {/* Mode + Status */}
          <div className="grid gap-6 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Interview Mode
              </label>

              <select
                name="mode"
                value={formData.mode}
                onChange={handleChange}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option>Online</option>
                <option>In Person</option>
                <option>Phone</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option>Upcoming</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </div>

          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Preparation Notes
            </label>

            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={5}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Outcome */}
          {formData.status === "Completed" && (
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Outcome
              </label>

              <select
                name="outcome"
                value={formData.outcome}
                onChange={handleChange}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Select outcome</option>
                <option>Passed</option>
                <option>Rejected</option>
                <option>Waiting for Result</option>
              </select>
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">

            <Link
              to={`/interviews/${interview.id}`}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit" disabled={busy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Save size={17} />
              Save Changes
            </button>

          </div>

        </div>
      </form>
    </div>
  )
}

export default EditInterview