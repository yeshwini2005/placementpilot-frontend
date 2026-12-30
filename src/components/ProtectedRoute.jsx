import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useWorkspace } from '../context/workspace'

function Status({ message, retry, logout }) {
  return <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
    <p role="status" className="text-slate-700">{message}</p>
    {retry && <button onClick={retry} className="rounded-lg bg-indigo-600 px-4 py-2 text-white">Try again</button>}
    {logout && <button onClick={() => logout().catch(error => window.alert(error.message))} className="text-sm underline">Sign out</button>}
  </main>
}

export default function ProtectedRoute() {
  const { user, loading, sessionError, retrySession, logout } = useAuth()
  const { data, error, retryWorkspace } = useWorkspace()
  const location = useLocation()
  if (loading) return <Status message="Checking your session…"/>
  if (sessionError) return <Status message={sessionError} retry={retrySession}/>
  if (!user) return <Navigate to="/login" replace state={{ from: location }}/>
  if (error) return <Status message={error} retry={retryWorkspace} logout={logout}/>
  if (!data) return <Status message="Loading your workspace…"/>
  return <Outlet/>
}
