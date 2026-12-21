// Carsai LMS — área do estudante: painel, prazos, pagamentos, checkout,
// certificados, notas, mensagens, suporte, notificações, referências,
// trabalhos, calendário, aulas ao vivo e certificados impressos.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api, type Filter } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDate, fmtDateTime, fmtMoney } from '@/ui/data'
import {
  Btn, Chip, Fio, Empty, Loading, Panel, Meter, Seal, Tabs, Stat, Field, Input, Textarea,
  Select, SearchBox, cx, useConfirm, Pager,
} from '@/ui/pieces'
import { CourseCard, CourseCover, type CourseLite } from '@/ui/course-bits'
import { VOICE } from '@/ui/brand'
import { ArrowRight, BookOpen, Award, Wallet, TrendingUp, CalendarDays, Radio, Gift, Users, Send, Download, Check, Clock } from 'lucide-react'

/* ═══════════════ Painel ═══════════════ */
interface DashCourse {
  id: string
  course_id?: string
  status?: string
  progress?: number
  is_completed?: boolean
  enrolled_at?: string
  course_title?: string
  slug?: string
  thumbnail_base64?: string | null
  level?: string
  total_lessons?: number
  completed_lessons?: number
}
interface DeadlineRow { kind: string; title: string; course_title: string; course_id: string; lesson_id: string; at: string }

export function StudentDashboard() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [data, setData] = useState<{ enrolled: number; completed: number; certificates: number; pending_payments: number; avg_progress: number; courses: DashCourse[] } | null>(null)
  const [points, setPoints] = useState<number | null>(null)
  const [deadlines, setDeadlines] = useState<DeadlineRow[]>([])
  const [week, setWeek] = useState<{ target: number; done: number } | null>(null)
  const [heat, setHeat] = useState<{ days: { date: string; count: number }[]; active_days: number } | null>(null)
  const [rec, setRec] = useState<{ id: string; title: string; slug?: string; is_free?: boolean; price?: number; discount_price?: number | null; currency?: string; path_title?: string | null } | null | undefined>(undefined)
  const [goalInput, setGoalInput] = useState('')
  const [editingGoal, setEditingGoal] = useState(false)
  const confirm = useConfirm()

  const load = () => {
    api.view<NonNullable<typeof data>>('student_dashboard').then((r) => setData(r.data)).catch(() => setData(null))
    api.view<{ points: number }>('my_gamification').then((r) => setPoints(r.data?.points ?? 0)).catch(() => setPoints(null))
    api.view<DeadlineRow[]>('student_deadlines').then((r) => setDeadlines(r.data || [])).catch(() => setDeadlines([]))
    api.view<{ target: number; done: number }>('study_week').then((r) => setWeek({ target: Number(r.data?.target || 0), done: Number(r.data?.done || 0) })).catch(() => setWeek(null))
    api.view<NonNullable<typeof heat>>('study_heatmap').then((r) => setHeat(r.data || null)).catch(() => setHeat(null))
    api.view<NonNullable<typeof rec>>('next_course_rec').then((r) => setRec(r.data || null)).catch(() => setRec(null))
  }
  useEffect(() => { if (profile) { load() } }, [profile]) // eslint-disable-line react-hooks/exhaustive-deps

  const saveGoal = async () => {
    const v = Number(goalInput)
    if (!v || v < 1 || !profile) return
    try {
      await api.data({ op: 'upsert', table: 'study_goals', payload: { user_id: profile.id, weekly_target: v }, conflict: 'user_id' })
      toast.success(t('st.goalSaved') || 'Meta guardada')
      setEditingGoal(false)
      api.view<{ target: number; done: number }>('study_week').then((r) => setWeek({ target: Number(r.data?.target || 0), done: Number(r.data?.done || 0) })).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!data) return <Loading />

  return (
    <>
      <div className="page-head">
        <div>
          <span className="t-meta">{t('n.dashboard')}</span>
          <h1 className="t-h1">{VOICE.next}</h1>
        </div>
        <div className="page-actions">
          <Btn v="coral" onClick={() => navigate('courses')} icon={<ArrowRight size={14} />}>{t('st.newCourse') || 'Novo curso'}</Btn>
        </div>
      </div>

      <div className="stat-row mb-6">
        <Stat n={data.enrolled} label={t('st.enrolled') || 'Cursos'} />
        <Stat n={`${data.avg_progress}%`} label={t('st.avgProgress') || 'Progresso médio'} tone="olive" />
        <Stat n={data.completed} label={t('st.completedCount') || 'Concluídos'} tone="lav" />
        <Stat n={data.certificates} label={t('n.certificates') || 'Certificados'} tone="amber" hint={points != null ? `${points} pts` : undefined} />
      </div>

      <div className="grid mt-6 m-stack" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', alignItems: 'start' }}>
        {/* em curso */}
        <div>
          <Fio title={t('st.inProgress') || 'A decorrer'} />
          {data.courses.filter((c) => !c.is_completed).length === 0
            ? <Empty title={t('st.noneInProgress') || 'Nenhum curso em curso'} body={t('st.pickOne') || 'Escolhe um curso e entra na primeira aula hoje.'} action={<Btn v="coral" onClick={() => navigate('courses')}>{t('n.explore')}</Btn>} />
            : (
              <div className="stack" style={{ gap: 12 }}>
                {data.courses.filter((c) => !c.is_completed).map((c) => (
                  <a key={c.id} href={urlFor('student/learn', { course: c.course_id || c.id })}
                    onClick={(e) => { e.preventDefault(); navigate('student/learn', { course: c.course_id || c.id }) }}
                    className="card card-hov" style={{ display: 'flex', gap: 16, padding: 14, alignItems: 'center' }}>
                    <div style={{ width: 108, flex: 'none', borderRadius: 3, overflow: 'hidden', border: '1px solid var(--line)' }}>
                      <CourseCover course={{ id: c.id, title: c.course_title || '?', price: 0, currency: 'MZN' }} />
                    </div>
                    <div className="grow">
                      <div style={{ fontWeight: 700, fontFamily: 'var(--serif)' }}>{c.course_title}</div>
                      <div className="t-tiny mt-1">{c.completed_lessons ?? 0}/{c.total_lessons ?? '—'} {t('c.lessons') || 'aulas'}</div>
                      <div style={{ marginTop: 8 }}><Meter pct={c.progress || 0} num={false} /></div>
                    </div>
                    <span className="seal small">{c.progress || 0}%</span>
                  </a>
                ))}
              </div>
            )}
          {data.courses.filter((c) => c.is_completed).length > 0 && (
            <div className="mt-6">
              <Fio title={t('st.completed') || 'Concluídos'} />
              <div className="stack" style={{ gap: 10 }}>
                {data.courses.filter((c) => c.is_completed).map((c) => (
                  <div key={c.id} className="list-row">
                    <Check size={16} className="olive-c" />
                    <div className="grow"><div className="list-title" style={{ fontSize: '0.95rem' }}>{c.course_title}</div></div>
                    <Btn v="out" sm onClick={() => navigate('student/learn', { course: c.course_id || c.id })}>{t('st.revise') || 'Rever'}</Btn>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* margem: prazos, meta, calor, recomendação */}
        <div className="stack" style={{ gap: 20 }}>
          <Panel title={t('st.weekGoal') || 'Meta semanal'} tight>
            <div className="row" style={{ gap: 14, padding: 4 }}>
              <Seal pct={week ? Math.round(week.done / Math.max(1, week.target) * 100) : 0} small />
              <div className="grow">
                <div className="t-small">{week ? `${week.done}/${week.target} ${t('st.lessons') || 'aulas'}` : '—'}</div>
                {editingGoal ? (
                  <div className="row mt-1" style={{ gap: 6 }}>
                    <Input value={goalInput} onChange={(e) => setGoalInput(e.target.value)} type="number" min={1} style={{ width: 80 }} />
                    <Btn v="ink" sm onClick={() => void saveGoal()}>{t('c.save')}</Btn>
                  </div>
                ) : (
                  <button className="btn-link" style={{ fontSize: '0.8rem' }} onClick={() => { setGoalInput(String(week?.target || 5)); setEditingGoal(true) }}>
                    {t('st.editGoal') || 'Ajustar meta'}
                  </button>
                )}
              </div>
            </div>
          </Panel>

          {deadlines.length > 0 && (
            <Panel title={t('st.deadlines') || 'Prazos próximos'} tight>
              {deadlines.slice(0, 5).map((d, i) => (
                <button key={i} className="list-row" style={{ width: '100%', textAlign: 'left', padding: '10px 0' }}
                  onClick={() => navigate('student/learn', { course: d.course_id, l: d.lesson_id })}>
                  <Chip tone={d.kind === 'live' ? 'coral' : 'amber'}>{d.kind === 'live' ? (t('c.live') || 'Ao vivo') : (t('st.assignment') || 'Trabalho')}</Chip>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.title}</div>
                    <div className="t-tiny">{fmtDateTime(d.at)}</div>
                  </div>
                </button>
              ))}
            </Panel>
          )}

          {heat && heat.days?.length > 0 && (
            <Panel title={t('st.heatmap') || 'Constância'} sub={heat.active_days ? `${heat.active_days} ${t('st.activeDays') || 'dias activos'}` : undefined} tight>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, padding: 4 }}>
                {heat.days.slice(-35).map((d) => (
                  <div key={d.date} title={d.date}
                    style={{ aspectRatio: '1', borderRadius: 2, background: d.count === 0 ? 'var(--paper-deep)' : d.count < 3 ? 'var(--olive-tint)' : d.count < 6 ? 'var(--olive)' : 'var(--olive-deep)' }} />
                ))}
              </div>
            </Panel>
          )}

          {rec && (
            <Panel title={t('st.nextRec') || 'Próximo passo'} tight>
              <div style={{ padding: 4 }}>
                {rec.path_title && <div className="t-tiny mb-1">{rec.path_title}</div>}
                <div className="list-title" style={{ fontSize: '0.95rem' }}>{rec.title}</div>
                <div className="mt-2"><Btn v="out" sm block onClick={() => navigate(`course/${rec.slug || rec.id}`)}>{t('c.view') || 'Ver curso'}</Btn></div>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  )
}

/* ═══════════════ Pagamentos ═══════════════ */
export function PaymentsPage({ courseId }: { courseId?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [invoices, setInvoices] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([
      api.data({ op: 'select', table: 'payments', order: { col: 'created_at', ascending: false }, limit: 50 }),
      api.data({ op: 'select', table: 'invoices', order: { col: 'created_at', ascending: false }, limit: 30 }),
    ]).then(([p, i]) => {
      setRows((p.data as Array<Record<string, unknown>>) || [])
      setInvoices((i.data as Array<Record<string, unknown>>) || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.payments')}</span><h1 className="t-h1">{t('pa.title') || 'Pagamentos'}</h1></div>
      </div>
      <div className="stack-lg">
        <Panel title={t('pa.history') || 'Histórico'}>
          {rows.length === 0 ? <Empty title={t('pa.none') || 'Sem pagamentos registados'} /> : (
            <div className="tbl-wrap"><table className="tbl">
              <thead><tr><th>{t('pa.date') || 'Data'}</th><th>{t('pa.course') || 'Descrição'}</th><th>{t('pa.method') || 'Método'}</th><th>{t('pa.amount') || 'Valor'}</th><th>{t('pa.status') || 'Estado'}</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={String(r.id)}>
                    <td>{fmtDate(String(r.created_at || ''))}</td>
                    <td className="strong">{String(r.course_title || r.description || r.reference || '—')}</td>
                    <td>{String(r.method || '—')}</td>
                    <td className="num">{fmtMoney(Number(r.amount || 0), String(r.currency || 'MZN'))}</td>
                    <td><Chip tone={r.status === 'approved' || r.status === 'paid' ? 'olive' : r.status === 'pending' ? 'amber' : 'coral'}>{String(r.status || '—')}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </Panel>
        {invoices.length > 0 && (
          <Panel title={t('inv.title') || 'Facturas'}>
            {invoices.map((v) => (
              <button key={String(v.id)} className="list-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('invoice', { id: String(v.id) })}>
                <span className="list-title grow">{String(v.number || v.id).slice(0, 18)}</span>
                <span className="t-small">{fmtDate(String(v.created_at || ''))}</span>
                <span className="t-small">{fmtMoney(Number(v.amount || 0), String(v.currency || 'MZN'))}</span>
                <Download size={14} className="ink-mute" />
              </button>
            ))}
          </Panel>
        )}
      </div>
    </>
  )
}

/* ═══════════════ Checkout ═══════════════ */
export function CheckoutPage({ courseId }: { courseId?: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [course, setCourse] = useState<CourseLite | null>(null)
  const [provider, setProvider] = useState('mpesa')
  const [coupon, setCoupon] = useState('')
  const [couponInfo, setCouponInfo] = useState<{ valid: boolean; final_amount?: number; discount_percent?: number; reason?: string } | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!courseId) return
    api.view<CourseLite & { description?: string }>('course_detail', { id: courseId }).then((r) => setCourse(r.data as CourseLite)).catch(() => {})
  }, [courseId])
  const amount = course ? (Number(course.discount_price) > 0 ? Number(course.discount_price) : Number(course.price || 0)) : 0
  const finalAmount = couponInfo?.valid && couponInfo.final_amount != null ? couponInfo.final_amount : amount
  const checkCoupon = async () => {
    if (!coupon.trim() || !courseId) return
    try {
      const r = await api.couponCheck(coupon.trim().toUpperCase(), courseId)
      setCouponInfo(r)
      if (r.valid) toast.success(`${t('cp.ok') || 'Cupom aplicado'} −${r.discount_percent}%`)
      else toast.error(r.reason || t('cp.bad') || 'Cupom inválido')
    } catch { setCouponInfo(null); toast.error(t('cp.bad') || 'Cupom inválido') }
  }
  const pay = async () => {
    if (!courseId || !profile) { navigate('auth', { tab: 'login', redirect: `student/checkout?course=${courseId}` }); return }
    setBusy(true)
    try {
      const r = await api.paymentsCheckout({ provider, kind: 'course', course_id: courseId, amount: finalAmount, ...(couponInfo?.valid && coupon ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
      if (r.redirect_url) { window.location.assign(r.redirect_url); return }
      if (r.instruction) toast.info(r.instruction)
      toast.success(t('pa.created') || 'Pedido registado — aguarda confirmação')
      navigate('student/payments')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (!course) return <Loading />
  return (
    <div className="split" style={{ alignItems: 'flex-start' }}>
      <div>
        <Fio title={t('ck.title') || 'Checkout'} />
        <div className="card card-pad">
          <h2 className="t-h3">{course.title}</h2>
          <div className="stack mt-3" style={{ gap: 8 }}>
            <div className="row-between"><span className="t-meta">{t('pa.amount') || 'Valor'}</span><span className="price">{fmtMoney(amount, course.currency)}</span></div>
            {couponInfo?.valid && couponInfo.discount_percent ? (
              <div className="row-between"><span className="t-meta">{t('cp.discount') || 'Desconto'}</span><span className="olive-c">−{couponInfo.discount_percent}%</span></div>
            ) : null}
            <div className="row-between" style={{ borderTop: '1px solid var(--line)', paddingTop: 8 }}><span className="t-meta">{t('ck.total') || 'Total'}</span><b className="price">{fmtMoney(finalAmount, course.currency)}</b></div>
          </div>
        </div>
        <div className="row mt-3" style={{ gap: 8 }}>
          <Btn v="ghost" sm onClick={() => navigate(`course/${course.slug || courseId}`)}>← {t('ck.back') || 'Voltar ao curso'}</Btn>
        </div>
      </div>
      <Panel title={t('ck.payment') || 'Pagamento'}>
        <Field label={t('pa.method') || 'Método'} className="mb-2">
          <Select value={provider} onChange={(e) => setProvider(e.target.value)}>
            <option value="mpesa">M-Pesa</option>
            <option value="emola">e-Mola</option>
            <option value="mkesh">mKesh</option>
            <option value="stripe">Cartão (Stripe)</option>
            <option value="paypal">PayPal</option>
          </Select>
        </Field>
        <Field label={t('cp.code') || 'Código de cupom (opcional)'} className="mb-2">
          <div className="row" style={{ gap: 8 }}>
            <Input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="CRS-…" />
            <Btn v="out" sm onClick={() => void checkCoupon()}>{t('cp.apply') || 'Aplicar'}</Btn>
          </div>
        </Field>
        <Btn v="coral" block lg loading={busy} onClick={() => void pay()}>{t('ck.pay') || 'Pagar e matricular'}</Btn>
        <p className="t-tiny mt-2">{t('ck.note') || 'Se o método não abrir automaticamente, a confirmação chega por SMS/e-mail.'}</p>
      </Panel>
    </div>
  )
}

/* ═══════════════ Certificados ═══════════════ */
export function CertificatesPage() {
  const { t } = useI18n()
  const [certs, setCerts] = useState<Array<{ id: string; serial: string; course_id: string; course_title?: string; issued_at?: string; final_grade?: number | null }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof certs>('my_certificates').then((r) => setCerts((r.data as typeof certs) || [])).catch(() => setCerts([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.certificates')}</span><h1 className="t-h1">{t('cert.title') || 'Certificados'}</h1></div>
      </div>
      {certs.length === 0
        ? <Empty title={t('cert.none') || 'Ainda sem certificados'} body={t('cert.noneHint') || 'Conclui um curso a 100% para emitir o certificado com código verificável.'} action={<Btn v="coral" onClick={() => { window.location.assign(urlFor('courses')) }}>Explorar</Btn>} />
        : (
          <div className="grid grid-3">
            {certs.map((c) => (
              <div key={c.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Award size={22} className="coral" />
                <div className="list-title" style={{ fontSize: '1rem' }}>{c.course_title || '—'}</div>
                <div className="t-tiny">{c.serial}</div>
                <div className="t-tiny">{fmtDate(c.issued_at)}</div>
                {typeof c.final_grade === 'number' && <Chip tone="olive">{t('cert.grade') || 'Nota'} {c.final_grade}%</Chip>}
                <Btn v="out" sm block onClick={() => { window.location.assign(urlFor(`certificate/course/${c.serial}`)) }} icon={<Download size={13} />}>{t('cert.open') || 'Abrir / imprimir'}</Btn>
              </div>
            ))}
          </div>
        )}
    </>
  )
}

/* Certificado de curso para impressão (página dedicada) */
export function CourseCertificatePrintPage({ serial }: { serial: string }) {
  const { t } = useI18n()
  const [cert, setCert] = useState<{ serial: string; student_name?: string; course_title?: string; issued_at?: string; final_grade?: number | null; instructor_name?: string } | null>(null)
  useEffect(() => {
    api.view<typeof cert>('verify_certificate', { serial }).then((r) => setCert(r.data as typeof cert)).catch(() => setCert(null))
  }, [serial])
  if (!cert) return <Loading />
  return (
    <div className="wrap band" style={{ display: 'block' }}>
      <div className="no-print mb-3"><Btn v="out" sm onClick={() => window.print()} icon={<Download size={13} />}>{t('c.print') || 'Imprimir / PDF'}</Btn></div>
      <div className="panel" style={{ padding: 'clamp(32px, 6vw, 64px)', textAlign: 'center', borderTop: '4px solid var(--coral)' }}>
        <div className="t-meta">{t('cert.title') || 'Certificado'} · Carsai LMS</div>
        <h1 className="t-h1 mt-4">{cert.student_name}</h1>
        <p className="t-lead mt-3">{t('cert.completed') || 'concluiu com sucesso o curso'}</p>
        <h2 className="t-h2 mt-3">{cert.course_title}</h2>
        {typeof cert.final_grade === 'number' && <p className="t-body mt-2">{t('cert.grade') || 'Nota final'}: {cert.final_grade}%</p>}
        <div className="row mt-8" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div className="t-small">{t('cert.issued') || 'Emitido'}: {fmtDate(cert.issued_at)}</div>
          <div className="t-small">{t('verify.serial') || 'Código'}: <b>{cert.serial}</b></div>
        </div>
        <p className="t-tiny mt-4">{t('cert.verifyAt') || 'Verifique em'} carsailms.vercel.app/verify/{cert.serial}</p>
      </div>
    </div>
  )
}

/* ═══════════════ Notas (boletim) ═══════════════ */
export function MyGradesPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('my_grades').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.grades')}</span><h1 className="t-h1">{t('gr.title') || 'As minhas notas'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('gr.empty') || 'Sem notas por agora'} body={t('gr.hint') || 'As notas dos testes aparecem aqui depois de os resolveres.'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('gr.course') || 'Curso'}</th><th>{t('gr.quiz') || 'Teste'}</th><th>{t('gr.when') || 'Data'}</th><th style={{ textAlign: 'right' }}>{t('gr.score') || 'Nota'}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="strong">{String(r.course_title || '—')}</td>
                <td>{String(r.quiz_title || '—')}</td>
                <td>{fmtDate(String(r.attempted_at || r.created_at || ''))}</td>
                <td className="num" style={{ textAlign: 'right' }}>{Number(r.score || 0)}%</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

/* ═══════════════ Trabalhos ═══════════════ */
export function StudentAssignments() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<Array<{ id: string; title: string; course_title?: string; course_id?: string; lesson_id?: string; due_at?: string; status?: string; submitted_at?: string }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('my_assignments').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.assignments')}</span><h1 className="t-h1">{t('asg.title') || 'Trabalhos'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('asg.none') || 'Sem trabalhos pendentes'} /> : (
        <div className="stack" style={{ gap: 10 }}>
          {rows.map((a) => (
            <div key={a.id} className="card card-pad row-between" style={{ gap: 14 }}>
              <div className="grow">
                <div style={{ fontWeight: 700 }}>{a.title}</div>
                <div className="t-tiny mt-1">{a.course_title} {a.due_at ? `· ${t('asg.due') || 'entrega até'} ${fmtDateTime(a.due_at)}` : ''}</div>
              </div>
              {a.submitted_at ? <Chip tone="olive">{t('asg.submitted') || 'Entregue'}</Chip>
                : <Btn v="coral" sm onClick={() => navigate('student/learn', { course: a.course_id || '', l: a.lesson_id || '' })}>{t('asg.do') || 'Abrir'}</Btn>}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ═══════════════ Calendário ═══════════════ */
export function StudentCalendarPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [items, setItems] = useState<Array<{ id: string; kind: string; title: string; at: string; course_id?: string; course_title?: string }>>([])
  const [loading, setLoading] = useState(true)
  const from = new Date().toISOString().slice(0, 10)
  const to = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10)
  useEffect(() => {
    api.view<typeof items>('student_calendar', { from, to }).then((r) => setItems((r.data as typeof items) || [])).catch(() => setItems([])).finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.calendar')}</span><h1 className="t-h1">{t('cal.title') || 'Calendário'}</h1></div></div>
      {items.length === 0 ? <Empty title={t('cal.empty') || 'Nada agendado nos próximos 60 dias'} icon={<CalendarDays size={28} />} /> : (
        <div className="stack" style={{ gap: 8 }}>
          {[...items].sort((a, b) => a.at.localeCompare(b.at)).map((it, i) => (
            <button key={i} className="list-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('student/learn', { course: it.course_id || '' })}>
              <Chip tone={it.kind === 'live' ? 'coral' : 'lav'}>{it.kind === 'live' ? (t('c.live') || 'Ao vivo') : (t('st.assignment') || 'Trabalho')}</Chip>
              <div className="grow"><b style={{ fontSize: '0.92rem' }}>{it.title}</b><div className="t-tiny">{it.course_title}</div></div>
              <span className="t-small nowrap">{fmtDateTime(it.at)}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/* ═══════════════ Ao vivo ═══════════════ */
export function StudentLive() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<Array<{ id: string; lesson_id?: string; course_id?: string; title: string; course_title?: string; scheduled_at?: string; embed_url?: string; status?: string }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('student_live').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.live')}</span><h1 className="t-h1">{t('live.title') || 'Aulas ao vivo'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('live.none') || 'Sem sessões agendadas'} icon={<Radio size={28} />} /> : (
        <div className="grid grid-2">
          {rows.map((l, i) => (
            <div key={i} className="card card-pad">
              <div className="row-between mb-2">
                <Chip tone={l.status === 'live' ? 'coral' : 'lav'}>{l.status === 'live' ? (t('live.now') || 'AGORA') : (t('live.scheduled') || 'Agendada')}</Chip>
                <span className="t-tiny">{l.scheduled_at ? fmtDateTime(l.scheduled_at) : ''}</span>
              </div>
              <div style={{ fontWeight: 700, fontFamily: 'var(--serif)' }}>{l.title}</div>
              <div className="t-tiny mt-1">{l.course_title}</div>
              <div className="mt-3"><Btn v={l.status === 'live' ? 'coral' : 'out'} sm onClick={() => navigate('student/learn', { course: l.course_id || '', l: l.lesson_id || '' })}>{l.status === 'live' ? (t('live.join') || 'Entrar') : (t('live.detail') || 'Detalhes')}</Btn></div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ═══════════════ Mensagens ═══════════════ */
export function StudentMessages() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [convs, setConvs] = useState<Array<Record<string, unknown>>>([])
  const [active, setActive] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Array<{ id: string; body: string; sender_id: string; created_at: string }>>([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof convs>('conversations_full').then((r) => setConvs((r.data as typeof convs) || [])).catch(() => setConvs([])).finally(() => setLoading(false))
  }, [])
  useEffect(() => {
    if (!active || !profile) { setMsgs([]); return }
    api.data<typeof msgs>({ op: 'select', table: 'messages', filters: [{ op: 'eq', col: 'conversation_id', val: active }], order: { col: 'created_at', ascending: true }, limit: 200 })
      .then((r) => setMsgs(((r.data as unknown as typeof msgs) || []))).catch(() => setMsgs([]))
  }, [active, profile])
  const send = async () => {
    const body = draft.trim()
    if (!body || !active) return
    setDraft('')
    try {
      await api.data({ op: 'insert', table: 'messages', payload: { conversation_id: active, sender_id: profile!.id, body } })
      const r = await api.data<typeof msgs>({ op: 'select', table: 'messages', filters: [{ op: 'eq', col: 'conversation_id', val: active }], order: { col: 'created_at', ascending: true }, limit: 200 })
      setMsgs(((r.data as unknown as typeof msgs) || []))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  const other = (c: Record<string, unknown>) => String(c.other_name || c.participant_name || '—')
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px minmax(0,1fr)', gap: 0, minHeight: '60vh', border: '1px solid var(--line)', borderRadius: 'var(--r2)', overflow: 'hidden', background: 'var(--paper-raised)' }} className="msg-split">
      <div style={{ borderRight: '1px solid var(--line)', overflowY: 'auto', maxHeight: '68vh' }}>
        {convs.length === 0 && <div className="t-small" style={{ padding: 16 }}>—</div>}
        {convs.map((c) => (
          <button key={String(c.id)} className={cx('area-item', active === c.id && 'on')} style={{ width: '100%' }} onClick={() => setActive(String(c.id))}>
            <span className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>{other(c).slice(0, 1).toUpperCase()}</span>
            <span className="grow nowrap" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{other(c)}</span>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {!active ? <div className="empty"><p className="t-small">{t('msg.pick') || 'Escolhe uma conversa'}</p></div> : (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '52vh' }}>
              {msgs.map((m) => (
                <div key={m.id} style={{
                  alignSelf: m.sender_id === profile?.id ? 'flex-end' : 'flex-start',
                  maxWidth: '80%', padding: '8px 12px', borderRadius: 4, fontSize: '0.88rem',
                  background: m.sender_id === profile?.id ? 'var(--ink)' : 'var(--paper-sunken)',
                  color: m.sender_id === profile?.id ? 'var(--on-ink)' : 'var(--ink-soft)',
                }}>
                  {m.body}
                  <div className="t-tiny" style={{ color: m.sender_id === profile?.id ? 'var(--on-ink-mute)' : 'var(--ink-faint)', marginTop: 2 }}>{fmtDateTime(m.created_at)}</div>
                </div>
              ))}
            </div>
            <div className="row" style={{ padding: 12, borderTop: '1px solid var(--line)', gap: 8 }}>
              <input className="input grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('msg.ph') || 'Escreve uma mensagem…'} onKeyDown={(e) => { if (e.key === 'Enter') void send() }} />
              <Btn v="coral" sm onClick={() => void send()} icon={<Send size={13} />} aria-label="enviar">{''}</Btn>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ═══════════════ Suporte ═══════════════ */
export function SupportPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<{ id: string; subject: string; status?: string; created_at?: string }>>([])
  const [detail, setDetail] = useState<string | null>(null)
  const [replies, setReplies] = useState<Array<{ id: string; body: string; staff?: boolean; created_at?: string }>>([])
  const [form, setForm] = useState({ subject: '', message: '' })
  const [busy, setBusy] = useState(false)
  const load = () => {
    api.view<typeof rows>('tickets_full').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    if (!detail) { setReplies([]); return }
    api.view<{ replies: typeof replies }>('ticket_detail', { ticket_id: detail }).then((r) => setReplies(((r.data as { replies?: typeof replies })?.replies) || [])).catch(() => setReplies([]))
  }, [detail])
  const open = async () => {
    if (!form.subject.trim() || !form.message.trim()) { toast.error(t('tk.required') || 'Preenche tudo'); return }
    setBusy(true)
    try {
      const r = await api.data<{ id: string }[]>({ op: 'insert', table: 'tickets', payload: { user_id: profile?.id || null, subject: form.subject, category: 'Suporte', priority: 'medium', status: 'open' } })
      const tid = r.data?.[0]?.id
      if (tid) await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: tid, body: form.message } })
      toast.success(t('tk.created') || 'Pedido aberto')
      setForm({ subject: '', message: '' })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.support')}</span><h1 className="t-h1">{t('tk.title') || 'Suporte'}</h1></div></div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', alignItems: 'start' }}>
        <Panel title={t('tk.new') || 'Novo pedido'}>
          <Field label={t('ct.subject')} className="mb-2"><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
          <Field label={t('ct.message')}><Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <div className="mt-3"><Btn v="coral" loading={busy} onClick={() => void open()}>{t('tk.open') || 'Abrir pedido'}</Btn></div>
          <div className="mt-6">
            <h3 className="t-h4 mb-2">{t('tk.mine') || 'Os meus pedidos'}</h3>
            <div className="stack" style={{ gap: 8 }}>
              {rows.map((r) => (
                <button key={r.id} className="list-row" style={{ width: '100%', textAlign: 'left' }} onClick={() => setDetail(r.id)}>
                  <div className="grow"><b style={{ fontSize: '0.88rem' }}>{r.subject}</b><div className="t-tiny">{fmtDate(r.created_at)}</div></div>
                  <Chip tone={r.status === 'closed' ? 'olive' : 'amber'}>{r.status || 'open'}</Chip>
                </button>
              ))}
              {rows.length === 0 && <p className="t-small">—</p>}
            </div>
          </div>
        </Panel>
        <Panel title={detail ? (t('tk.thread') || 'Conversa') : (t('tk.hint') || 'Respostas da equipa')}>
          {detail ? (
            <div className="stack" style={{ gap: 10 }}>
              {replies.map((r) => (
                <div key={r.id} className="card card-pad" style={{ padding: 12, borderLeft: r.staff ? '3px solid var(--coral)' : undefined }}>
                  <div className="row-between"><b className="t-tiny">{r.staff ? (t('tk.team') || 'Equipa Carsai') : '—'}</b><span className="t-tiny">{fmtDateTime(r.created_at)}</span></div>
                  <p className="t-body mt-1" style={{ fontSize: '0.9rem' }}>{r.body}</p>
                </div>
              ))}
              {replies.length === 0 && <p className="t-small">—</p>}
              <Btn v="ghost" sm onClick={() => setDetail(null)}>← {t('c.back') || 'Voltar'}</Btn>
            </div>
          ) : <p className="t-body">{t('tk.empty') || 'Abre um pedido e a equipa responde por aqui — normalmente no mesmo dia útil.'}</p>}
        </Panel>
      </div>
    </>
  )
}

/* ═══════════════ Notificações ═══════════════ */
function NotificationList({ testid }: { testid?: string }) {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; kind?: string; title: string; body?: string; read?: boolean; link?: string; created_at?: string }>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.notifications<{ items?: typeof rows }>('list').then((r) => { setRows(((r as { items?: typeof rows })?.items) || []) }).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const markAll = async () => {
    try { await api.notifications('read_all') ; load() } catch { /* ignore */ }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="row-between mb-3">
        <span className="t-small">{rows.filter((r) => !r.read).length} {t('nf.unread') || 'não lidas'}</span>
        <Btn v="ghost" sm onClick={() => void markAll()}>{t('nf.readAll') || 'Marcar todas como lidas'}</Btn>
      </div>
      {rows.length === 0 ? <Empty title={t('nf.none') || 'Sem notificações'} /> : (
        <div className="stack" style={{ gap: 8 }}>
          {rows.map((r) => (
            <div key={r.id} className="card card-pad" style={{ padding: 14, borderLeft: r.read ? undefined : '3px solid var(--coral)' }}>
              <div className="row-between">
                <b style={{ fontSize: '0.9rem' }}>{r.title}</b>
                <span className="t-tiny">{fmtDateTime(r.created_at)}</span>
              </div>
              {r.body && <p className="t-small mt-1">{r.body}</p>}
            </div>
          ))}
        </div>
      )}
      <div data-testid={testid} />
    </>
  )
}
export function StudentNotifications() {
  const { t } = useI18n()
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.notifications') || 'Notificações'}</span><h1 className="t-h1">{t('nf.title') || 'Notificações'}</h1></div></div>
      <NotificationList />
    </>
  )
}
export function NotificationsPage() {
  const { t } = useI18n()
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.notifications') || 'Notificações'}</span><h1 className="t-h1">{t('nf.title') || 'Notificações'}</h1></div></div>
      <NotificationList />
    </>
  )
}

/* ═══════════════ Referências ═══════════════ */
export function ReferralsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [stats, setStats] = useState<{ invited?: number; converted?: number; points_earned?: number; code?: string } | null>(null)
  useEffect(() => {
    api.view<typeof stats>('referral_overview').then((r) => setStats(r.data)).catch(() => {})
  }, [])
  const link = typeof window !== 'undefined' ? `${window.location.origin}/auth?tab=register&ref=${stats?.code || ''}` : ''
  const copy = () => {
    void navigator.clipboard?.writeText(link).then(() => toast.success(t('rf.copied') || 'Link copiado')).catch(() => {})
  }
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.referrals')}</span><h1 className="t-h1">{t('rf.title') || 'Convida e ganha'}</h1></div></div>
      <div className="stat-row mb-6">
        <Stat n={stats?.invited ?? '—'} label={t('rf.invited') || 'Convites'} />
        <Stat n={stats?.converted ?? '—'} label={t('rf.converted') || 'Inscreveram-se'} tone="olive" />
        <Stat n={stats?.points_earned ?? '—'} label={t('rf.points') || 'Pontos ganhos'} tone="lav" />
      </div>
      <Panel title={t('rf.link') || 'O teu link de convite'}>
        <div className="row" style={{ gap: 8 }}>
          <input className="input grow" readOnly value={link} onFocus={(e) => e.target.select()} />
          <Btn v="ink" onClick={copy}>{t('c.copy') || 'Copiar'}</Btn>
        </div>
        <p className="t-tiny mt-2">{t('rf.hint') || 'Quem se inscrever com o teu código ganha pontos e tu também.'}</p>
      </Panel>
    </>
  )
}

/* mapa de ecrãs (exportado para o router) */
export type StudentScreensMap = {
  StudentDashboard: typeof StudentDashboard
  StudentAssignments: typeof StudentAssignments
  MyGradesPage: typeof MyGradesPage
  StudentCalendarPage: typeof StudentCalendarPage
  StudentLive: typeof StudentLive
  PaymentsPage: typeof PaymentsPage
  CheckoutPage: typeof CheckoutPage
  CertificatesPage: typeof CertificatesPage
  StudentMessages: typeof StudentMessages
  SupportPage: typeof SupportPage
  StudentNotifications: typeof StudentNotifications
  NotificationsPage: typeof NotificationsPage
  ReferralsPage: typeof ReferralsPage
  CourseCertificatePrintPage: typeof CourseCertificatePrintPage
}

void CourseCard
void Clock
void Wallet
void BookOpen
void Award
void TrendingUp
void Users
void Gift
void Tabs
void SearchBox
void Select
void Fio
void Pager
