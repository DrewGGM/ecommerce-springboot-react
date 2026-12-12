import { useEffect, useState } from 'react'
import { ApiError, apiFetch } from './api'
import { useAuth } from './auth/AuthContext'

interface QueryState<T> {
  data?: T
  error?: string
  loading: boolean
}

/**
 * Loads a GET endpoint whenever the path changes. A result belongs to the request that produced it,
 * so loading is derived instead of stored. An expired session (401) logs the user out.
 */
export function useApiQuery<T>(path: string, authenticated = false): QueryState<T> {
  const { token, logout } = useAuth()
  const requestToken = authenticated ? token : null
  const key = `${path}|${requestToken ?? ''}`
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>({ key: '' })

  useEffect(() => {
    let active = true
    apiFetch<T>(path, { token: requestToken })
      .then((data) => active && setResult({ key, data }))
      .catch((error: ApiError) => {
        if (!active) return
        if (error.status === 401) logout()
        setResult({ key, error: error.message })
      })
    return () => {
      active = false
    }
  }, [key, path, requestToken, logout])

  return result.key === key ? { data: result.data, error: result.error, loading: false } : { loading: true }
}
