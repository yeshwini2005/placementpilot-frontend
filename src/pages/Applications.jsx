import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, ChevronDown, ChevronRight, ClipboardList, X } from 'lucide-react'
import { useApplications } from '../context/ApplicationContext'
import { activeApplication } from '../lib/dashboard'
import RecordStatus from '../components/RecordStatus'

const filters=['All','Applied','Online Assessment','Interview','Offer','Rejected']
const dateText=date=>date?new Date(date+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'—'
function Company({ record }) {
  return <div className="flex min-w-0 items-center gap-3">
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700">{record.company.trim()[0]?.toUpperCase()}</span>
    <div className="min-w-0"><Link to={`/applications/${record.id}`} className="block truncate text-[13px] font-semibold text-slate-800 hover:text-indigo-700 hover:underline">{record.company}</Link><p className="mt-0.5 truncate text-xs text-slate-500">{record.role}</p></div>
  </div>
}
export default function Applications() {
  const {applications}=useApplications()
  const [search,setSearch]=useState('')
  const [statusFilter,setStatusFilter]=useState('All')
  const searchValue=search.trim().toLowerCase()
  const filtered=applications.filter(a=>(a.company.toLowerCase().includes(searchValue)||a.role.toLowerCase().includes(searchValue))&&(statusFilter==='All'||a.status===statusFilter))
  const summary=[
    ['Total applications',applications.length],['Active',applications.filter(activeApplication).length],['Interview stage',applications.filter(a=>a.status==='Interview').length],['Offers',applications.filter(a=>a.status==='Offer').length],
  ]
  const clear=()=>{setSearch('');setStatusFilter('All')}
  return <div className="mx-auto max-w-[1420px] space-y-5 lg:space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-[30px] font-semibold leading-tight tracking-[-.04em] text-slate-900 sm:text-[36px]">Applications</h1><p className="mt-2 text-sm text-slate-500">Keep each opportunity, deadline and hiring stage in view.</p></div>
      <Link to="/applications/add" className="nx-button nx-primary"><Plus size={18}/>Add Application</Link>
    </header>
    <section aria-label="Application summary" className="nx-surface grid grid-cols-2 divide-y divide-slate-100 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      {summary.map(([label,value],i)=><div key={label} className={`px-4 py-4 sm:px-6 ${i===1?'border-l border-slate-100 sm:border-0':i===3?'border-l border-slate-100 sm:border-0':''}`}>
        <p className="text-xs font-medium text-slate-600">{label}</p><p className="nx-num mt-2 text-3xl font-semibold text-slate-900">{value}</p>
      </div>)}
    </section>
    <section className="nx-surface min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 sm:px-5">
        <div className="flex w-full min-w-0 flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full min-w-0 sm:max-w-sm"><Search size={17} strokeWidth={1.7} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"/><input className="nx-field !h-10 !pl-10" aria-label="Search applications" placeholder="Search company or role..." value={search} onChange={event=>setSearch(event.target.value)}/></div>
          <div className="relative min-w-0 shrink-0"><select className="nx-field !h-10 sm:!w-auto appearance-none !pr-8 text-sm" aria-label="Filter applications by status" value={statusFilter} onChange={event=>setStatusFilter(event.target.value)}>{filters.map(status=><option key={status} value={status}>{status==='All'?'All statuses':status}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"/></div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">{filtered.length} of {applications.length} results {(search||statusFilter!=='All')&&<button type="button" onClick={clear} className="nx-text-link"><X size={13}/>Clear</button>}</div>
      </div>
      {filtered.length>0 ? <>
        <div className="divide-y divide-slate-100 md:hidden">
          {filtered.map(a=><div key={a.id} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3"><Company record={a}/><RecordStatus value={a.status}/></div>
            <div className="flex flex-wrap items-center justify-between gap-2 pl-12 text-[11px] text-slate-500"><span>Applied {dateText(a.appliedDate)}</span><span>Deadline {dateText(a.deadline)}</span></div>
          </div>)}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[690px] border-collapse text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500"><tr><th scope="col" className="px-5 py-3.5">Company / Role</th><th scope="col" className="px-4 py-3.5">Status</th><th scope="col" className="px-4 py-3.5">Applied date</th><th scope="col" className="px-4 py-3.5">Deadline</th><th scope="col" className="pr-4" aria-label="Details"></th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(a=><tr key={a.id} className="hover:bg-slate-50">
                <td className="max-w-xs px-5 py-3.5"><Company record={a}/></td>
                <td className="px-4 py-3.5"><RecordStatus value={a.status}/></td>
                <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">{dateText(a.appliedDate)}</td>
                <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">{dateText(a.deadline)}</td>
                <td className="pr-4"><Link aria-label={`View details for ${a.company}`} to={`/applications/${a.id}`} className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100"><ChevronRight size={17}/></Link></td>
              </tr>)}
            </tbody>
          </table>
        </div>
      </> : <div className="flex flex-col items-center px-4 py-16 text-center">
        <span className="grid size-13 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600"><ClipboardList size={25} strokeWidth={1.6}/></span>
        <h2 className="mt-4 text-base font-semibold text-slate-800">{applications.length?'No matching applications':'No applications yet'}</h2>
        <p className="mt-1 max-w-sm text-sm text-slate-500">{applications.length?'Try another company, role or status.':'Add your first opportunity to start tracking your progress.'}</p>
        {applications.length?<button type="button" onClick={clear} className="nx-button nx-secondary mt-5">Clear filters</button>:<Link to="/applications/add" className="nx-button nx-primary mt-5"><Plus size={17}/>Add Application</Link>}
      </div>}
    </section>
  </div>
}
