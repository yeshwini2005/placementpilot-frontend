import { Link } from 'react-router-dom'

export default function Brand({ to = '/', className = '' }) {
  return <Link to={to} aria-label="Nexora home" className={'inline-flex items-center gap-2.5 ' + className}>
    <span className="nx-mark" aria-hidden="true">N</span>
    <span className="nx-brand-name text-[21px] font-semibold leading-none tracking-[-.05em] text-slate-900">nexora<span className="text-emerald-500">.</span></span>
  </Link>
}
