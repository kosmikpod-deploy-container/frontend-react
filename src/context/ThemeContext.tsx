import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ThemeContext } from './useTheme'
import type { ResolvedTheme, ThemePreference } from './useTheme'

const STORAGE_KEY = 'color-scheme'

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system'
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'light' || raw === 'dark') {
      return raw
    }
  } catch {
    // Ignore blocked storage access
  }
  return 'system'
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function syncMetaColorScheme(preference: ThemePreference): void {
  if (typeof document === 'undefined') return
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  const value = preference === 'system' ? 'light dark' : preference
  if (meta) {
    meta.content = value
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference)
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(readSystemTheme)

  const resolvedTheme: ResolvedTheme = preference === 'system' ? systemTheme : preference

  // Keep <meta name="color-scheme"> synchronized with preference
  useEffect(() => {
    syncMetaColorScheme(preference)
  }, [preference])

  // Follow OS color scheme changes dynamically without clearing pinned user preference
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', handleChange)
    return () => {
      mq.removeEventListener('change', handleChange)
    }
  }, [])

  // Keep multiple open tabs synchronized via window storage event
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEY) {
        setPreferenceState(readStoredPreference())
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    syncMetaColorScheme(next)
    try {
      if (next === 'system') {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, next)
      }
    } catch {
      // Theme still applies in DOM even if localStorage is blocked
    }
  }, [])

  const toggleTheme = useCallback(() => {
    const target: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
    setPreference(target === systemTheme ? 'system' : target)
  }, [resolvedTheme, setPreference, systemTheme])

  return (
    <ThemeContext.Provider
      value={{
        preference,
        systemTheme,
        resolvedTheme,
        setPreference,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
