import { NavLink, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import {
    LayoutDashboard,
    BriefcaseBusiness,
    CalendarDays,
    BookOpen,
    User,
    Settings,
    Bell,
    Search,
    GraduationCap,
    Menu,
    X,
    LogOut,
} from "lucide-react"
import { useState } from "react"

const navigation = [
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Applications",
        path: "/applications",
        icon: BriefcaseBusiness,
    },
    {
        name: "Interviews",
        path: "/interviews",
        icon: CalendarDays,
    },
    {
        name: "Preparation",
        path: "/preparation",
        icon: BookOpen,
    },
]

const accountNavigation = [
    {
        name: "Profile",
        path: "/profile",
        icon: User,
    },
    {
        name: "Settings",
        path: "/settings",
        icon: Settings,
    },
]

function Sidebar({ mobileOpen, setMobileOpen, logout}) {
    return (
        <>
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                            <GraduationCap size={22} />
                        </div>

                        <div>
                            <h1 className="text-lg font-bold tracking-tight text-slate-900">
                                PlacementPilot
                            </h1>
                            <p className="text-[11px] text-slate-400">
                                Your career companion
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Workspace
                    </p>

                    <div className="space-y-1">
                        {navigation.map((item) => {
                            const Icon = item.icon

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileOpen(false)}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon
                                                size={19}
                                                className={
                                                    isActive
                                                        ? "text-indigo-600"
                                                        : "text-slate-400 group-hover:text-slate-600"
                                                }
                                            />
                                            {item.name}
                                        </>
                                    )}
                                </NavLink>
                            )
                        })}
                    </div>

                    <div className="my-7 border-t border-slate-100" />

                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Account
                    </p>

                    <div className="space-y-1">
                        {accountNavigation.map((item) => {
                            const Icon = item.icon

                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileOpen(false)}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive
                                            ? "bg-indigo-50 text-indigo-700"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon
                                                size={19}
                                                className={
                                                    isActive
                                                        ? "text-indigo-600"
                                                        : "text-slate-400 group-hover:text-slate-600"
                                                }
                                            />
                                            {item.name}
                                        </>
                                    )}
                                </NavLink>
                            )
                        })}
                    </div>
                    <button
                        onClick={logout}
                        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </nav>

                {/* Bottom card */}
                <div className="border-t border-slate-100 p-4">
                    <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
                        <p className="text-sm font-semibold">Stay organized.</p>
                        <p className="mt-1 text-xs leading-5 text-indigo-100">
                            Track your applications and stay ahead of your placement journey.
                        </p>

                        <div className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-white/20">
                            <div className="w-3/5 rounded-full bg-white" />
                        </div>

                        <p className="mt-2 text-[11px] text-indigo-100">
                            Keep making progress 🚀
                        </p>
                    </div>
                </div>
            </aside>
        </>
    )
}

function Topbar({ setMobileOpen }) {
    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                >
                    <Menu size={22} />
                </button>

                {/* Search */}
                <div className="relative hidden sm:block">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        placeholder="Search applications..."
                        className="h-10 w-64 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                {/* Notification */}
                <button className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700">
                    <Bell size={20} />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                </button>

                <div className="h-8 w-px bg-slate-200" />

                {/* User */}
                <button className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-slate-50">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                        S
                    </div>

                    <div className="hidden text-left sm:block">
                        <p className="text-sm font-semibold text-slate-800">
                            Student
                        </p>
                        <p className="text-xs text-slate-400">
                            Placement journey
                        </p>
                    </div>
                </button>
            </div>
        </header>
    )
}

function AppLayout() {
    const { user, logout } = useAuth()
    const [mobileOpen, setMobileOpen] = useState(false)

    return (
        <div className="min-h-screen bg-slate-50">
            <Sidebar
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                logout={logout}
            />

            <div className="lg:pl-64">
                <Topbar setMobileOpen={setMobileOpen} />

                <main className="p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}

export default AppLayout
