import React, { createContext, useContext, useMemo } from 'react'
import { useLanguage } from './LanguageContext'
import { getTranslation } from './locales/registry'
import { Language, Translation } from './types'

interface I18nContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: Translation
}

const I18nContext = createContext<I18nContextType>({
  lang: 'en',
  setLang: () => {},
  t: getTranslation('en'),
})

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, setLang } = useLanguage()
  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: getTranslation(lang),
    }),
    [lang, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = () => useContext(I18nContext)
