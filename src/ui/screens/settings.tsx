// Carsai LMS — configurações da conta (aparência, idioma, modo leve, dados locais)
'use client'
import React, { useState } from 'react'
import { toast } from 'sonner'
import { useI18n, LANGS } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { APP_VERSION } from '@/lib/version'
import { Btn, Chip, Fio, Panel, Check, Field, Input, cx } from '@/ui/pieces'
import { Globe, Zap, Database, Info, SunMoon } from 'lucide-react'

export function SettingsPage({ area }: { area?: string }) {
  const { t, lang, setLang } = useI18n()
  const { profile } = useApp()
  const [lite, setLite] = useState(typeof window !== 'undefined' && localStorage.getItem('carsai_lite_mode') === '1')
  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>(typeof window !== 'undefined' ? ((() => { const s = localStorage.getItem('carsai_theme'); return s === 'light' || s === 'dark' ? s : 'system' })()) : 'system')
  const [emailNotif, setEmailNotif] = useState(true)
  const [busy, setBusy] = useState(false)

  const setTheme = (v: 'light' | 'dark' | 'system') => {
    setThemeState(v)
    let next: 'light' | 'dark' = v === 'dark' ? 'dark' : 'light'
    if (v === 'system') {
      try { localStorage.removeItem('carsai_theme') } catch { /* ignore */ }
      next = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    } else {
      try { localStorage.setItem('carsai_theme', v) } catch { /* ignore */ }
    }
    document.documentElement.setAttribute('data-theme', next)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', next === 'dark' ? '#171410' : '#F7F3EC')
  }

  const savePrefs = async (prefs: Record<string, unknown>) => {
    if (!profile) return
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: profile.id }], payload: { preferences: { ...(profile.preferences || {}), ...prefs } } })
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.settings')}</span><h1 className="t-h1">{t('set.title') || 'Configurações'}</h1></div>
      </div>
      <div className="stack-lg" style={{ maxWidth: 640 }}>
        <Panel title={t('set.appearance') || 'Aparência'} icon={<SunMoon size={15} />} tight>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', padding: 4 }}>
            {([
              { v: 'light', label: t('st.lightMode') || 'Modo claro' },
              { v: 'dark', label: t('st.darkMode') || 'Modo escuro' },
              { v: 'system', label: t('st.systemMode') || 'Seguir o sistema' },
            ] as const).map((o) => (
              <Chip key={o.v} on={theme === o.v} onClick={() => setTheme(o.v)}>{o.label}</Chip>
            ))}
          </div>
        </Panel>
        <Panel title={t('set.language') || 'Idioma'} icon={<Globe size={15} />} tight>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', padding: 4 }}>
            {LANGS.map((l) => (
              <Chip key={l.code} on={lang === l.code} onClick={() => setLang(l.code)}>{l.native}</Chip>
            ))}
          </div>
        </Panel>
        <Panel title={t('set.performance') || 'Performance'} icon={<Zap size={15} />} tight>
          <div style={{ padding: 4 }}>
            <Check
              label={t('set.liteMode') || 'Modo leve'}
              hint={t('set.liteHint') || 'Reduz efeitos e pré-carregamentos — recomendado em redes lentas.'}
              checked={lite}
              onChange={(v) => {
                setLite(v)
                try { localStorage.setItem('carsai_lite_mode', v ? '1' : '0') } catch { /* ignore */ }
                document.documentElement.classList.toggle('lite', v)
              }}
            />
          </div>
        </Panel>
        <Panel title={t('set.notifications') || 'Notificações'} tight>
          <div style={{ padding: 4 }}>
            <Check
              label={t('set.notifEmail') || 'Receber novidades por e-mail'}
              checked={emailNotif}
              onChange={(v) => { setEmailNotif(v); void savePrefs({ email_marketing: v }) }}
            />
          </div>
        </Panel>
        <Panel title={t('set.data') || 'Dados locais'} icon={<Database size={15} />} tight>
          <div style={{ padding: 4 }}>
            <p className="t-small mb-2">{t('set.dataHint') || 'A plataforma guarda apenas preferências (idioma, filtros) neste dispositivo.'}</p>
            <Btn v="danger" sm onClick={() => {
              try {
                Object.keys(localStorage).filter((k) => k.startsWith('carsai_')).forEach((k) => localStorage.removeItem(k))
                toast.success(t('set.cleared') || 'Dados locais limpos')
              } catch { /* ignore */ }
            }}>{t('set.clearLocal') || 'Limpar dados locais'}</Btn>
          </div>
        </Panel>
        <Panel title={t('set.about') || 'Sobre'} icon={<Info size={15} />} tight>
          <div style={{ padding: 4 }}>
            <p className="t-small">Carsai LMS · v{APP_VERSION}</p>
            <p className="t-tiny mt-1">{t('set.aboutBody') || 'A escola digital da Carsai Mozambique — formação com certificado, de Moçambique para o mundo.'}</p>
          </div>
        </Panel>
      </div>
    </>
  )
}

void Fio
void Field
void cx
