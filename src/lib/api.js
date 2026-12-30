export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch('/api' + path, {
      method, signal, credentials: 'same-origin',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Cannot connect to Nexora. Check that the server is running.', 0)
  }
  const value = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(value?.error || 'Request failed. Please try again.', response.status)
  if (!value) throw new ApiError('Unexpected server response.', response.status)
  return value
}
