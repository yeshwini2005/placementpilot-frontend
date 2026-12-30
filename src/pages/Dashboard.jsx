import { Link } from 'react-router-dom'
import { BriefcaseBusiness, CalendarDays, CheckCheck, Clock3, Plus, ArrowUpRight, ChevronRight, ClipboardList, BookOpen, CalendarClock } from 'lucide-react'
import { dashboardStats, isFutureInterview } from '../lib/dashboard'
import { useProfile } from '../context/ProfileContext'
import { useApplications } from '../context/ApplicationContext'
import { useInterviews } from '../context/InterviewContext'
import { usePreparation } from '../context/PreparationContext'

const stages = [
  { name: 'Applied', short: 'Applied', color: '#85988b', pill:'bg-blue-50 text-blue-700' },
  { name: 'Online Assessment', short: 'Assessment', color: '#bd9452', pill:'bg-amber-50 text-amber-700' },
  { name: 'Interview', short: 'Interview', color: '#a87c60', pill:'bg-violet-50 text-violet-700' },
  { name: 'Offer', short: 'Offer', color: '#49764f', pill:'bg-emerald-50 text-emerald-700' },
  { name: 'Rejected', short: 'Rejected', color: '#b9716b', pill:'bg-red-50 text-red-700' },
]
const formatDate = (value, options = { day:'numeric', month:'short' }) => value
  ? new Date(value + 'T12:00:00').toLocaleDateString('en-IN', options) : '—'
const fmtTime = (value) => value ? new Date('2000-01-01T'+value).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}) : ''
function CompanyMark({ name }) {
  const letter = name.trim().slice(0,1).toUpperCase()
  return <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">{letter}</span>
}
function StatusPill({ status }) {
  const stage = stages.find(s => s.name === status)
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${stage?.pill || 'bg-slate-100 text-slate-700'}`}>
    <span className="size-1.5 rounded-full" style={{backgroundColor:stage?.color || '#757e70'}} aria-hidden="true"/>
    {status}
  </span>
}
function PanelHeading({ title, subtitle, link, linkText }) {
  return <div className="flex flex-wrap items-start justify-between gap-2 px-5 pb-4 pt-5 sm:px-6">
    <div><h2 className="nx-card-heading">{title}</h2>{subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}</div>
    {link && <Link className="nx-text-link" to={link}>{linkText}<ChevronRight size={15}/></Link>}
  </div>
}

function Metric({ title, value, detail, icon: Icon, iconClass, to }) {
  return <Link to={to} className="nx-surface group flex flex-col min-w-0 p-4 transition-colors hover:border-slate-300 sm:p-5">
    <div className="flex items-center justify-between gap-2">
      <span className="text-[13px] font-medium text-slate-600">{title}</span>
      <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${iconClass}`}><Icon size={18} strokeWidth={1.75}/></span>
    </div>
    <p className="nx-num mt-2 text-[32px] font-semibold leading-tight text-slate-900">{value}</p>
    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
      <span>{detail}</span><ArrowUpRight size={14} className="shrink-0 text-slate-400 group-hover:text-indigo-700"/>
    </div>
  </Link>
}

function Pipeline({ applications }) {
  const total = applications.length
  const counts = stages.map(stage => ({...stage, count:applications.filter(a => a.status === stage.name).length}))
  return <section className="nx-surface min-w-0 order-1">
    <PanelHeading title="Application pipeline" subtitle={`${total} tracked ${total === 1 ? 'application' : 'applications'} by current stage`} link="/applications" linkText="View applications"/>
    <div className="px-5 pb-5 sm:px-6">
      <div role="img" aria-label={counts.map(stage => `${stage.name}: ${stage.count}`).join(', ')} className="flex h-4 overflow-hidden rounded-md bg-slate-100">
        {counts.filter(stage=>stage.count>0).map(stage => <div key={stage.name} title={`${stage.name}: ${stage.count}`} style={{backgroundColor:stage.color,flexGrow:stage.count,flexBasis:0}} className="border-r border-white last:border-r-0"/>)}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 min-[1500px]:grid-cols-5 sm:grid-cols-3">
        {counts.map(stage => <div key={stage.name} className="flex items-center gap-2 border-t border-slate-100 pt-3">
          <span className="size-2.5 rounded-sm shrink-0" style={{backgroundColor:stage.color}} aria-hidden="true"/>
          <span className="min-w-0 text-[12px] font-medium text-slate-600">{stage.short}</span>
          <span className="nx-num ml-auto text-sm font-semibold text-slate-900">{stage.count}</span>
        </div>)}
      </div>
      {total === 0 && <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Add an application to see your placement pipeline take shape.</div>}
    </div>
  </section>
}

function Upcoming({ interviews, deadlines }) {
  const upcoming = interviews.filter(i => isFutureInterview(i)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  const items = [
    ...upcoming.slice(0,4).map(i => ({ key:'interview-'+i.id, date:i.date, time:i.time, company:i.company, label:i.round, path:`/interviews/${i.id}`, type:'Interview' })),
    ...deadlines.map(a => ({key:'deadline-'+a.id, date:a.deadline, time:'23:59', company:a.company, label:'Application deadline', path:`/applications/${a.id}`,type:'Deadline'})),
  ].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,4)
  return <section className="nx-surface min-w-0 order-2">
    <PanelHeading title="Coming up" subtitle="Interviews and application deadlines"/>
    <div className="px-5 pb-5 sm:px-6">
      {items.length ? <div className="divide-y divide-slate-100">
        {items.map(item=><Link key={item.key} to={item.path} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 hover:text-indigo-700">
          <div className="grid size-11 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-center leading-none">
            <span className="text-[10px] font-semibold uppercase text-slate-500">{formatDate(item.date,{month:'short'})}</span>
            <span className="nx-num text-lg font-semibold text-slate-800">{formatDate(item.date,{day:'numeric'})}</span>
          </div>
          <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-slate-800">{item.company}</p><p className="mt-0.5 truncate text-[11px] text-slate-500">{item.label}{item.type==='Interview'?' · '+fmtTime(item.time):''}</p></div>
          <ChevronRight size={14} className="shrink-0 text-slate-400"/>
        </Link>)}
      </div> : <div className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4">
        <CalendarClock size={21} strokeWidth={1.6} className="text-indigo-600"/>
        <p className="text-sm font-semibold text-slate-800">Nothing scheduled</p>
        <p className="text-xs leading-relaxed text-slate-500">Schedule an interview or add a deadline to stay on track.</p>
        <Link className="nx-text-link mt-1" to="/interviews/add">Schedule interview <ChevronRight size={14}/></Link>
      </div>}
    </div>
  </section>
}

function RecentApplications({ applications }) {
  return <section className="nx-surface min-w-0 overflow-hidden order-3">
    <PanelHeading title="Recent applications" subtitle="Pick up where you left off" link="/applications" linkText="View all"/>
    {applications.length ? <>
      <div className="divide-y divide-slate-100 border-t border-slate-100 sm:hidden">
        {applications.slice(0,5).map(a=><Link className="flex items-center gap-3 px-4 py-3.5" to={`/applications/${a.id}`} key={a.id}>
          <CompanyMark name={a.company}/>
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-slate-800">{a.company}</span><span className="mt-0.5 block truncate text-xs text-slate-500">{a.role}</span><span className="mt-2 block"><StatusPill status={a.status}/></span></span>
          <ChevronRight size={15} className="shrink-0 text-slate-400"/>
        </Link>)}
      </div>
      <div className="hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[480px] border-collapse text-left">
        <thead className="border-y border-slate-100 bg-slate-50 text-xs font-medium text-slate-500"><tr><th scope="col" className="px-5 py-3 sm:px-6">Company / Role</th><th scope="col" className="px-3 py-3">Status</th><th scope="col" className="px-3 py-3">Applied</th><th scope="col" className="w-10 pr-5" aria-label="Details"></th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {applications.slice(0,5).map(a=><tr key={a.id} className="transition-colors hover:bg-slate-50">
            <td className="px-5 py-3 sm:px-6"><Link to={`/applications/${a.id}`} className="flex items-center gap-3"><CompanyMark name={a.company}/><span className="min-w-0"><span className="block max-w-52 truncate text-[13px] font-semibold text-slate-800">{a.company}</span><span className="block max-w-52 truncate text-[11px] text-slate-500">{a.role}</span></span></Link></td>
            <td className="px-3 py-3"><StatusPill status={a.status}/></td>
            <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">{formatDate(a.appliedDate,{day:'numeric',month:'short',year:'numeric'})}</td>
            <td className="pr-5"><Link to={`/applications/${a.id}`} aria-label={`Open ${a.company} application`} className="grid size-8 place-items-center rounded-md text-slate-400 hover:bg-slate-100"><ChevronRight size={17}/></Link></td>
          </tr>)}
        </tbody>
      </table>
    </div></> : <div className="mx-5 mb-5 flex flex-col items-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-7 text-center sm:mx-6">
      <span className="grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600"><ClipboardList size={22} strokeWidth={1.6}/></span>
      <p className="mt-3 text-sm font-semibold text-slate-800">No applications yet</p>
      <p className="mt-1 max-w-60 text-xs leading-relaxed text-slate-500">Track your first opportunity to see it here.</p>
      <Link to="/applications/add" className="nx-button nx-secondary mt-4"><Plus size={16}/>Add application</Link>
    </div>}
  </section>
}

function Preparation({ categories }) {
  const topics = categories.flatMap(category=>category.topics)
  const done=topics.filter(topic=>topic.progress===100).length
  const avg=categories.length ? Math.round(categories.reduce((sum,category)=>sum+category.progress,0)/categories.length) : 0
  return <section className="nx-surface min-w-0 order-4">
    <PanelHeading title="Preparation progress" subtitle={`${done} of ${topics.length} topics completed`} link="/preparation" linkText="Review"/>
    <div className="space-y-5 px-5 pb-5 sm:px-6">
      <div className="flex items-center justify-between rounded-lg bg-indigo-50 px-4 py-3.5">
        <div><p className="text-xs font-medium text-indigo-700">Overall progress</p><p className="nx-num mt-1 text-2xl font-semibold text-indigo-900">{avg}%</p></div><BookOpen size={24} strokeWidth={1.6} className="text-indigo-600"/>
      </div>
      {categories.map(category=><div key={category.id}>
        <div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-slate-700">{category.name}</span><span className="nx-num font-semibold text-slate-700">{category.progress}%</span></div>
        <div role="progressbar" aria-label={category.name} aria-valuenow={category.progress} aria-valuemin={0} aria-valuemax={100} className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{width:`${category.progress}%`}}/></div>
      </div>)}
    </div>
  </section>
}

export default function Dashboard() {
  const { profile } = useProfile()
  const { applications } = useApplications()
  const { interviews } = useInterviews()
  const { categories } = usePreparation()
  const stats = dashboardStats(applications,interviews)
  const firstName=profile.name.trim().split(/\s+/)[0]
  const date=new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date())
  return <div className="mx-auto max-w-[1420px] space-y-5 lg:space-y-6">
    <section className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-[12px] font-medium text-slate-500">{date}</p>
        <h1 className="text-[30px] font-semibold leading-tight tracking-[-.04em] text-slate-900 sm:text-[36px]">Welcome, {firstName}</h1>
        <p className="mt-1.5 text-sm text-slate-500">Your placement activity and preparation, all in one place.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <Link to="/interviews/add" className="nx-button nx-secondary"><CalendarDays size={17}/> Schedule interview</Link>
        <Link to="/applications/add" className="nx-button nx-primary"><Plus size={18}/> Add application</Link>
      </div>
    </section>
    <section aria-label="Placement summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <Metric title="Applications" value={stats.totalApplications} detail={`${stats.activeApplications} active`} icon={BriefcaseBusiness} iconClass="bg-blue-50 text-blue-700" to="/applications"/>
      <Metric title="Interviews" value={stats.interviewCount} detail={`${stats.upcomingInterviews} upcoming`} icon={CalendarDays} iconClass="bg-violet-50 text-violet-700" to="/interviews"/>
      <Metric title="Offers" value={stats.totalOffers} detail={stats.totalOffers===1?'1 offer received':`${stats.totalOffers} offers received`} icon={CheckCheck} iconClass="bg-emerald-50 text-emerald-700" to="/applications"/>
      <Metric title="Deadlines" value={stats.deadlineCount} detail="Upcoming, active applications" icon={Clock3} iconClass="bg-amber-50 text-amber-700" to="/applications"/>
    </section>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-6">
      <div className="contents xl:grid xl:min-w-0 xl:gap-6"><Pipeline applications={applications}/><RecentApplications applications={applications}/></div>
      <div className="contents xl:grid xl:min-w-0 xl:gap-6"><Upcoming interviews={interviews} deadlines={stats.upcomingDeadlines}/><Preparation categories={categories}/></div>
    </div>
  </div>
}
