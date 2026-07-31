'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { type Locale, t, tNested, getInitialMessage, getQuickPrompts } from '@/lib/i18n'

type LanguageContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: Parameters<typeof t>[1]) => string
  tNested: (group: 'soilTypes' | 'seasons' | 'moistureLevels', key: string) => string
  getInitialMessage: () => string
  getQuickPrompts: () => string[]
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const STORAGE_KEY = 'agrisense-locale'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (stored === 'en' || stored === 'hi') {
      setLocaleState(stored)
    }
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted) {
      localStorage.setItem(STORAGE_KEY, locale)
      document.documentElement.lang = locale === 'hi' ? 'hi' : 'en'
    }
  }, [locale, mounted])

  function setLocale(next: Locale) {
    setLocaleState(next)
  }

  const value: LanguageContextValue = {
    locale,
    setLocale,
    t: (key) => t(locale, key),
    tNested: (group, key) => tNested(locale, group, key),
    getInitialMessage: () => getInitialMessage(locale),
    getQuickPrompts: () => getQuickPrompts(locale),
  }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
