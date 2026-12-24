// Carsai Academy — i18n núcleo (idiomas suportados e contexto React)
// v2.158 (DJ): DICCIONÁRIOS LAZY — os 8 idiomas (~1,7 MB) entravam TODOS no
// bundle inicial do telemóvel. Agora: só o PT (fallback) é eager; os outros 7
// vivem em chunks próprios e carregam A PEDIDO (idioma activo da localStorage,
// ?lang= da URL ou preferência do perfil) — o primeiro paint no telemóvel
// deixa de descarregar 1,7 MB de traduções. O registo DICTS continua síncrono
// para os consumidores: quando o chunk chega, a UI re-renderiza (dictVer).
'use client'
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DICTS, hasDict, PT } from './dicts-client'
import { ensureDict } from './dicts-loaders'
import { useApp } from '@/store/app'
import ManualTranslateBridge from '@/components/lms/manual-translate'

export interface LangInfo { code: string; name: string; native: string; rtl: boolean; flag: string }

export const LANGS: LangInfo[] = [
  { code: 'pt', name: 'Portuguese', native: 'Português', rtl: false, flag: 'pt' },
  { code: 'en', name: 'English', native: 'English', rtl: false, flag: 'en' },
  { code: 'es', name: 'Spanish', native: 'Español', rtl: false, flag: 'es' },
  { code: 'fr', name: 'French', native: 'Français', rtl: false, flag: 'fr' },
  { code: 'de', name: 'German', native: 'Deutsch', rtl: false, flag: 'de' },
  { code: 'ar', name: 'Arabic', native: 'العربية', rtl: true, flag: 'ar' },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', rtl: false, flag: 'sw' },
  { code: 'zh', name: 'Chinese', native: '中文', rtl: false, flag: 'zh' },
]

export { DICTS, ensureDict, hasDict }

interface I18nCtx {
  lang: string
  setLang: (l: string) => void
  t: (key: string, fallback?: string) => string
  rtl: boolean
}

const Ctx = createContext<I18nCtx>({ lang: 'pt', setLang: () => {}, t: (k) => k, rtl: false })

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState('pt')
  // v2.158 (DJ): versão do registo de dicionários — incrementa quando o chunk
  // do idioma activo chega, para a UI re-renderizar com as strings certas.
  const [dictVer, setDictVer] = useState(0)

  useEffect(() => {
    // v2.9: ?lang=xx na URL tem prioridade (hreflang do sitemap aponta para ?lang=)
    let urlLang: string | null = null
    try {
      const p = new URLSearchParams(window.location.search).get('lang')
      if (p && hasDict(p)) urlLang = p
    } catch { /* ignore */ }
    const saved = localStorage.getItem('carsai_lang')
    if (urlLang) {
      setLangState(urlLang)
      localStorage.setItem('carsai_lang', urlLang)
      // remove o parâmetro da URL sem recarregar (mantém partilhas limpas)
      const u = new URL(window.location.href)
      u.searchParams.delete('lang')
      window.history.replaceState({}, '', u.pathname + u.search)
    } else if (saved && hasDict(saved)) setLangState(saved)
  }, [])

  useEffect(() => {
    const rtl = LANGS.find((l) => l.code === lang)?.rtl || false
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  }, [lang])

  // v2.7: novo dispositivo — adopta o idioma guardado no perfil (sem preferência local)
  useEffect(() => {
    const unsub = useApp.subscribe((s) => {
      if (!s.profile || localStorage.getItem('carsai_lang')) return
      const l = typeof s.profile.preferences?.language === 'string' ? s.profile.preferences.language : ''
      if (l && hasDict(l)) setLangState(l)
    })
    return unsub
  }, [])

  // v2.158 (DJ): carrega o dicionário do idioma activo (não-pt) e re-renderiza
  useEffect(() => {
    if (lang === 'pt' || DICTS[lang]) return
    let alive = true
    void ensureDict(lang).then(() => { if (alive) setDictVer((v) => v + 1) })
    return () => { alive = false }
  }, [lang])

  const setLang = (l: string) => {
    setLangState(l)
    localStorage.setItem('carsai_lang', l)
    if (l !== 'pt') void ensureDict(l).then(() => setDictVer((v) => v + 1))
    // v2.7: persiste o idioma no perfil (servidor usa nos e-mails automáticos)
    try {
      const prof = useApp.getState().profile
      if (prof?.id) {
        const prefs = { ...(prof.preferences || {}), language: l }
        void fetch('/api/data', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: prof.id }], payload: { preferences: prefs } }),
        }).catch(() => {})
      }
    } catch { /* silencioso */ }
  }

  const t = (key: string, fallback?: string) => {
    const d = DICTS[lang] || PT
    return d[key] || PT[key] || fallback || key
  }

  // v2.45: tradução instantânea do conteúdo MANUAL — v2.46: SITE INTEIRO (tudo
  // o que estiver em PT enquanto outra língua activa), saltando as strings
  // oficiais do dicionário da língua activa; pt restaura o texto original
  const officialValues = useMemo(() => Object.values(DICTS[lang] || PT), [lang, dictVer])
  return (
    <Ctx.Provider value={{ lang, setLang, t, rtl: LANGS.find((l) => l.code === lang)?.rtl || false }}>
      <ManualTranslateBridge lang={lang} official={officialValues} />
      {children}
    </Ctx.Provider>
  )
}

export const useI18n = () => useContext(Ctx)
