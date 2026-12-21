// Carsai LMS — shells: cabeçalho/rodapé públicos e a moldura das áreas.
// Estrutura nova: o cabeçalho é uma faixa de leitura com fio inferior; a área
// interna usa margem editorial (sidebar de papel, sem caixas escuras).
'use client'
import React, { useState, useEffect } from 'react'
import { useApp, urlFor, areaForRole } from '@/store/app'
import { useI18n, LANGS } from '@/lib/i18n'
import { api } from '@/lib/client'
import { toast } from 'sonner'
import { Brand, Sym } from './brand'
import { Btn, BtnIcon, Menu, cx } from './pieces'
import { PUBLIC_NAV, type AreaNavItem, type AreaKey } from './nav'
import {
  Menu as MenuIcon, X, Globe, Bell, ExternalLink, LogOut, User as UserIcon,
  Settings as SettingsIcon, ChevronDown, Mail, Sun, Moon,
} from 'lucide-react'

/* ─── alternância de tema (claro/escuro; omissão segue o sistema) ────────── */
export function ThemeToggle() {
  const { t } = useI18n()
  const [theme, setThemeState] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    setThemeState(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light')
  }, [])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setThemeState(next)
    try { localStorage.setItem('carsai_theme', next) } catch { /* privado */ }
    document.documentElement.setAttribute('data-theme', next)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', next === 'dark' ? '#171410' : '#F7F3EC')
  }
  return (
    <BtnIcon aria-label={theme === 'dark' ? (t('st.lightMode') || 'Modo claro') : (t('st.darkMode') || 'Modo escuro')}
      title={theme === 'dark' ? (t('st.lightMode') || 'Modo claro') : (t('st.darkMode') || 'Modo escuro')}
      onClick={toggle}>
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </BtnIcon>
  )
}

/* ─── selector de idioma (nativo — sem bandeiras: o nome próprio basta) ───── */
export function LangPicker({ compact }: { compact?: boolean }) {
  const { lang, setLang } = useI18n()
  const cur = LANGS.find((l) => l.code === lang)
  return (
    <Menu align="right" trigger={
      <Btn v="ghost" sm icon={<Globe size={15} />} aria-label="idioma">
        <span className="nowrap">{compact ? (cur?.code || 'pt').toUpperCase() : cur?.native || 'Português'}</span>
        <ChevronDown size={13} />
      </Btn>
    }>
      {LANGS.map((l) => (
        <button key={l.code} className={cx('menu-item', l.code === lang && 'chip-on')} style={l.code === lang ? { background: 'var(--coral-wash)', color: 'var(--coral-ink)' } : undefined}
          onClick={() => setLang(l.code)}>
          <span style={{ width: 18, fontWeight: 800, fontSize: 11 }}>{l.code.toUpperCase()}</span>{l.native}
        </button>
      ))}
    </Menu>
  )
}

/* ─── faixa de aviso global (texto do admin) ──────────────────────────────── */
export function SiteBanner() {
  const { settings } = useApp()
  const { t } = useI18n()
  const text = String(settings?.banner_text || '')
  if (!text) return null
  const link = String(settings?.banner_link || '')
  return (
    <div className="site-banner" role="note">
      <div className="wrap">
        <span>{text}</span>
        {link && <a href={link} target="_blank" rel="noreferrer" className="btn btn-on-ink btn-sm">{t('c.view')} <ExternalLink size={13} /></a>}
      </div>
    </div>
  )
}

/* ─── cabeçalho público ───────────────────────────────────────────────────── */
export function SiteHeader() {
  const { profile, navigate, route } = useApp()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const here = route.path || 'home'
  useEffect(() => { setOpen(false) }, [here])
  const loginBtn = (
    <>
      <Btn v="ghost" sm onClick={() => navigate('auth', { tab: 'login' })}>{t('au.login') || 'Entrar'}</Btn>
      <Btn v="coral" sm onClick={() => navigate('auth', { tab: 'register' })}>{t('h.ctaPrimary') || 'Começar'}</Btn>
    </>
  )
  return (
    <header className="site-head no-print">
      <div className="wrap site-head-in">
        <a href={urlFor('home')} aria-label="Carsai LMS — início" onClick={(e) => { e.preventDefault(); navigate('home') }}>
          <Brand />
        </a>
        <nav className="site-nav" aria-label={t('c.mainNav') || 'navegação principal'}>
          {PUBLIC_NAV.map((n) => (
            <a key={n.path} href={urlFor(n.path)} className={here === n.path ? 'on' : undefined}
              onClick={(e) => { e.preventDefault(); navigate(n.path) }}>{t(n.key)}</a>
          ))}
          <a href={urlFor('verify')} className={here.startsWith('verify') ? 'on' : undefined}
            onClick={(e) => { e.preventDefault(); navigate('verify') }}>{t('verify.title') || 'Verificar'}</a>
        </nav>
        <div className="head-actions">
          <ThemeToggle />
          <LangPicker compact />
          {profile
            ? <Btn v="ink" sm onClick={() => navigate(areaForRole(profile.role))}>{t('n.dashboard') || 'Painel'}</Btn>
            : <span className="row" style={{ gap: 8 }}>{loginBtn}</span>}
          <BtnIcon className="nav-burger" aria-label="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={18} /> : <MenuIcon size={18} />}
          </BtnIcon>
        </div>
      </div>
      {open && (
        <div className="mobile-menu" id="carsai-mobile-menu">
          {[...PUBLIC_NAV, { key: 'verify.title', path: 'verify' }, { key: 'n.tools', path: 'tools' }].map((n) => (
            <a key={n.path} href={urlFor(n.path)} className={here === n.path ? 'on' : undefined}
              onClick={(e) => { e.preventDefault(); navigate(n.path) }}>{t(n.key)}</a>
          ))}
          <div className="mm-actions">
            {profile
              ? <Btn v="ink" block onClick={() => navigate(areaForRole(profile.role))}>{t('n.dashboard') || 'Painel'}</Btn>
              : <><Btn v="ink" block onClick={() => navigate('auth', { tab: 'login' })}>{t('au.login') || 'Entrar'}</Btn>
                <Btn v="coral" block onClick={() => navigate('auth', { tab: 'register' })}>{t('h.ctaPrimary') || 'Começar'}</Btn></>}
          </div>
        </div>
      )}
    </header>
  )
}

/* ─── rodapé (banda de tinta) ─────────────────────────────────────────────── */
export function SiteFooter() {
  const { navigate } = useApp()
  const { t } = useI18n()
  const go = (path: string) => (e: React.MouseEvent) => { e.preventDefault(); navigate(path) }
  return (
    <footer className="site-foot no-print">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <div className="foot-word">Carsai<span className="coral" style={{ color: 'var(--coral)' }}>.</span></div>
            <p className="t-body" style={{ color: 'var(--on-ink-mute)', maxWidth: 320 }}>{t('h.claim') || 'Aprende uma ideia. Experimenta-a hoje.'}</p>
          </div>
          <div>
            <div className="foot-title">{t('foot.platform') || 'Plataforma'}</div>
            <a className="foot-link" href="/courses" onClick={go('courses')}>{t('n.explore') || 'Explorar cursos'}</a>
            <a className="foot-link" href="/paths" onClick={go('paths')}>{t('n.paths') || 'Trilhas'}</a>
            <a className="foot-link" href="/blog" onClick={go('blog')}>{t('n.blog') || 'Blogue'}</a>
            <a className="foot-link" href="/verify" onClick={go('verify')}>{t('verify.title') || 'Verificar certificado'}</a>
            <a className="foot-link" href="/become-instructor" onClick={go('become-instructor')}>{t('n.teach') || 'Ensinar na Carsai'}</a>
          </div>
          <div>
            <div className="foot-title">{t('foot.support') || 'Suporte'}</div>
            <a className="foot-link" href="/faq" onClick={go('faq')}>{t('n.faq') || 'Perguntas frequentes'}</a>
            <a className="foot-link" href="/contact" onClick={go('contact')}>{t('n.contact') || 'Contacto'}</a>
            <a className="foot-link" href="/tools" onClick={go('tools')}>{t('n.tools') || 'Ferramentas'}</a>
            <a className="foot-link" href="/status">{t('status.title') || 'Estado do serviço'}</a>
          </div>
          <div>
            <div className="foot-title">{t('foot.legal') || 'Legal'}</div>
            <a className="foot-link" href="/terms" onClick={go('terms')}>{t('c.terms') || 'Termos'}</a>
            <a className="foot-link" href="/privacy" onClick={go('privacy')}>{t('c.privacy') || 'Privacidade'}</a>
            <a className="foot-link" href="/cookies" onClick={go('cookies')}>{t('c.cookies') || 'Cookies'}</a>
            <a className="foot-link" href="/dmca" onClick={go('dmca')}>{t('c.dmca') || 'DMCA'}</a>
          </div>
        </div>
        <div className="fio-line">
          <span>© {new Date().getFullYear()} Carsai Mozambique — {t('foot.made') || 'de Moçambique para o mundo'}.</span>
          <span className="row" style={{ gap: 10 }}><Sym size={16} color="var(--coral)" /> v3.0.0</span>
        </div>
      </div>
    </footer>
  )
}

/* ─── moldura das áreas autenticadas ─────────────────────────────────────── */
const AREA_TITLE: Record<AreaKey, string> = {
  student: 'Estudante',
  instructor: 'Formador',
  admin: 'Administração',
  organisation: 'Instituição',
  partner: 'Parceiro',
}

export function AreaShell({ area, items, children, wide }: {
  area: AreaKey; items: AreaNavItem[]; children: React.ReactNode; wide?: boolean
}) {
  const { profile, navigate, route, logout } = useApp()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const here = route.path
  React.useEffect(() => { setOpen(false) }, [here])

  const groups: Array<{ g: string; items: AreaNavItem[] }> = []
  for (const it of items) {
    const last = groups[groups.length - 1]
    if (last && last.g === it.group) last.items.push(it)
    else groups.push({ g: it.group, items: [it] })
  }
  const mail = profile?.email || ''
  const name = profile?.full_name || mail.split('@')[0] || '—'
  const notifPath = area === 'student' ? 'student/notifications' : area === 'instructor' ? 'instructor/notifications' : area === 'admin' ? 'admin/notifications' : ''

  return (
    <div className="area-root">
      {open && <div className="side-veil no-print" onClick={() => setOpen(false)} />}
      <aside className={cx('area-side', open && 'open')} aria-label={AREA_TITLE[area]}>
        <div className="area-side-head">
          <a href="/" onClick={(e) => { e.preventDefault(); navigate('home') }} aria-label="início"><Brand /></a>
          <div className="t-meta" style={{ marginTop: 8 }}>{AREA_TITLE[area]}</div>
          <BtnIcon className="side-close" aria-label="fechar menu" onClick={() => setOpen(false)}><X size={18} /></BtnIcon>
        </div>
        <nav className="area-nav">
          {groups.map((grp, gi) => (
            <div key={gi}>
              <div className="area-group">{t(grp.g)}</div>
              {grp.items.map((it) => {
                const Icon = it.icon
                const on = here === it.path
                return (
                  <a key={it.path + it.key} href={urlFor(it.path)} className={cx('area-item', on && 'on')}
                    aria-current={on ? 'page' : undefined}
                    onClick={(e) => { e.preventDefault(); navigate(it.path) }}>
                    <Icon size={16} />
                    <span className="grow nowrap" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{t(it.key)}</span>
                  </a>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="area-side-foot">
          <div className="area-user">
            <span className="avatar" aria-hidden="true">{(name || '?').slice(0, 1).toUpperCase()}</span>
            <span className="grow" style={{ minWidth: 0 }}>
              <span className="area-user-name">{name}</span>
              <span className="area-user-mail">{mail}</span>
            </span>
          </div>
          <Menu align="left" trigger={<Btn v="out" sm block icon={<SettingsIcon size={14} />}>{t('c.account') || 'Conta'}</Btn>}>
            <button className="menu-item" onClick={() => navigate(`${area}/profile`)}><UserIcon size={14} />{t('n.profile')}</button>
            <button className="menu-item" onClick={() => navigate(`${area}/settings`)}><SettingsIcon size={14} />{t('n.settings')}</button>
            <div className="menu-sep" />
            <button className="menu-item" onClick={() => navigate('home')}><ExternalLink size={14} />{t('c.backToSite') || 'Ver o site'}</button>
            <button className="menu-item danger" onClick={() => void logout()}><LogOut size={14} />{t('au.logout') || 'Terminar sessão'}</button>
          </Menu>
        </div>
      </aside>
      <div className="area-main">
        <div className="area-topbar no-print">
          <div className="area-topbar-in">
            <BtnIcon className="area-burger" aria-label="abrir menu" aria-expanded={open} onClick={() => setOpen(true)}>
              <MenuIcon size={18} />
            </BtnIcon>
            <span className="t-meta grow" style={{ letterSpacing: '0.14em' }}>{AREA_TITLE[area]} · Carsai LMS</span>
            <div className="row" style={{ gap: 6 }}>
              <ThemeToggle />
              <LangPicker compact />
              {notifPath && (
                <BtnIcon aria-label={t('n.notifications')} onClick={() => navigate(notifPath)}>
                  <Bell size={17} />
                </BtnIcon>
              )}
              {area !== 'student' && (
                <BtnIcon aria-label="mensagens" onClick={() => navigate(`${area}/messages`)} title={t('n.messages')}>
                  <Mail size={17} />
                </BtnIcon>
              )}
            </div>
          </div>
        </div>
        <main id="carsai-main" className={cx('area-content', wide && 'area-content-wide')} style={{ flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  )
}

/* ─── assistente flutuante (mesmo motor de chatbot do backend) ───────────── */
export function ChatbotWidget() {
  const { t } = useI18n()
  const { route, profile } = useApp()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs, open])

  const send = async () => {
    const q = text.trim()
    if (!q || busy) return
    setText('')
    const next = [...msgs, { role: 'user' as const, content: q }]
    setMsgs(next)
    setBusy(true)
    try {
      const r = await api.chat(next.slice(-10), { route: route.path, params: route.params, title: t('n.faq'), excerpt: '' }, undefined)
      setMsgs((m) => [...m, { role: 'assistant', content: String(r.reply || '—') }])
    } catch {
      toast.error(t('c.error') || 'Erro')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {open && (
        <div style={{ position: 'fixed', right: 16, bottom: 84, width: 'min(380px, calc(100vw - 32px))', height: 480, zIndex: 70 }} className="panel" >
          <div className="panel-head" style={{ padding: '12px 16px' }}>
            <div className="row" style={{ gap: 10 }}>
              <Sym size={22} />
              <div>
                <div className="panel-title" style={{ fontSize: '0.95rem' }}>{t('chat.title') || 'Assistente Carsai'}</div>
                <div className="t-tiny">{t('chat.sub') || 'Pergunta sobre cursos, pagamentos ou a plataforma'}</div>
              </div>
            </div>
            <BtnIcon aria-label="fechar" onClick={() => setOpen(false)}><X size={16} /></BtnIcon>
          </div>
          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, height: 'calc(100% - 132px)' }}>
            {msgs.length === 0 && (
              <div className="t-small" style={{ color: 'var(--ink-mute)' }}>{t('chat.hello') || 'Olá! Em que posso ajudar no teu percurso de aprendizagem?'}</div>
            )}
            {msgs.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '86%',
                padding: '9px 12px',
                borderRadius: 'var(--r2)',
                background: m.role === 'user' ? 'var(--ink)' : 'var(--paper-sunken)',
                color: m.role === 'user' ? 'var(--on-ink)' : 'var(--ink-soft)',
                fontSize: '0.86rem', whiteSpace: 'pre-wrap', lineHeight: 1.5,
              }}>{m.content}</div>
            ))}
            {busy && <div className="row" style={{ gap: 8 }}><span className="spinner" style={{ width: 16, height: 16 }} /><span className="t-tiny">…</span></div>}
          </div>
          <div style={{ borderTop: '1px solid var(--line)', padding: 12, display: 'flex', gap: 8 }}>
            <input
              className="input" style={{ flex: 1 }} value={text} placeholder={t('chat.ph') || 'Escreve a tua pergunta…'}
              onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void send() }}
            />
            <Btn v="coral" sm onClick={() => void send()} disabled={busy || !text.trim()} aria-label="enviar">→</Btn>
          </div>
        </div>
      )}
      <button
        className="no-print"
        aria-label={t('chat.title') || 'assistente'}
        onClick={() => setOpen((v) => !v)}
        style={{
          position: 'fixed', right: 16, bottom: 16, zIndex: 70, width: 52, height: 52, borderRadius: '50%',
          background: 'var(--ink)', color: 'var(--on-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 12px 32px rgba(32,29,25,0.3)', transition: 'transform 160ms',
        }}
      >
        {open ? <X size={20} /> : <Sym size={26} color="var(--on-ink)" />}
      </button>
    </>
  )
}
