import { Link } from 'react-router-dom'
import { CalendarDays, Clock3, Video, MapPin, Phone, ChevronRight, Plus, CalendarClock } from 'lucide-react'
import { useInterviews } from '../context/InterviewContext'
import { isFutureInterview } from '../lib/dashboard'
import RecordStatus from '../components/RecordStatus'

const dateObject=value=>new Date(value+'T12:00:00')
const dateText=value=>dateObject(value).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
const timeText=value=>new Date('2000-01-01T'+value).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})
function InterviewList({ title, description, records, empty, isHistory=false }) {
  return <section className="nx-surface min-w-0 overflow-hidden">
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6"><div><h2 className="nx-card-heading">{title}</h2><p className="mt-1 text-xs text-slate-500">{description}</p></div><span className="nx-num text-sm font-semibold text-slate-700">{records.length}</span></div>
    {records.length?<div className="divide-y divide-slate-100">
      {records.map(interview=>{
        const ModeIcon=interview.mode==='Online'?Video:interview.mode==='Phone'?Phone:MapPin
        const value=isHistory?(interview.outcome||(interview.status==='Upcoming'?'Past scheduled':interview.status)):interview.status
        return <Link key={interview.id} to={`/interviews/${interview.id}`} className="group flex items-start gap-3 px-4 py-4 hover:bg-slate-50 sm:items-center sm:gap-4 sm:px-6">
          <div className="grid size-[52px] shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-center leading-none"><span className="text-[10px] font-semibold uppercase text-slate-500">{dateObject(interview.date).toLocaleDateString('en-IN',{month:'short'})}</span><span className="nx-num text-xl font-semibold text-slate-800">{dateObject(interview.date).getDate()}</span></div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-x-2 gap-y-1"><p className="truncate text-sm font-semibold text-slate-800">{interview.company}</p><RecordStatus value={value}/></div><p className="mt-1 truncate text-xs text-slate-500">{interview.role} · {interview.round}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 sm:hidden"><span className="flex items-center gap-1"><Clock3 size={12}/>{timeText(interview.time)}</span><span className="flex items-center gap-1"><ModeIcon size={12}/>{interview.mode}</span></div>
          </div>
          <div className="hidden min-w-28 text-right text-xs text-slate-600 sm:block"><p>{dateText(interview.date)}</p><p className="mt-1 flex justify-end gap-1.5 text-[11px] text-slate-500"><Clock3 size={12}/>{timeText(interview.time)} · <ModeIcon size={12}/>{interview.mode}</p></div>
          <ChevronRight size={16} className="mt-1 shrink-0 text-slate-400 group-hover:text-indigo-700 sm:mt-0"/>
        </Link>
      })}
    </div>:<div className="flex flex-col items-center px-4 py-10 text-center"><CalendarClock size={25} strokeWidth={1.6} className="text-slate-400"/><p className="mt-3 text-sm font-semibold text-slate-800">{empty}</p>{!isHistory&&<Link to="/interviews/add" className="nx-text-link mt-3">Schedule your next interview <ChevronRight size={15}/></Link>}</div>}
  </section>
}
export default function Interviews() {
  const {interviews}=useInterviews()
  const now=new Date()
  const upcoming=interviews.filter(i=>isFutureInterview(i,now)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  const history=interviews.filter(i=>!isFutureInterview(i,now)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))
  const completed=interviews.filter(i=>i.status==='Completed').length
  return <div className="mx-auto max-w-[1420px] space-y-5 lg:space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-[30px] font-semibold leading-tight tracking-[-.04em] text-slate-900 sm:text-[36px]">Interviews</h1><p className="mt-2 text-sm text-slate-500">Schedule your rounds, prepare and record the outcomes.</p></div><Link to="/interviews/add" className="nx-button nx-primary"><Plus size={18}/>Add Interview</Link></header>
    <section aria-label="Interview summary" className="nx-surface grid grid-cols-3 divide-x divide-slate-100">
      {[['Total interviews',interviews.length],['Upcoming',upcoming.length],['Completed',completed]].map(([label,value])=><div key={label} className="px-4 py-4 sm:px-6"><div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-slate-600">{label}</p><CalendarDays size={16} className="hidden text-slate-400 sm:block"/></div><p className="nx-num mt-2 text-3xl font-semibold text-slate-900">{value}</p></div>)}
    </section>
    <InterviewList title="Upcoming interviews" description="Ordered by scheduled date and time" records={upcoming} empty="No upcoming interviews"/>
    <InterviewList title="Interview history" description="Past, completed and cancelled rounds" records={history} empty="No past or closed interviews yet" isHistory/>
  </div>
}
