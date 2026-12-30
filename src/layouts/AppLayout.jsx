import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, BriefcaseBusiness, CalendarDays, BookOpen, UserRound, Settings2, Menu, X, LogOut, ChevronRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuth } from '../context/auth'
import { useProfile } from '../context/ProfileContext'
import { useAction } from '../lib/useAction'
import Brand from '../components/Brand'

const workspace = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Applications', path: '/applications', icon: BriefcaseBusiness },
  { name: 'Interviews', path: '/interviews', icon: CalendarDays },
  { name: 'Preparation', path: '/preparation', icon: BookOpen },
]
const account = [
  { name: 'Profile', path: '/profile', icon: UserRound },
  { name: 'Settings', path: '/settings', icon: Settings2 },
]
const all = [...workspace, ...account]
const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join('') || 'N'

function Navigation({ items, onNavigate }) {
  return <div className="space-y-1">
    {items.map(({ name, path, icon: Icon }) => <NavLink key={path} to={path} onClick={onNavigate}
      className="relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      <span>{name}</span>
    </NavLink>)}
  </div>
}

function Sidebar({ open, desktop, close, logout, busy }) {
  return <>
    {open && !desktop && <button aria-label="Close navigation overlay" className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={close} />}
    <aside inert={!desktop && !open} aria-hidden={!desktop && !open ? true : undefined} className={`nx-sidebar fixed inset-y-0 left-0 z-50 flex w-[246px] flex-col border-r border-slate-200 transition-transform duration-200 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex h-[76px] shrink-0 items-center justify-between px-5">
        <Brand to="/dashboard"/>
        <button className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Close navigation" onClick={close}><X size={19}/></button>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto px-3.5 pb-5 pt-3.5">
        <nav aria-label="Main navigation">
          <p className="nx-label mb-2 px-3.5">Workspace</p>
          <Navigation items={workspace} onNavigate={close}/>
          <div className="my-5 border-t border-slate-200"/>
          <p className="nx-label mb-2 px-3.5">Account</p>
          <Navigation items={account} onNavigate={close}/>
        </nav>
        <div className="mt-auto border-t border-slate-200 pt-3">
          <button onClick={logout} disabled={busy} className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-[13px] font-medium text-slate-600 hover:bg-red-50 hover:text-red-700">
            <LogOut size={18} strokeWidth={1.75}/>{busy ? 'Signing out…' : 'Logout'}
          </button>
        </div>
      </div>
    </aside>
  </>
}
function Topbar({ openMenu }) {
  const { profile } = useProfile()
  const { pathname } = useLocation()
  const current = all.find(item => pathname.startsWith(item.path))?.name || 'Workspace'
  return <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-7 lg:px-9">
    <div className="flex min-w-0 items-center gap-3">
      <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation" onClick={openMenu}><Menu size={21}/></button>
      <span className="hidden text-[13px] text-slate-500 sm:inline">My workspace</span>
      <ChevronRight size={14} className="hidden text-slate-400 sm:inline" aria-hidden="true"/>
      <span className="truncate text-[13px] font-semibold text-slate-800">{current}</span>
    </div>
    <Link to="/profile" className="flex shrink-0 items-center gap-2.5 rounded-lg p-1.5 hover:bg-slate-50" aria-label="Open your profile">
      <span className="nx-avatar size-9">{initials(profile.name)}</span>
      <span className="hidden max-w-36 truncate text-[13px] font-semibold text-slate-800 sm:block">{profile.name}</span>
    </Link>
  </header>
}

export default function AppLayout() {
  const { logout } = useAuth()
  const { busy, error, run } = useAction()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const change = event => { setDesktop(event.matches); if (event.matches) setMobileOpen(false) }
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (!mobileOpen) return
    const dismiss = event => { if (event.key === 'Escape') setMobileOpen(false) }
    window.addEventListener('keydown', dismiss)
    return () => window.removeEventListener('keydown', dismiss)
  }, [mobileOpen])
  return <div className="min-h-screen bg-slate-50">
    <Sidebar open={mobileOpen} desktop={desktop} close={() => setMobileOpen(false)} logout={() => run(logout)} busy={busy}/>
    <div className="lg:pl-[246px]">
      <Topbar openMenu={() => setMobileOpen(true)}/>
      <main className="px-4 py-5 sm:px-7 sm:py-7 lg:px-9 lg:py-8">
        {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <Outlet/>
      </main>
    </div>
  </div>
}
