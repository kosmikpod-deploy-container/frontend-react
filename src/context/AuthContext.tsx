import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ApiError, authApi, getStoredToken, setStoredToken } from '../lib/api'
import type { User } from '../lib/api'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState<boolean>(() => Boolean(getStoredToken()))

  const refreshUser = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      return
    }
    try {
      const res = await authApi.me()
      setUser(res.user)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setStoredToken(null)
        setUser(null)
      }
      throw err
    }
  }, [])

  useEffect(() => {
    const token = getStoredToken()
    if (!token) {
      return
    }
    let active = true
    authApi
      .me()
      .then((res) => {
        if (active) setUser(res.user)
      })
      .catch(() => {
        if (active) {
          setStoredToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setInitializing(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    setStoredToken(res.token)
    setUser(res.user)
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.register({ name, email, password })
    setStoredToken(res.token)
    setUser(res.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await authApi.logout()
      }
    } catch {
      // Clear local session even if token already expired
    } finally {
      setStoredToken(null)
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
