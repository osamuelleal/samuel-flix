import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOCALE_STORAGE_KEY, resolveLocale, type Locale } from './locale'
import { messages, type Messages } from './messages'

interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Messages
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'pt-BR'
  try {
    return resolveLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY), window.navigator.language)
  } catch {
    return resolveLocale(null, window.navigator.language)
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale)

  const setLocale = (next: Locale) => {
    setLocaleState(next)
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next)
    } catch {
      // Private mode can reject storage. The choice still applies for this visit.
    }
  }

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, t: messages[locale] }),
    [locale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
    const meta = document.querySelector('meta[name="description"]')
    if (meta) meta.setAttribute('content', messages[locale].metaDescription)
  }, [locale])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n(): LanguageContextValue {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useI18n must be used inside LanguageProvider')
  return value
}
