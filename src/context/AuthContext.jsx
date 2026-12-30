import { useEffect, useState } from 'react'
import { AuthContext } from './auth'
import { api } from '../lib/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    api('/auth/me', { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setUser(result.user) })
      .catch(error => {
        if (controller.signal.aborted) return
        if (error.status !== 401) setSessionError(error.message)
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [retry])

  const authenticate = async (path, body) => {
    const result = await api(path, { method: 'POST', body })
    setSessionError('')
    setUser(result.user)
    return result.user
  }
  const login = (email, password) => authenticate('/auth/login', { email, password })
  const register = (name, email, password) => authenticate('/auth/register', { name, email, password })
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' })
    setUser(null)
  }
  const retrySession = () => { setSessionError(''); setLoading(true); setRetry(n => n + 1) }

  return <AuthContext.Provider value={{ user, loading, sessionError, retrySession, login, register, logout }}>{children}</AuthContext.Provider>
}
