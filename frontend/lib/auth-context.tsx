'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getMe,
  type AuthRole,
  type AuthUser,
} from '@/lib/api'

const TOKEN_KEY = 'agrisense-auth-token'
const USER_KEY = 'agrisense-auth-user'

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  isAuthenticated: boolean
  setSession: (token: string, user: AuthUser) => void
  logout: () => void
  homePath: string
}

const AuthContext = createContext<AuthContextValue | null>(null)

function roleHome(role?: AuthRole | string) {
  return role === 'buyer' ? '/buyer' : '/dashboard'
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    const savedUser = localStorage.getItem(USER_KEY)
    if (!savedToken) {
      setLoading(false)
      return
    }

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser) as AuthUser)
        setToken(savedToken)
      } catch {
        /* ignore */
      }
    }

    getMe(savedToken)
      .then(({ user: next }) => {
        setUser(next)
        setToken(savedToken)
        localStorage.setItem(USER_KEY, JSON.stringify(next))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setUser(null)
        setToken(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const setSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      setSession,
      logout,
      homePath: roleHome(user?.role),
    }),
    [user, token, loading, setSession, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export { roleHome }
