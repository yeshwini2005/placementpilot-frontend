import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/auth'
import AuthShell from '../components/AuthShell'

export default function Login() {
  const navigate=useNavigate()
  const location=useLocation()
  const { login, user, loading }=useAuth()
  const [form,setForm]=useState({email:'',password:''})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [visible,setVisible]=useState(false)
  const change=event=>{setForm(previous=>({...previous,[event.target.name]:event.target.value}));setError('')}
  const submit=async event=>{
    event.preventDefault()
    if (busy) return
    if (!form.email || !form.password) {setError('Please enter your email and password.');return}
    setBusy(true)
    try {
      await login(form.email,form.password)
      navigate(location.state?.from?.pathname || '/dashboard',{replace:true})
    } catch(error) {setError(error.message)}
    finally {setBusy(false)}
  }
  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600">Checking your session…</div>
  if (user) return <Navigate to="/dashboard" replace/>
  return <AuthShell title="Welcome back" description="Sign in to your career workspace and continue where you left off."
    footer={<>New to Nexora? <Link to="/register" className="font-semibold text-indigo-700 hover:underline">Create an account</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      {error && <p role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div><label htmlFor="login-email" className="mb-2 block text-[13px] font-semibold text-slate-700">Email address</label>
        <input id="login-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={change} className="nx-field"/></div>
      <div><label htmlFor="login-password" className="mb-2 block text-[13px] font-semibold text-slate-700">Password</label>
        <div className="relative"><input id="login-password" name="password" type={visible?'text':'password'} autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={change} className="nx-field pr-12"/>
          <button type="button" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 hover:text-slate-800" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button>
        </div></div>
      <button className="nx-button nx-primary w-full !min-h-[46px]" type="submit" disabled={busy}>{busy?'Signing in…':'Sign In'}<ArrowRight size={17}/></button>
    </form>
  </AuthShell>
}
