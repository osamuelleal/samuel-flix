export type Locale = 'pt-BR' | 'en'

export const LOCALE_STORAGE_KEY = 'samuel-flix-lang'

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'pt-BR' || value === 'en'
}

/**
 * A saved choice wins. Otherwise English browsers open in English, and every
 * other language — including Portuguese — opens in pt-BR.
 */
export function resolveLocale(stored: string | null | undefined, browserLanguage: string | undefined): Locale {
  if (isLocale(stored)) return stored
  const language = (browserLanguage ?? '').toLowerCase()
  if (language.startsWith('en')) return 'en'
  return 'pt-BR'
}
