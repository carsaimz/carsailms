// Carsai LMS — primitivas da interface (todas novas, sem biblioteca de
// componentes por baixo: o sistema editorial é desenhado aqui de raiz).
'use client'
import React, { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Sym } from './brand'

/* junta classes */
export function cx(...v: Array<string | false | null | undefined>): string {
  return v.filter(Boolean).join(' ')
}

/* ─── botão ──────────────────────────────────────────────────────────────── */
type BtnVariant = 'ink' | 'coral' | 'out' | 'ghost' | 'danger' | 'on-ink' | 'link'
export function Btn({
  v = 'ink', sm, lg, block, icon, loading, children, className, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  v?: BtnVariant; sm?: boolean; lg?: boolean; block?: boolean
  icon?: React.ReactNode; loading?: boolean
}) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        'btn',
        `btn-${v}`,
        sm && 'btn-sm', lg && 'btn-lg', block && 'btn-block',
        className,
      )}
    >
      {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : icon}
      {children}
    </button>
  )
}

export function BtnIcon({ className, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...rest} aria-label={rest['aria-label'] || 'acção'} className={cx('btn btn-ghost btn-icon', className)}>{children}</button>
}

/* ─── campos ─────────────────────────────────────────────────────────────── */
export function Field({ label, hint, error, children, className }: {
  label?: string; hint?: string; error?: string; children: React.ReactNode; className?: string
}) {
  return (
    <label className={cx('field', className)}>
      {label && <span className="field-label">{label}</span>}
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  )
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx('input', props.className)} />
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx('textarea', props.className)} />
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx('select', props.className)} />
}
export function Check({ label, checked, onChange, hint }: {
  label: React.ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: string
}) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}{hint && <span className="field-hint" style={{ display: 'block' }}>{hint}</span>}</span>
    </label>
  )
}

export function SearchBox({ value, onChange, placeholder, onEnter, autoFocus }: {
  value: string; onChange: (v: string) => void; placeholder?: string
  onEnter?: () => void; autoFocus?: boolean
}) {
  return (
    <div className="search">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4-4" /></svg>
      <input
        type="search" value={value} placeholder={placeholder} autoFocus={autoFocus}
        aria-label={placeholder || 'pesquisar'}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && onEnter) onEnter() }}
      />
    </div>
  )
}

/* ─── chips / etiquetas ──────────────────────────────────────────────────── */
export function Chip({ on, tone, className, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  on?: boolean; tone?: 'coral' | 'olive' | 'lav' | 'amber'
}) {
  const Tag = (rest.onClick ? 'button' : 'span') as 'button'
  return (
    <Tag {...(rest as object)} className={cx('chip', on && 'chip-on', tone && `chip-${tone}`, className)}>
      {children}
    </Tag>
  )
}

/* cor de categoria estável por nome (disciplina de sinais: 4 tons) */
const CAT_COLORS = ['#F06A4E', '#7C8F52', '#8B7DB8', '#B98A2F']
export function catColor(name: string | null | undefined): string {
  if (!name) return CAT_COLORS[0]
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return CAT_COLORS[h % CAT_COLORS.length]
}
export function CatDot({ name }: { name: string | null | undefined }) {
  return <span className="cat-block" style={{ background: catColor(name) }} aria-hidden="true" />
}

/* ─── fio de secção ──────────────────────────────────────────────────────── */
export function Fio({ idx, title, side, id }: { idx?: string; title: React.ReactNode; side?: React.ReactNode; id?: string }) {
  return (
    <div className="fio" id={id}>
      {idx && <span className="fio-idx">{idx}</span>}
      <h2 className="fio-title">{title}</h2>
      {side && <div className="fio-side row">{side}</div>}
    </div>
  )
}

/* ─── painel ─────────────────────────────────────────────────────────────── */
export function Panel({ title, sub, actions, foot, tight, children, className, icon, style }: {
  title?: React.ReactNode; sub?: string; actions?: React.ReactNode; foot?: React.ReactNode
  tight?: boolean; children: React.ReactNode; className?: string
  icon?: React.ReactNode; style?: React.CSSProperties
}) {
  return (
    <section className={cx('panel', className)} style={style}>
      {(title || actions) && (
        <div className="panel-head">
          <div className="row" style={{ gap: 10 }}>
            {icon && <span style={{ color: 'var(--coral-ink)', display: 'inline-flex' }}>{icon}</span>}
            <div>
              {title && <h3 className="panel-title">{title}</h3>}
              {sub && <div className="t-small" style={{ marginTop: 2 }}>{sub}</div>}
            </div>
          </div>
          {actions && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
        </div>
      )}
      <div className={tight ? 'panel-body-tight' : 'panel-body'}>{children}</div>
      {foot && <div className="panel-foot">{foot}</div>}
    </section>
  )
}

/* ─── estatística ────────────────────────────────────────────────────────── */
export function Stat({ n, label, hint, tone }: { n: React.ReactNode; label: string; hint?: string; tone?: 'coral' | 'olive' | 'lav' | 'amber' }) {
  return (
    <div className={cx('stat', tone === 'olive' && 's-olive', tone === 'lav' && 's-lav', tone === 'amber' && 's-amber')}>
      <div className="stat-num">{n}</div>
      <div className="stat-label">{label}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  )
}

/* ─── progresso ──────────────────────────────────────────────────────────── */
export function Meter({ pct, coral, num }: { pct: number; coral?: boolean; num?: boolean }) {
  const p = Math.max(0, Math.min(100, Math.round(pct)))
  return (
    <div className="meter-row">
      <div className="meter" role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} style={{ flex: 1 }}>
        <div className={cx('meter-fill', coral && 'coral-f')} style={{ width: `${p}%` }} />
      </div>
      {num !== false && <span className="meter-num">{p}%</span>}
    </div>
  )
}
export function Seal({ pct, small, olive }: { pct: number; small?: boolean; olive?: boolean }) {
  return <span className={cx('seal', small && 'small', olive && 'olive')}>{Math.round(pct)}%</span>
}

/* ─── abas ───────────────────────────────────────────────────────────────── */
export function Tabs({ tabs, on, onChange }: { tabs: { id: string; label: React.ReactNode }[]; on: string; onChange: (id: string) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={on === t.id} className={cx('tab', on === t.id && 'tab-on')} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

/* ─── modal ──────────────────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, foot, lg }: {
  open: boolean; onClose: () => void; title?: React.ReactNode
  children: React.ReactNode; foot?: React.ReactNode; lg?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open || typeof document === 'undefined') return null
  return createPortal(
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={cx('modal', lg && 'modal-lg')} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'diálogo'}>
        {title !== undefined && (
          <div className="modal-head">
            <h3 className="modal-title">{title}</h3>
            <BtnIcon aria-label="fechar" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </BtnIcon>
          </div>
        )}
        <div className="modal-body">{children}</div>
        {foot && <div className="modal-foot">{foot}</div>}
      </div>
    </div>,
    document.body,
  )
}

/* ─── confirmação (substitui confirm()) ──────────────────────────────────── */
const ConfirmCtx = React.createContext<(q: { title: string; body?: string; danger?: boolean }) => Promise<boolean>>(async () => false)
export function useConfirm() { return React.useContext(ConfirmCtx) }
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [q, setQ] = useState<{ title: string; body?: string; danger?: boolean; resolve: (v: boolean) => void } | null>(null)
  const ask = useCallback((qq: { title: string; body?: string; danger?: boolean }) =>
    new Promise<boolean>((resolve) => setQ({ ...qq, resolve })), [])
  return (
    <ConfirmCtx.Provider value={ask}>
      {children}
      {q && (
        <Modal open onClose={() => { q.resolve(false); setQ(null) }} title={q.title}
          foot={<>
            <Btn v="out" onClick={() => { q.resolve(false); setQ(null) }}>Cancelar</Btn>
            <Btn v={q.danger ? 'coral' : 'ink'} onClick={() => { q.resolve(true); setQ(null) }}>Confirmar</Btn>
          </>}>
          {q.body && <p className="t-body">{q.body}</p>}
        </Modal>
      )}
    </ConfirmCtx.Provider>
  )
}

/* ─── menu flutuante ─────────────────────────────────────────────────────── */
export function Menu({ trigger, items, align = 'right', children }: {
  trigger: React.ReactNode
  items?: Array<{ label: React.ReactNode; icon?: React.ReactNode; onClick?: () => void; danger?: boolean; sep?: boolean } | 'sep'>
  align?: 'right' | 'left'
  children?: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className="menu-anchor" ref={ref}>
      <span onClick={() => setOpen((v) => !v)} style={{ display: 'inline-flex' }}>{trigger}</span>
      {open && (
        <div className={cx('menu-pop', align === 'right' ? 'menu-right' : 'menu-left')} role="menu"
          onClick={() => setOpen(false)}>
          {children
            ? children
            : items?.map((it, i) => it === 'sep' ? <div key={i} className="menu-sep" /> : (
              <button key={i} role="menuitem" className={cx('menu-item', it.danger && 'danger')}
                onClick={() => { setOpen(false); it.onClick?.() }}>
                {it.icon}{it.label}
              </button>
            ))}
        </div>
      )}
    </div>
  )
}

/* ─── estados ────────────────────────────────────────────────────────────── */
export function Loading({ label }: { label?: string }) {
  return (
    <div className="loading-block" role="status" aria-live="polite">
      <span className="spinner" />{label || 'A carregar…'}
    </div>
  )
}
export function Empty({ icon, title, body, action }: {
  icon?: React.ReactNode; title: string; body?: string; action?: React.ReactNode
}) {
  return (
    <div className="empty">
      {icon
        ? <div className="empty-ic">{icon}</div>
        : <div className="empty-ic"><Sym size={44} color="var(--line-strong)" /></div>}
      <h3 className="t-h3" style={{ marginBottom: 8 }}>{title}</h3>
      {body && <p className="t-small" style={{ maxWidth: 420, margin: '0 auto 16px' }}>{body}</p>}
      {action}
    </div>
  )
}
export function Skel({ h = 16, w, style }: { h?: number; w?: number | string; style?: React.CSSProperties }) {
  return <div className="skel" style={{ height: h, width: w ?? '100%', ...style }} />
}
export function Callout({ tone, icon, children }: { tone?: 'olive' | 'lav'; icon?: React.ReactNode; children: React.ReactNode }) {
  return <div className={cx('callout', tone === 'olive' && 'c-olive', tone === 'lav' && 'c-lav')}>{icon}{children}</div>
}

/* ─── avatar ─────────────────────────────────────────────────────────────── */
export function Avatar({ name, src, size = 36, tone }: { name?: string | null; src?: string | null; size?: number; tone?: 'lav' | 'coral' }) {
  const initials = (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  return (
    <span className={cx('avatar', tone === 'lav' && 'avatar-lav', tone === 'coral' && 'avatar-coral')} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {src ? <img src={src} alt="" /> : initials}
    </span>
  )
}

/* ─── paginação ──────────────────────────────────────────────────────────── */
export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null
  return (
    <div className="row" style={{ gap: 6, justifyContent: 'center', paddingTop: 16 }}>
      <Btn v="out" sm disabled={page <= 1} onClick={() => onPage(page - 1)}>←</Btn>
      <span className="t-small" style={{ padding: '0 8px' }}>página {page} de {pages}</span>
      <Btn v="out" sm disabled={page >= pages} onClick={() => onPage(page + 1)}>→</Btn>
    </div>
  )
}

/* ─── preço ──────────────────────────────────────────────────────────────── */
export function Price({ amount, currency, free }: { amount: number | null | undefined; currency?: string; free?: boolean }) {
  if (free || !amount) return <span className="price price-free">Grátis</span>
  return <span className="price">{currency || 'MZN'} {Number(amount).toLocaleString('pt-PT')}</span>
}

/* ─── linha de dados genérica (para ecrãs admin) ─────────────────────────── */
export function KeyValue({ items }: { items: Array<[string, React.ReactNode]> }) {
  return (
    <div className="stack" style={{ gap: 10 }}>
      {items.map(([k, v], i) => (
        <div key={i} className="row-between" style={{ gap: 12, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
          <span className="t-meta">{k}</span>
          <span className="t-body" style={{ textAlign: 'right' }}>{v}</span>
        </div>
      ))}
    </div>
  )
}
