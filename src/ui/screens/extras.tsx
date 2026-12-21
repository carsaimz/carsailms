// Carsai LMS — páginas públicas complementares: ferramentas, ranking,
// premium, FAQ, documentação, laboratório, factura e manutenção.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDate, fmtDateTime, fmtMoney } from '@/ui/data'
import { FAQ_ITEMS as FAQ_DATA } from '@/lib/i18n/faq-data'
import { Btn, Chip, Fio, Empty, Loading, Panel, SearchBox, Input, Field, cx } from '@/ui/pieces'
import { VOICE } from '@/ui/brand'
import { Wrench, Trophy, Sparkles, BookOpenCheck, LifeBuoy, FileText } from 'lucide-react'

/* ─── ferramentas (calculadoras client-side) ─────────────────────────────── */
export function ToolsPage() {
  const { t } = useI18n()
  const [hours, setHours] = useState(5)
  const [min, setMin] = useState(45)
  const [sessions, setSessions] = useState(2)
  const [price, setPrice] = useState(1500)
  const [students, setStudents] = useState(24)
  const totalMin = hours * 60 + min
  const weeks = sessions > 0 ? Math.ceil(totalMin / (sessions * 60)) : 0
  const gross = price * students
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.tools') || 'Ferramentas'} />
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('tools.sub') || 'Calculadoras rápidas para planear o teu estudo e os teus cursos.'}</p>
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <Panel title={t('tools.studyPlan') || 'Plano de estudo'}>
          <p className="t-small mb-3">{t('tools.studyHint') || 'Quantas semanas preciso para concluir um curso?'}</p>
          <div className="grid grid-3" style={{ gap: 10 }}>
            <Field label={t('tools.hours') || 'Horas'}><Input type="number" min={0} value={hours} onChange={(e) => setHours(Number(e.target.value) || 0)} /></Field>
            <Field label={t('tools.minutes') || 'Min.'}><Input type="number" min={0} max={59} value={min} onChange={(e) => setMin(Number(e.target.value) || 0)} /></Field>
            <Field label={t('tools.sessionsWk') || 'Sessões/semana'}><Input type="number" min={1} value={sessions} onChange={(e) => setSessions(Number(e.target.value) || 1)} /></Field>
          </div>
          <div className="callout c-olive mt-3" style={{ borderLeftColor: 'var(--olive)' }}>
            {weeks > 0 ? `${t('tools.result1') || 'Cerca de'} ${weeks} ${t('tools.weeks') || 'semanas'} (${totalMin} ${t('tools.totalMin') || 'minutos'})` : '—'}
          </div>
        </Panel>
        <Panel title={t('tools.revenue') || 'Receita estimada (formador)'}>
          <p className="t-small mb-3">{t('tools.revenueHint') || 'Matrículas × preço do curso'}</p>
          <div className="grid grid-2" style={{ gap: 10 }}>
            <Field label={t('tools.price') || 'Preço (MZN)'}><Input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} /></Field>
            <Field label={t('tools.students') || 'Estudantes'}><Input type="number" min={0} value={students} onChange={(e) => setStudents(Number(e.target.value) || 0)} /></Field>
          </div>
          <div className="callout mt-3">{fmtMoney(gross)} <span className="t-tiny">— {t('tools.gross') || 'bruto, antes da comissão da plataforma'}</span></div>
        </Panel>
      </div>
    </div>
  )
}

/* ─── ranking público ────────────────────────────────────────────────────── */
export function RankingPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ user_id: string; name: string; points: number; level?: string }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('leaderboard').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('rk.title') || 'Ranking'} />
      <p className="t-body mb-4">{t('rk.sub') || 'Os percursos mais constantes do mês — pontos por aulas concluídas, testes e metas.'}</p>
      {loading ? <Loading /> : rows.length === 0 ? <Empty title={t('rk.empty') || 'Ranking em construção'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>#</th><th>{t('rk.name') || 'Nome'}</th><th>{t('rk.level') || 'Nível'}</th><th style={{ textAlign: 'right' }}>{t('rk.points') || 'Pontos'}</th></tr></thead>
          <tbody>
            {rows.slice(0, 25).map((r, i) => (
              <tr key={r.user_id || i}>
                <td className="num">{i + 1}</td>
                <td className="strong">{r.name}</td>
                <td>{r.level || '—'}</td>
                <td className="num" style={{ textAlign: 'right' }}>{Number(r.points).toLocaleString('pt-PT')}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </div>
  )
}

/* ─── premium ────────────────────────────────────────────────────────────── */
export function PremiumPage() {
  const { t } = useI18n()
  const { navigate, profile, settings } = useApp()
  const plans = [
    { id: 'monthly', name: t('pr.monthly') || 'Mensal', price: settings?.premium_price_monthly ?? 900, per: t('pr.month') || 'mês' },
    { id: 'yearly', name: t('pr.yearly') || 'Anual', price: settings?.premium_price_yearly ?? 8900, per: t('pr.year') || 'ano' },
  ]
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio idx="01" title={t('pr.title') || 'Carsai Premium'} />
      <p className="t-body mb-4">{t('pr.sub') || 'Acesso total ao catálogo, certificados sem taxa e prioridade no suporte.'}</p>
      <div className="grid grid-2">
        {plans.map((p) => (
          <div key={p.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="row-between"><b style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem' }}>{p.name}</b><Chip tone="coral">Premium</Chip></div>
            <div className="stat-num">{fmtMoney(Number(p.price))}<span className="t-tiny" style={{ fontWeight: 400 }}> / {p.per}</span></div>
            <ul className="stack" style={{ gap: 8 }}>
              {[t('pr.b1') || 'Todos os cursos incluídos', t('pr.b2') || 'Certificados sem taxa', t('pr.b3') || 'Suporte prioritário'].map((b, i) => (
                <li key={i} className="row" style={{ gap: 8 }}><Sparkles size={14} className="coral" /><span className="t-body" style={{ fontSize: '0.9rem' }}>{b}</span></li>
              ))}
            </ul>
            <Btn v="ink" block style={{ marginTop: 'auto' }} onClick={() => profile ? navigate('student/payments') : navigate('auth', { tab: 'register', redirect: 'premium' })}>
              {t('pr.subscribe') || 'Assinar'}
            </Btn>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── FAQ ────────────────────────────────────────────────────────────────── */
export function FaqPage() {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const items = useMemo(() => {
    /** FaqItem.q/.a são Record<FaqLang,string> — resolver para a língua activa. */
    const L = (v: unknown): string => {
      if (typeof v === 'string') return v
      if (v && typeof v === 'object') {
        const rec = v as Record<string, string>
        return rec[lang] || rec.pt || Object.values(rec)[0] || ''
      }
      return ''
    }
    const data = (FAQ_DATA || []) as unknown as Array<Record<string, unknown>>
    return data.map((d) => ({ q: L(d.q ?? d.question), a: L(d.a ?? d.answer) }))
      .filter((d) => d.q)
      .filter((d) => !q.trim() || `${d.q} ${d.a}`.toLowerCase().includes(q.toLowerCase()))
  }, [q, lang])
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio idx="01" title={t('n.faq') || 'Perguntas frequentes'} />
      <div style={{ maxWidth: 420, marginBottom: 24 }}><SearchBox value={q} onChange={setQ} placeholder={t('faq.search') || 'Pesquisar nas perguntas…'} /></div>
      <div className="stack" style={{ gap: 0 }}>
        {items.map((it, i) => (
          <div key={i} style={{ borderBottom: '1px solid var(--line)' }}>
            <button className="row-between" style={{ width: '100%', padding: '16px 4px', textAlign: 'left' }}
              aria-expanded={open === String(i)} onClick={() => setOpen(open === String(i) ? null : String(i))}>
              <span style={{ fontWeight: 700, fontSize: '0.98rem' }}>{it.q}</span>
              <span className="t-meta">{open === String(i) ? '−' : '+'}</span>
            </button>
            {open === String(i) && <p className="t-body" style={{ paddingBottom: 16, paddingLeft: 4 }}>{it.a}</p>}
          </div>
        ))}
      </div>
      {items.length === 0 && <Empty title={t('faq.none') || 'Nada encontrado'} />}
    </div>
  )
}

/* ─── documentação ───────────────────────────────────────────────────────── */
const DOC_SECTIONS = [
  'docs.start', 'docs.courses', 'docs.lessons', 'docs.quizzes', 'docs.certs',
  'docs.live', 'docs.paths', 'docs.shop', 'docs.materials', 'docs.mobile', 'docs.offline',
] as const
export function DocsPage() {
  const { t } = useI18n()
  const [active, setActive] = useState<string>(DOC_SECTIONS[0])
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('docs.title') || 'Documentação'} />
      <p className="t-body mb-4">{t('docs.sub') || 'O manual da plataforma — como estudar, ensinar e gerir, passo a passo.'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: '220px minmax(0,1fr)', gap: 32, alignItems: 'start' }} className="docs-grid">
        <nav className="stack" style={{ gap: 2, position: 'sticky', top: 84 }}>
          {DOC_SECTIONS.map((s) => (
            <button key={s} className={cx('area-item', active === s && 'on')} onClick={() => setActive(s)} style={{ width: '100%' }}>
              <FileText size={14} />{t(s)}
            </button>
          ))}
        </nav>
        <div>
          {DOC_SECTIONS.filter((s) => s === active).map((s) => {
            // Bloco só entra se existir de verdade — t devolve a própria chave quando falta.
            const realBlocks = [1, 2, 3, 4]
              .map((i) => ({ h: t(`${s}.h${i}`), b: t(`${s}.b${i}`) }))
              .filter((x) => x.h && x.h !== `${s}.h1` && x.h !== `${s}.h2` && x.h !== `${s}.h3` && x.h !== `${s}.h4` && !x.h.startsWith(`${s}.`))
            return (
              <div key={s} className="stack-lg">
                <h2 className="t-h2">{t(s)}</h2>
                {realBlocks.map((b, i) => (
                  <section key={i}>
                    <h3 className="t-h4" style={{ fontFamily: 'var(--sans)' }}>{b.h}</h3>
                    <p className="t-body mt-1">{b.b}</p>
                  </section>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ─── laboratório de prática (client-side, sem backend) ──────────────────── */
export function LabPage() {
  const { t } = useI18n()
  const [code, setCode] = useState('<h1>Olá, Carsai</h1>\n<p>Edita o HTML e vê o resultado ao lado.</p>')
  const [showOut, setShowOut] = useState(true)
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('lab.title') || 'Laboratório'} />
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('lab.sub') || 'Bancada de prática: escreve, executa e vê o resultado. Tudo corre no teu navegador.'}</p>
      <div className="grid grid-2" style={{ alignItems: 'stretch' }}>
        <Panel title="HTML" actions={<Btn v="ghost" sm onClick={() => setShowOut((v) => !v)}>{showOut ? (t('lab.hide') || 'Ocultar resultado') : (t('lab.show') || 'Ver resultado')}</Btn>} tight>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            style={{
              width: '100%', minHeight: 380, background: 'var(--surface-ink)', color: '#E8E1D5',
              border: 0, padding: 16, fontFamily: 'var(--mono)', fontSize: '0.85rem', lineHeight: 1.6, resize: 'vertical', outline: 'none',
            }}
          />
        </Panel>
        <Panel title={t('lab.result') || 'Resultado'} tight>
          <iframe title="resultado" sandbox="allow-scripts" srcDoc={`<!doctype html><html><body style="font-family:system-ui;padding:16px;color:#201D19">${code}</body></html>`}
            style={{ width: '100%', minHeight: 380, border: 0, background: '#fff' }} />
        </Panel>
      </div>
      <div className="row mt-3" style={{ gap: 10, flexWrap: 'wrap' }}>
        <Chip>{t('lab.note') || 'A prática de Python e terminal vive nos ecrãs das áreas autenticadas.'}</Chip>
      </div>
    </div>
  )
}

/* ─── factura ────────────────────────────────────────────────────────────── */
export function InvoicePage({ id }: { id: string }) {
  const { t } = useI18n()
  const [inv, setInv] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.data({ op: 'select', table: 'invoices', filters: [{ op: 'eq', col: 'id', val: id }], single: true })
      .then((r) => setInv((r.data as unknown as Record<string, unknown>) || null)).catch(() => {}).finally(() => setLoading(false))
  }, [id])
  if (loading) return <Loading />
  if (!inv) return <div className="wrap band"><Empty title={t('inv.notFound') || 'Factura não encontrada'} /></div>
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio title={t('inv.title') || 'Factura'} />
      <div className="panel">
        <div className="panel-head"><b style={{ fontFamily: 'var(--serif)' }}>{String(inv.number || id).slice(0, 18)}</b><span className="t-small">{fmtDate(inv.created_at as string)}</span></div>
        <div className="panel-body">
          <div className="row-between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}><span className="t-meta">{t('inv.course') || 'Curso'}</span><b>{String(inv.course_title || '—')}</b></div>
          <div className="row-between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}><span className="t-meta">{t('inv.amount') || 'Valor'}</span><b>{fmtMoney(Number(inv.amount || 0), String(inv.currency || 'MZN'))}</b></div>
          <div className="row-between"><span className="t-meta">{t('inv.status') || 'Estado'}</span><b>{String(inv.status || '—')}</b></div>
        </div>
        <div className="panel-foot"><Btn v="out" sm onClick={() => window.print()}>{t('c.print') || 'Imprimir'}</Btn></div>
      </div>
    </div>
  )
}

/* ─── manutenção ─────────────────────────────────────────────────────────── */
export function MaintenancePage() {
  const { t } = useI18n()
  const { settings } = useApp()
  const msg = String(settings?.maintenance_message || t('maint.default') || 'Estamos a fazer melhorias. Voltamos dentro de pouco tempo.')
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 460, textAlign: 'center' }}>
        <div className="row" style={{ gap: 10, justifyContent: 'center', marginBottom: 24 }}>
          <img src="/logo.svg" alt="" width={40} height={40} />
          <span className="brand-word">CARSAI</span>
        </div>
        <h1 className="t-h1">{t('maint.title') || 'Em manutenção'}</h1>
        <p className="t-lead mt-3">{msg}</p>
        <p className="t-tiny mt-6">{VOICE.claim}</p>
      </div>
    </div>
  )
}

export function MaintenanceAdminBar() {
  const { t } = useI18n()
  const { navigate } = useApp()
  return (
    <div className="site-banner" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 60 }}>
      <div className="wrap">
        <span><LifeBuoy size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />{t('maint.adminBar') || 'Modo manutenção activo (visível só ao admin)'}</span>
        <Btn v="on-ink" sm onClick={() => navigate('admin/settings')}>{t('maint.disable') || 'Desligar'}</Btn>
      </div>
    </div>
  )
}
