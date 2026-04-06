import { Language, Translation } from '../types'
import { en } from './en'
import { zh } from './zh'
import { th } from './th'
import { vi } from './vi'
import { id } from './id'
import { ms } from './ms'
import { tl } from './tl'
import { my } from './my'

export const FALLBACK_LANGUAGE: Language = 'en'

export const SUPPORTED_LANGUAGES: Language[] = ['en', 'zh', 'th', 'vi', 'id', 'ms', 'tl', 'my', 'km', 'lo', 'ta']

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  zh: '中文',
  th: 'ไทย',
  vi: 'Tiếng Việt',
  id: 'Bahasa Indonesia',
  ms: 'Bahasa Melayu',
  tl: 'Tagalog',
  my: 'မြန်မာ',
  km: 'ខ្មែរ',
  lo: 'ລາວ',
  ta: 'தமிழ்',
}

export const TRANSLATIONS: Record<Language, Translation> = {
  en,
  zh,
  th,
  vi,
  id,
  ms,
  tl,
  my,
  km: en,
  lo: en,
  ta: en,
}

const mergedTranslationCache = new Map<Language, Translation>()

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const mergeTranslations = (base: Record<string, unknown>, override: Record<string, unknown>): Record<string, unknown> => {
  const result: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(override)) {
    const baseValue = result[key]
    if (isPlainObject(baseValue) && isPlainObject(value)) {
      result[key] = mergeTranslations(baseValue, value)
    } else {
      result[key] = value
    }
  }
  return result
}

export const getTranslation = (lang: Language): Translation => {
  if (!mergedTranslationCache.has(lang)) {
    const target = TRANSLATIONS[lang] || TRANSLATIONS[FALLBACK_LANGUAGE]
    const merged =
      lang === FALLBACK_LANGUAGE
        ? TRANSLATIONS[FALLBACK_LANGUAGE]
        : (mergeTranslations(TRANSLATIONS[FALLBACK_LANGUAGE], target) as Translation)
    mergedTranslationCache.set(lang, merged)
  }
  return mergedTranslationCache.get(lang) || TRANSLATIONS[FALLBACK_LANGUAGE]
}
