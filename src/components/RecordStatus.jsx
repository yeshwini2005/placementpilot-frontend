const tones = {
  Applied: 'bg-blue-50 text-blue-700',
  'Online Assessment': 'bg-amber-50 text-amber-700',
  Interview: 'bg-violet-50 text-violet-700',
  Offer: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
  Upcoming: 'bg-violet-50 text-violet-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-red-50 text-red-700',
  Passed: 'bg-emerald-50 text-emerald-700',
  'Waiting for Result': 'bg-amber-50 text-amber-700',
  'Past scheduled': 'bg-slate-100 text-slate-600',
}
export default function RecordStatus({ value }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap ${tones[value] || 'bg-slate-100 text-slate-700'}`}>
    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current opacity-65"/>{value}
  </span>
}
