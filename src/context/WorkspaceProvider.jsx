import { useEffect, useState } from 'react'
import { useAuth } from './auth'
import { WorkspaceContext } from './workspace'
import { api } from '../lib/api'

export function WorkspaceProvider({ children }) {
  const { user } = useAuth()
  // Changing accounts remounts the workspace, so the previous account's data can never render.
  return <AccountWorkspace key={user?.id ?? 'signed-out'} user={user}>{children}</AccountWorkspace>
}

function AccountWorkspace({ user, children }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    api('/workspace', { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setData(value) })
      .catch(error => { if (!controller.signal.aborted) setError(error.message) })
    return () => controller.abort()
  }, [user, retry])

  const createRecord = async (kind, body) => {
    const result = await api('/' + kind, { method: 'POST', body })
    setData(previous => ({ ...previous, [kind]: [result, ...previous[kind]] }))
    return result
  }
  const updateRecord = async (kind, id, body) => {
    const result = await api('/' + kind + '/' + id, { method: 'PUT', body })
    setData(previous => ({ ...previous, [kind]: previous[kind].map(item => item.id === id ? result : item) }))
    return result
  }
  const deleteRecord = async (kind, id) => {
    await api('/' + kind + '/' + id, { method: 'DELETE' })
    setData(previous => ({ ...previous, [kind]: previous[kind].filter(item => item.id !== id) }))
  }
  const save = async (key, path, method, body) => {
    const value = await api(path, { method, body })
    setData(previous => ({ ...previous, [key]: value }))
    return value
  }
  const value = {
    data, error, retryWorkspace: () => { setError(''); setRetry(n => n + 1) },
    createRecord, updateRecord, deleteRecord,
    updateProfile: body => save('profile', '/profile', 'PUT', body),
    updateSettings: body => save('settings', '/settings', 'PATCH', body),
    updateTopicProgress: (category, topic, progress) => save('categories', '/preparation/' + category + '/' + topic, 'PATCH', { progress: Number(progress) }),
  }
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
}
