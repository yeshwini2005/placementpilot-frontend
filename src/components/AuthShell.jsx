import { ArrowUpRight, BriefcaseBusiness, CalendarDays, BookOpenCheck } from 'lucide-react'
import Brand from './Brand'

const features = [
  { icon: BriefcaseBusiness, title:'Keep applications organized', description:'See the status of every role in your pipeline.' },
  { icon: CalendarDays, title:'Stay ahead of interviews', description:'Plan rounds and track important dates.' },
  { icon: BookOpenCheck, title:'Build progress at your pace', description:'Keep preparation focused and measurable.' },
]

export default function AuthShell({ title, description, children, footer }) {
  return <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[42%_58%]">
    <section className="nx-auth-panel hidden min-h-screen flex-col justify-between px-10 py-10 lg:flex xl:px-14 xl:py-12">
      <Brand/>
      <div className="max-w-[450px]">
        <h2 className="text-[44px] font-semibold leading-[1.1] tracking-[-.055em] text-white xl:text-[54px]">Move your career forward, one step at a time.</h2>
        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#d2e1d0]">A thoughtful space for your applications, interviews, and preparation.</p>
        <div className="mt-12 space-y-5">
          {features.map(({icon:Icon,title,description})=><div key={title} className="flex items-start gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#678568] bg-[#365b41] text-white"><Icon size={20} strokeWidth={1.65}/></span>
            <div><p className="text-sm font-semibold text-white">{title}</p><p className="mt-0.5 text-xs leading-relaxed text-[#d2e1d0]">{description}</p></div>
          </div>)}
        </div>
      </div>
      <a href="/#features" className="flex w-fit items-center gap-2 text-sm font-medium text-[#d2e1d0] hover:text-white">Explore Nexora <ArrowUpRight size={15}/></a>
    </section>
    <section className="flex min-h-screen flex-col px-5 py-6 sm:px-9 lg:px-12">
      <div className="mx-auto w-full max-w-[430px] lg:hidden"><Brand/></div>
      <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-7 sm:py-10">
        <h1 className="text-[32px] font-semibold leading-tight tracking-[-.045em] text-slate-900 sm:text-[36px]">{title}</h1>
        <p className="mb-7 mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
        {children}
        <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">{footer}</div>
      </div>
    </section>
  </main>
}
