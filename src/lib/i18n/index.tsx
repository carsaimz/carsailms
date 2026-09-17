// Carsai LMS — i18n núcleo (idiomas suportados e contexto React)
'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { DICTS } from './dicts'

export interface LangInfo { code: string; name: string; native: string; rtl: boolean }

export const LANGS: LangInfo[] = [
  { code: 'pt', name: 'Portuguese', native: 'Português', rtl: false },
  { code: 'en', name: 'English', native: 'English', rtl: false },
  { code: 'es', name: 'Spanish', native: 'Español', rtl: false },
  { code: 'fr', name: 'French', native: 'Français', rtl: false },
  { code: 'de', name: 'German', native: 'Deutsch', rtl: false },
  { code: 'ar', name: 'Arabic', native: 'العربية', rtl: true },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', rtl: false },
  { code: 'zh', name: 'Chinese', native: '中文', rtl: false },
]

interface I18nCtx {
  lang: string
  setLang: (l: string) => void
  t: (key: string, fallback?: string) => string
  rtl: boolean
}

const Ctx = createContext<I18nCtx>({ lang: 'pt', setLang: () => {}, t: (k) => k, rtl: false })

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState('pt')

  useEffect(() => {
    const saved = localStorage.getItem('carsai_lang')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    if (saved && DICTS[saved]) setLangState(saved)
  }, [])

  useEffect(() => {
    const rtl = LANGS.find((l) => l.code === lang)?.rtl || false
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  }, [lang])

  const setLang = (l: string) => {
    setLangState(l)
    localStorage.setItem('carsai_lang', l)
  }

  const t = (key: string, fallback?: string) => {
    const d = DICTS[lang] || DICTS.pt
    return d[key] || DICTS.pt[key] || fallback || key
  }

  return (
    <Ctx.Provider value={{ lang, setLang, t, rtl: LANGS.find((l) => l.code === lang)?.rtl || false }}>
      {children}
    </Ctx.Provider>
  )
}

export const useI18n = () => useContext(Ctx)
