import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useI18n } from './I18nContext'

type ThemeMode = 'light' | 'dark'

interface ThemeModeContextType {
  theme: ThemeMode
  toggleTheme: () => void
}

interface ThemeCompatContextType extends ThemeModeContextType {
  lang: ReturnType<typeof useI18n>['lang']
  setLang: ReturnType<typeof useI18n>['setLang']
  t: ReturnType<typeof useI18n>['t']
}

const ThemeModeContext = createContext<ThemeModeContextType>({
  theme: 'light',
  toggleTheme: () => {},
})

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vl_theme')
      if (saved === 'light' || saved === 'dark') return saved
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'
    }
    return 'light'
  })

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
    localStorage.setItem('vl_theme', theme)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [theme],
  )

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>
}

export const useThemeMode = () => useContext(ThemeModeContext)

export const useTheme = (): ThemeCompatContextType => {
  const { theme, toggleTheme } = useThemeMode()
  const { lang, setLang, t } = useI18n()

  return useMemo(
    () => ({
      theme,
      toggleTheme,
      lang,
      setLang,
      t,
    }),
    [theme, toggleTheme, lang, setLang, t],
  )
}
