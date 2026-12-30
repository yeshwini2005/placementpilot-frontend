import { useApplications } from "../context/ApplicationContext"
import { useInterviews } from "../context/InterviewContext"
import { usePreparation } from "../context/PreparationContext"
import { useNavigate } from "react-router-dom"
import {
    BriefcaseBusiness,
    CalendarDays,
    Gift,
    Clock3,
    ArrowUpRight,
    Plus,
    ChevronRight,
} from "lucide-react"


const statusStyles = {
    Applied: "bg-blue-50 text-blue-700",
    "Online Assessment": "bg-amber-50 text-amber-700",
    Interview: "bg-violet-50 text-violet-700",
    Offer: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
}

function Dashboard() {
    const navigate = useNavigate()
    const { applications } = useApplications()
    const { interviews } = useInterviews()
    const { categories } = usePreparation()

    const totalApplications = applications.length

    const activeApplications = applications.filter(
        (application) =>
            application.status !== "Rejected" &&
            application.status !== "Offer"
    ).length

    const interviewCount = interviews.length

    const upcomingInterviews = interviews.filter(
        (interview) => interview.status === "Upcoming"
    ).length

    const totalOffers = applications.filter(
        (application) => application.status === "Offer"
    ).length

    const deadlineCount = applications.filter(
        (application) => application.deadline
    ).length

    const upcomingDeadlines = applications
        .filter((application) => application.deadline)
        .sort((firstApplication, secondApplication) =>
            firstApplication.deadline.localeCompare(secondApplication.deadline)
        )
        .slice(0, 3)
    const stats = [
        {
            title: "Applications",
            value: totalApplications,
            change: `${activeApplications} active`,
            icon: BriefcaseBusiness,
            iconBg: "bg-indigo-50",
            iconColor: "text-indigo-600",
            changeColor: "text-emerald-600",
        },
        {
            title: "Interviews",
            value: interviewCount,
            change: `${upcomingInterviews} upcoming`,
            icon: CalendarDays,
            iconBg: "bg-violet-50",
            iconColor: "text-violet-600",
            changeColor: "text-amber-600",
        },
        {
            title: "Offers",
            value: totalOffers,
            change: totalOffers === 1 ? "1 offer received" : `${totalOffers} offers received`,
            icon: Gift,
            iconBg: "bg-emerald-50",
            iconColor: "text-emerald-600",
            changeColor: "text-emerald-600",
        },
        {
            title: "Deadlines",
            value: deadlineCount,
            change: deadlineCount === 1 ? "1 deadline tracked" : `${deadlineCount} deadlines tracked`,
            icon: Clock3,
            iconBg: "bg-orange-50",
            iconColor: "text-orange-600",
            changeColor: "text-orange-600",
        },
    ]
    return (
        <div className="mx-auto max-w-7xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Good morning, Student 👋
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Here's your placement progress at a glance.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/applications/add")}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 hover:shadow-md"
                >
                    <Plus size={18} />
                    Add Application
                </button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon

                    return (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {stat.title}
                                    </p>

                                    <p className="mt-2 text-3xl font-bold text-slate-900">
                                        {stat.value}
                                    </p>
                                </div>

                                <div
                                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                                >
                                    <Icon size={21} className={stat.iconColor} />
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-1 text-xs font-medium">
                                <ArrowUpRight size={14} className={stat.changeColor} />
                                <span className={stat.changeColor}>
                                    {stat.change}
                                </span>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Main grid */}
            <div className="grid gap-6 xl:grid-cols-3">
                {/* Pipeline */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Application Pipeline
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Your applications by current status
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/applications")}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                        </button>
                    </div>
                    <div className="mt-7 grid grid-cols-5 gap-2">
                        {[
                            [
                                "Applied",
                                applications.filter(
                                    (application) => application.status === "Applied"
                                ).length,
                                "bg-blue-500",
                            ],
                            [
                                "OA",
                                applications.filter(
                                    (application) => application.status === "Online Assessment"
                                ).length,
                                "bg-amber-500",
                            ],
                            [
                                "Interview",
                                applications.filter(
                                    (application) => application.status === "Interview"
                                ).length,
                                "bg-violet-500",
                            ],
                            [
                                "Offer",
                                applications.filter(
                                    (application) => application.status === "Offer"
                                ).length,
                                "bg-emerald-500",
                            ],
                            [
                                "Rejected",
                                applications.filter(
                                    (application) => application.status === "Rejected"
                                ).length,
                                "bg-red-500",
                            ],
                        ].map(([label, value, color]) => (
                            <div key={label} className="text-center">
                                <p className="text-xs font-medium text-slate-500">
                                    {label}
                                </p>

                                <p className="mt-2 text-2xl font-bold text-slate-900">
                                    {value}
                                </p>

                                <div
                                    className={`mx-auto mt-3 h-1.5 rounded-full ${color}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Deadlines */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-slate-900">
                            Upcoming Deadlines
                        </h2>

                        <button
                            onClick={() => navigate("/applications")}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                        </button>
                    </div>

                    <div className="mt-5 space-y-4">
                        {upcomingDeadlines.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between rounded-xl bg-slate-50 p-3"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">
                                        {item.company}
                                    </p>
                                    <p className="mt-0.5 max-w-32 truncate text-xs text-slate-400">
                                        {item.role}
                                    </p>
                                </div>

                                <span className="text-xs font-semibold text-orange-600">
                                    {item.deadline}
                                </span>
                            </div>
                        ))}
                        {upcomingDeadlines.length === 0 && (
                            <p className="py-6 text-center text-sm text-slate-400">
                                No upcoming deadlines
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom grid */}
            <div className="grid gap-6 xl:grid-cols-3">
                {/* Applications table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
                    <div className="flex items-center justify-between p-6">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Recent Applications
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Your latest placement activity
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/applications")}
                            className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-180 text-left">
                            <thead className="border-y border-slate-100 bg-slate-50/70">
                                <tr>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">
                                        Company
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">
                                        Role
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">
                                        Applied
                                    </th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500">
                                        Deadline
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {applications.slice(0, 4).map((application) => (
                                    <tr
                                        key={application.id}
                                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50"
                                    >
                                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                                            {application.company}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {application.role}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[application.status]}`}
                                            >
                                                {application.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {application.appliedDate}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {application.deadline}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Preparation */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Preparation Progress
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Keep improving your skills
                            </p>
                        </div>
                        <button
                            onClick={() => navigate("/preparation")}
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                            View all
                        </button>
                    </div>
                    <div className="mt-7 space-y-6">
                        {categories.map((category, index) => {
                            const colors = [
                                "bg-indigo-600",
                                "bg-emerald-500",
                                "bg-violet-500",
                            ]

                            return [
                                category.name,
                                category.progress,
                                colors[index % colors.length],
                            ]
                        }).map(([name, progress, color]) => (
                            <div key={name}>
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm font-medium text-slate-700">
                                        {name}
                                    </span>

                                    <span className="text-sm font-semibold text-slate-900">
                                        {progress}%
                                    </span>
                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full ${color}`}
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => navigate("/preparation")}
                        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                    >
                        Continue Preparation
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
