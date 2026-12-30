import {
  Plus,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  CalendarDays,
  Building2,
  ChevronDown,
} from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { useApplications } from "../context/ApplicationContext"

const statusStyles = {
  Applied: "bg-blue-50 text-blue-700",
  "Online Assessment": "bg-amber-50 text-amber-700",
  Interview: "bg-violet-50 text-violet-700",
  Offer: "bg-emerald-50 text-emerald-700",
  Rejected: "bg-red-50 text-red-700",
}

function Applications() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const { applications } = useApplications()
  const activeApplications = applications.filter(
    (application) =>
      application.status !== "Rejected" && application.status !== "Offer"
  ).length
  const interviewApplications = applications.filter(
    (application) => application.status === "Interview"
  ).length
  const offerApplications = applications.filter(
    (application) => application.status === "Offer"
  ).length
  const filteredApplications = applications.filter((application) => {
  const matchesSearch =
    application.company
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    application.role
      .toLowerCase()
      .includes(search.toLowerCase())

  const matchesStatus =
    statusFilter === "All" ||
    application.status === statusFilter

  return matchesSearch && matchesStatus
})

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Applications
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track every opportunity from application to offer.
          </p>
        </div>
        <Link
            to="/applications/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
        <Plus size={18} />
        Add Application
        </Link>
        </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Applications</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{applications.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active</p>
          <p className="mt-2 text-2xl font-bold text-indigo-600">{activeApplications}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Interviews</p>
          <p className="mt-2 text-2xl font-bold text-violet-600">{interviewApplications}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Offers</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">{offerApplications}</p>
        </div>
      </div>

      {/* Main card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">

          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or role..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex gap-3">

            {/* Filter */}
            <div className="relative">
              <SlidersHorizontal
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-11 appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="All">All Status</option>
                <option value="Applied">Applied</option>
                <option value="Online Assessment">
                  Online Assessment
                </option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">

            <thead className="bg-slate-50/70">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Company
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Role
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Applied Date
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Deadline
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredApplications.map((application) => (
                <tr
                  key={application.id}
                  className="border-t border-slate-100 transition hover:bg-slate-50/60"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <Building2 size={19} />
                      </div>
                    <Link
                        to={`/applications/${application.id}`}
                        className="text-sm font-semibold text-slate-800 hover:text-indigo-600"
                    >
                        {application.company}
                    </Link>
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <p className="text-sm text-slate-700">
                      {application.role}
                    </p>
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[application.status]}`}
                    >
                      {application.status}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={15} />
                      {application.appliedDate}
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <span
                      className={
                        application.deadline !== "—"
                          ? "text-sm font-medium text-slate-700"
                          : "text-sm text-slate-400"
                      }
                    >
                      {application.deadline}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <button className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                      <MoreHorizontal size={19} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* Empty state */}
        {filteredApplications.length === 0 && (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
              <Search className="text-slate-400" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              No applications found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        )}

      </div>
    </div>
  )
}

export default Applications
