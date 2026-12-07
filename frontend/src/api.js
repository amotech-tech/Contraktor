const API_BASE = '/api'

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('accessToken')
  const isFormData = options.body instanceof FormData

  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  const data =
    response.status === 204
      ? null
      : await response.json().catch(() => ({}))

  if (!response.ok) {
    const message =
      data?.detail ||
      Object.entries(data || {})
        .map(([field, value]) =>
          `${field}: ${Array.isArray(value) ? value.join(', ') : value}`
        )
        .join(' ') ||
      `Request failed (${response.status})`

    const error = new Error(message)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}