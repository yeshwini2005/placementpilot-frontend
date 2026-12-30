import { useAction } from "../lib/useAction"
import {
  BookOpen,
  CheckCircle2,
  Clock3,
  Target,
  ChevronDown,
} from "lucide-react"
import { useState } from "react"
import { usePreparation } from "../context/PreparationContext"

function Preparation() {
  const { busy, error, run } = useAction()
  const {
    categories,
    updateTopicProgress,
  } = usePreparation()

  const [selectedCategory, setSelectedCategory] = useState(
    categories[0].id
  )

  const selected = categories.find(
    (category) => category.id === selectedCategory
  )

  const overallProgress = Math.round(
    categories.reduce(
      (sum, category) => sum + category.progress,
      0
    ) / categories.length
  )

  const completedTopics = categories.reduce(
    (sum, category) =>
      sum +
      category.topics.filter(
        (topic) => topic.progress === 100
      ).length,
    0
  )

  const totalTopics = categories.reduce(
    (sum, category) => sum + category.topics.length,
    0
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Preparation
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Track your preparation and stay ready for placement opportunities.
        </p>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {/* Overall progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>
            <p className="text-sm font-medium text-slate-500">
              Overall Preparation
            </p>

            <div className="mt-2 flex items-end gap-3">
              <span className="text-4xl font-bold text-slate-900">
                {overallProgress}%
              </span>

              <span className="mb-1 text-sm text-slate-400">
                complete
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {completedTopics} of {totalTopics} topics completed
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
            <Target size={30} className="text-indigo-600" />
          </div>
        </div>

        <div className="mt-7 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* Category cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`rounded-2xl border p-5 text-left shadow-sm transition ${
              selectedCategory === category.id
                ? "border-indigo-300 bg-indigo-50/40 ring-2 ring-indigo-100"
                : "border-slate-200 bg-white hover:border-indigo-200 hover:shadow-md"
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BookOpen size={20} />
              </div>

              <span className="text-2xl font-bold text-slate-900">
                {category.progress}%
              </span>
            </div>

            <h2 className="mt-5 font-semibold text-slate-900">
              {category.name}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {category.description}
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{
                  width: `${category.progress}%`,
                }}
              />
            </div>
          </button>
        ))}
      </div>

      {/* Topic section */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              {selected.name}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Update your progress topic by topic.
            </p>
          </div>

          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(Number(e.target.value))
              }
              className="h-10 appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-9 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {selected.topics.map((topic) => (
            <div
              key={topic.id}
              className="p-5 sm:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">
                  {topic.progress === 100 ? (
                    <CheckCircle2
                      size={21}
                      className="text-emerald-500"
                    />
                  ) : (
                    <Clock3
                      size={21}
                      className="text-slate-400"
                    />
                  )}

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {topic.name}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-400">
                      {topic.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:w-72">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        topic.progress === 100
                          ? "bg-emerald-500"
                          : "bg-indigo-600"
                      }`}
                      style={{
                        width: `${topic.progress}%`,
                      }}
                    />
                  </div>

                  <span className="w-10 text-right text-sm font-semibold text-slate-700">
                    {topic.progress}%
                  </span>
                </div>

              </div>

              {/* Progress control */}
              <div className="mt-4 flex items-center gap-3">
                <label className="text-sm text-slate-600" htmlFor={`progress-${topic.id}`}>Progress</label>
                <select
                  id={`progress-${topic.id}`}
                  aria-label={`${topic.name} progress`}
                  value={topic.progress}
                  disabled={busy}
                  onChange={e => { const value = Number(e.target.value); run(() => updateTopicProgress(selected.id, topic.id, value)) }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  {Array.from({ length: 21 }, (_, i) => i * 5).map(value => <option key={value} value={value}>{value}%</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

export default Preparation