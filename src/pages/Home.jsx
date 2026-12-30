import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, CalendarDays, BookOpenCheck, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/auth'
import Brand from '../components/Brand'

const capabilities = [
  {icon:BriefcaseBusiness,title:'Application tracking',detail:'Track your job applications, deadlines, and current hiring stages.'},
  {icon:CalendarDays,title:'Interview planning',detail:'Keep your rounds, upcoming interviews, and outcomes organized.'},
  {icon:BookOpenCheck,title:'Preparation progress',detail:'Track your learning one topic at a time.'},
]
export default function Home() {
  const {user,loading}=useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600">Loading Nexora…</div>
  if (user) return <Navigate to="/dashboard" replace/>
  return <div className="min-h-screen bg-slate-50">
    <header className="mx-auto flex max-w-[1160px] items-center justify-between gap-3 px-5 py-6 sm:px-8">
      <Brand/>
      <nav className="flex items-center gap-2 sm:gap-4" aria-label="Public navigation">
        <Link to="/login" className="nx-text-link px-2 py-2">Sign in</Link>
        <Link to="/register" className="nx-button nx-primary">Get started <ArrowRight size={16}/></Link>
      </nav>
    </header>
    <main className="mx-auto max-w-[1160px] px-5 pb-14 pt-8 sm:px-8 lg:pt-12">
      <section className="grid items-center gap-8 rounded-[20px] border border-slate-200 bg-white p-6 sm:p-9 lg:grid-cols-[1.15fr_.85fr] lg:gap-14 lg:p-12">
        <div>
          <h1 className="text-[40px] font-semibold leading-[1.08] tracking-[-.05em] text-slate-900 sm:text-[55px] lg:text-[64px]">Your placement journey, <span className="text-indigo-600">organized.</span></h1>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-slate-600">From your first application to your next opportunity, manage the process in a focused, private workspace.</p>
          <Link to="/register" className="nx-button nx-primary mt-7">Create your workspace <ArrowRight size={17}/></Link>
        </div>
        <div className="rounded-xl bg-[#edf3ec] p-6 sm:p-7">
          <div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-lg bg-white text-indigo-700"><ShieldCheck size={22} strokeWidth={1.65}/></div><p className="text-[15px] font-semibold text-slate-800">Your private workspace</p></div>
          <div className="mt-5 divide-y divide-[#d9e4d6]">
            {capabilities.map(({icon:Icon,title})=><div key={title} className="flex items-center gap-3 py-4 last:pb-0"><Icon size={19} strokeWidth={1.7} className="text-indigo-700"/><span className="text-sm font-medium text-slate-700">{title}</span></div>)}
          </div>
        </div>
      </section>
      <section id="features" className="mt-6 grid gap-4 sm:grid-cols-3">
        {capabilities.map(({icon:Icon,title,detail})=><article className="nx-surface p-5 sm:p-6" key={title}><Icon size={24} strokeWidth={1.7} className="text-indigo-600"/><h2 className="mt-4 text-base font-semibold text-slate-900">{title}</h2><p className="mt-2 text-sm leading-relaxed text-slate-500">{detail}</p></article>)}
      </section>
    </main>
  </div>
}
