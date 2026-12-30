import { useState, useRef } from 'react'

export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const running = useRef(false)
  async function run(action) {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError('')
    try { await action() }
    catch (error) { setError(error.message || 'Something went wrong. Please try again.') }
    finally { running.current = false; setBusy(false) }
  }
  return { busy, error, run }
}
