import { useCallback, useState } from 'react'

export type AppTheme = 'cream' | 'light' | 'dark'

const STORAGE_KEY = 'lumi-theme'

const META_COLORS: Record<AppTheme, string> = {
  cream: '#FBF7F2',
  light: '#FFFFFF',
  dark: '#121113',
}

function isAppTheme(value: unknown): value is AppTheme {
  return value === 'cream' || value === 'light' || value === 'dark'
}

/** Kayıtlı temayı okur. Tema bu cihazda (tarayıcıda) saklanır. */
export function getStoredTheme(): AppTheme {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return isAppTheme(value) ? value : 'cream'
  } catch {
    return 'cream'
  }
}

/** Temayı sayfaya uygular (renkler index.css içindeki data-theme kurallarından gelir). */
export function applyTheme(theme: AppTheme) {
  const root = document.documentElement
  if (theme === 'cream') delete root.dataset.theme
  else root.dataset.theme = theme
  root.style.colorScheme = theme === 'dark' ? 'dark' : 'light'

  const meta = document.querySelector('meta[name="theme-color"]')
  meta?.setAttribute('content', META_COLORS[theme])
}

export function useAppTheme() {
  const [theme, setThemeState] = useState<AppTheme>(() => getStoredTheme())

  const setTheme = useCallback((next: AppTheme) => {
    setThemeState(next)
    applyTheme(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Gizli sekme vb. durumlarda kaydedilemezse tema sadece bu oturumda geçerli olur.
    }
  }, [])

  return { theme, setTheme }
}
