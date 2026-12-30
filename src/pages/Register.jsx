import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/auth'
import AuthShell from '../components/AuthShell'

export default function Register() {
  const navigate=useNavigate()
  const { register, user, loading }=useAuth()
  const [form,setForm]=useState({name:'',email:'',password:'',confirmPassword:''})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [visible,setVisible]=useState(false)
  const change=event=>{setForm(previous=>({...previous,[event.target.name]:event.target.value}));setError('')}
  const submit=async event=>{
    event.preventDefault()
    if (busy) return
    if (Object.values(form).some(value=>!value)) {setError('Please fill in all fields.');return}
    if (form.password.length<8) {setError('Password must contain at least 8 characters.');return}
    if (form.password!==form.confirmPassword) {setError('Passwords do not match.');return}
    setBusy(true)
    try {
      await register(form.name,form.email,form.password)
      navigate('/dashboard',{replace:true})
    } catch(error) {setError(error.message)}
    finally {setBusy(false)}
  }
  if (loading) return <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-600">Checking your session…</div>
  if (user) return <Navigate to="/dashboard" replace/>
  return <AuthShell title="Create your account" description="Start your private placement workspace."
    footer={<>Already have an account? <Link to="/login" className="font-semibold text-indigo-700 hover:underline">Sign in</Link></>}>
    <form onSubmit={submit} className="space-y-4">
      {error && <p role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div><label htmlFor="register-name" className="mb-2 block text-[13px] font-semibold text-slate-700">Full name</label>
        <input id="register-name" name="name" type="text" autoComplete="name" placeholder="Your full name" required value={form.name} onChange={change} className="nx-field"/></div>
      <div><label htmlFor="register-email" className="mb-2 block text-[13px] font-semibold text-slate-700">Email address</label>
        <input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={change} className="nx-field"/></div>
      <div><label htmlFor="register-password" className="mb-2 block text-[13px] font-semibold text-slate-700">Password</label>
        <div className="relative"><input id="register-password" name="password" type={visible?'text':'password'} autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required value={form.password} onChange={change} className="nx-field pr-12"/>
          <button type="button" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 hover:text-slate-800" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button>
        </div></div>
      <div><label htmlFor="register-confirm" className="mb-2 block text-[13px] font-semibold text-slate-700">Confirm password</label>
        <input id="register-confirm" name="confirmPassword" type={visible?'text':'password'} autoComplete="new-password" placeholder="Re-enter your password" required value={form.confirmPassword} onChange={change} className="nx-field"/></div>
      <button className="nx-button nx-primary w-full !min-h-[46px]" type="submit" disabled={busy}>{busy?'Creating account…':'Create Account'}<ArrowRight size={17}/></button>
    </form>
  </AuthShell>
}
