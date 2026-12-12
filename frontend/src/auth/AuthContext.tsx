import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { apiFetch } from '../api'
import type { AuthResponse, User } from '../types'

const STORAGE_KEY = 'shop.auth'

interface AuthState {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

function readSession(): AuthResponse | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthResponse | null>(readSession)

  const start = useCallback((response: AuthResponse) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(response))
    setSession(response)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }, [])

  const value = useMemo<AuthState>(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    login: async (email, password) =>
      start(await apiFetch<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } })),
    register: async (name, email, password) =>
      start(await apiFetch<AuthResponse>('/api/auth/register', { method: 'POST', body: { name, email, password } })),
    logout,
  }), [session, start, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
