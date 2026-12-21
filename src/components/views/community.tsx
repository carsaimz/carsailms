// Carsai LMS — Páginas comunitárias: Depoimentos, Parcerias/Apoio, Doações
// Todos os dados vêm exclusivamente do banco (sem conteúdo simulado).
// v3 redesign: Sistema «SELO & ARCO» — testemunhos em arch-card com aspas em
// selo, banda de impacto em tinta, formulários em papel. Lógica intocada.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Star, Quote, Handshake, Landmark, Heart, Send, ExternalLink, Users, Trophy, Sparkles, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fileToBase64 } from '@/lib/client'
import { apiUrl } from '@/lib/app-shell' // v2.167 (EK): /api/fx também dentro da app
import { B64Image, SectionTitle } from '@/components/lms/shared'
import { cn } from '@/lib/utils'
// v3.1: entradas 3D (Reveal3D) — blocos de página chegam com o scroll, uma
// entrada por contentor (choreograph)
import { Reveal3D } from '@/components/motion'
import { Coffee, HeartHandshake, Loader2, Zap } from 'lucide-react'
import type { Course } from '@/lib/types'

// ─── Tipos ───────────────────────────────────────────────────────
export interface Testimonial {
  id: string; user_id?: string | null; name: string; role?: string | null
  avatar_base64?: string | null; rating: number; content: string
  course_id?: string | null; status: string; created_at?: string
}
export interface Partner {
  id: string; name: string; kind: 'partner' | 'supporter' | 'funder'
  logo_base64?: string | null; website?: string | null; description?: string | null
  sort_order?: number; status: string; created_at?: string
}
export interface Donation {
  id: string; donor_name: string; email?: string | null; amount: number; currency: string
  method?: string | null; message?: string | null; anonymous: boolean; status: string; created_at?: string
}

// v2.167 (EK): moedas que o formulário de doação aceita (valor gravado na moeda
// escolhida; o total e a página pública convertem para MZN via /api/fx)
const DONATION_CURRENCIES = ['MZN', 'USD', 'EUR', 'ZAR', 'GBP', 'BRL']

export const PARTNER_KINDS = ['partner', 'supporter', 'funder'] as const

// ─── Estado vazio da casa: selo em contorno sobre papel ──────
function SealEmpty({ icon: Icon = Quote, title, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; action?: React.ReactNode }) {
  return (
    <div className="arch-card carsai-texture-bg flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="seal-outline h-16 w-16"><Icon className="h-7 w-7" /></span>
      <p className="max-w-sm text-sm text-muted-foreground">{title}</p>
      {action}
    </div>
  )
}

function Stars({ rating, className = 'w-4 h-4' }: { rating: number; className?: string }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn(className, i <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30')} />
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Depoimentos
// ─────────────────────────────────────────────────────────────
export function TestimonialsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [items, setItems] = useState<Testimonial[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: '', role: '', rating: 5, content: '', course_id: '' })

  useEffect(() => {
    api.data<Testimonial[]>({ op: 'select', table: 'testimonials', order: { col: 'created_at', ascending: false }, limit: 60 })
      .then((r) => setItems(r.data || []))
      .catch(() => setItems([]))
    api.data<Course[]>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'status', val: 'published' }] })
      .then((r) => setCourses(r.data || []))
      .catch(() => setCourses([]))
  }, [])

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, name: f.name || profile.full_name }))
  }, [profile])

  const submit = async () => {
    if (!form.name.trim() || form.content.trim().length < 10) return toast.error(t('tm.error'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'testimonials',
        payload: {
          name: form.name.trim(), role: form.role.trim() || null, rating: form.rating,
          content: form.content.trim(), course_id: form.course_id || null,
        },
      })
      toast.success(t('tm.pending'))
      setOpen(false)
      setForm({ name: profile?.full_name || '', role: '', rating: 5, content: '', course_id: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="carsai-page-in mx-auto max-w-6xl px-4 py-12">
      {/* v3.1: entrada única do cabeçalho editorial (Lead do choreograph) */}
      <Reveal3D preset="rise">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center"><Quote className="h-3.5 w-3.5" /> {t('n.testimonials')}</p>
        <h1 className="carsai-h2 mt-3">{t('tm.title')}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t('tm.sub')}</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="mt-6 rounded-full" data-testid="testimonial-cta"><Sparkles className="mr-2 h-4 w-4" />{t('tm.leave')}</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-display">{t('tm.leave')}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{t('tm.yourName')} *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" data-testid="testimonial-name" /></div>
                <div><Label>{t('tm.yourRole')}</Label><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1.5" placeholder={t('tm.rolePh')} /></div>
              </div>
              <div>
                <Label>{t('tm.rating')}</Label>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button key={i} type="button" onClick={() => setForm({ ...form, rating: i })} aria-label={`${i}`}>
                      <Star className={cn('h-7 w-7 transition-colors', i <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30 hover:text-amber-300')} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>{t('tm.course')}</Label>
                <Select value={form.course_id || 'none'} onValueChange={(v) => setForm({ ...form, course_id: v === 'none' ? '' : v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">—</SelectItem>
                    {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('tm.content')} *</Label>
                <Textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder={t('tm.contentPh')} className="mt-1.5" data-testid="testimonial-content" />
              </div>
              <Button onClick={submit} disabled={busy} className="w-full rounded-full"><Send className="mr-2 h-4 w-4" />{t('tm.send')}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      </Reveal3D>

      {/* v3.1: entrada única da grelha — os cartões chegam JUNTOS (um entrance
          por contentor; nada de stagger em 6+ cartões, regra do choreograph) */}
      {items === null ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10"><SealEmpty icon={Quote} title={t('tm.empty')} /></div>
      ) : (
        <Reveal3D preset="rise">
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="testimonials-grid">
          {items.map((tm) => {
            const course = courses.find((c) => c.id === tm.course_id)
            return (
              <figure key={tm.id} className="arch-card flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between">
                  <Stars rating={tm.rating} />
                  {/* aspas em selo — o carimbo da casa */}
                  <span className="seal h-9 w-9"><Quote className="h-4 w-4" /></span>
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed">“{tm.content}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  {tm.avatar_base64 ? (
                    <B64Image src={tm.avatar_base64} alt={tm.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <span className="seal h-10 w-10 shrink-0 text-sm uppercase">{tm.name.charAt(0)}</span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{tm.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{tm.role || t('tm.student')}{course ? ` · ${course.title}` : ''}</p>
                  </div>
                </figcaption>
              </figure>
            )
          })}
        </div>
        </Reveal3D>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Parcerias / Apoio / Financiamento
// ─────────────────────────────────────────────────────────────
export function PartnersPage() {
  const { t } = useI18n()
  const [items, setItems] = useState<Partner[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ org_name: '', contact_name: '', email: '', phone: '', kind: 'partner', message: '' })

  useEffect(() => {
    api.data<Partner[]>({ op: 'select', table: 'partners', order: { col: 'sort_order', ascending: true } })
      .then((r) => setItems(r.data || []))
      .catch(() => setItems([]))
  }, [])

  const submit = async () => {
    if (!form.org_name.trim() || !form.email.trim()) return toast.error(t('pa.error'))
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'partner_applications', payload: { ...form, org_name: form.org_name.trim() } })
      toast.success(t('pa.sent'))
      setForm({ org_name: '', contact_name: '', email: '', phone: '', kind: 'partner', message: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const sections = [
    { kind: 'partner' as const, icon: Handshake, title: t('pa.partners'), empty: t('pa.empty') },
    { kind: 'supporter' as const, icon: HeartHandshake, title: t('pa.support'), empty: t('pa.empty') },
    { kind: 'funder' as const, icon: Landmark, title: t('pa.funding'), empty: t('pa.empty') },
  ]

  return (
    <div className="carsai-page-in mx-auto max-w-6xl px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center"><Handshake className="h-3.5 w-3.5" /> {t('n.partners')}</p>
        <h1 className="carsai-h2 mt-3">{t('pa.title')}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t('pa.sub')}</p>
      </div>

      {items === null ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {sections.map((s) => {
            const list = (items || []).filter((p) => p.kind === s.kind)
            if (list.length === 0) return null
            return (
              <section key={s.kind}>
                <SectionTitle icon={s.icon} title={s.title} />
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {list.map((p) => (
                    <div key={p.id} className="carsai-surface carsai-surface-hover p-5">
                      <div className="flex items-center gap-3">
                        {p.logo_base64 ? (
                          <B64Image src={p.logo_base64} alt={p.name} className="h-11 w-11 shrink-0 rounded-full border border-border bg-secondary object-contain" />
                        ) : (
                          <span className="seal-outline h-11 w-11 shrink-0 text-sm uppercase">{p.name.charAt(0)}</span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{p.name}</p>
                          {p.website && (
                            <a href={p.website} target="_blank" rel="noreferrer" className="carsai-underline inline-flex items-center gap-1 text-xs text-primary">
                              {t('pa.visit')} <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                      {p.description && <p className="mt-3 text-xs leading-relaxed text-muted-foreground line-clamp-4">{p.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
          {(items || []).length === 0 && <SealEmpty icon={Handshake} title={t('pa.empty')} />}
        </div>
      )}

      {/* Candidatura */}
      <div className="paper-card mt-12 rounded-2xl border-dashed p-8">
        <div className="mx-auto max-w-xl">
          <h2 className="carsai-h2 text-center text-xl">{t('pa.become')}</h2>
          <p className="mt-1.5 text-center text-sm text-muted-foreground">{t('pa.becomeSub')}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div><Label>{t('pa.org')} *</Label><Input value={form.org_name} onChange={(e) => setForm({ ...form, org_name: e.target.value })} className="mt-1.5" data-testid="partner-org" /></div>
            <div><Label>{t('pa.contact')}</Label><Input value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} className="mt-1.5" /></div>
            <div><Label>{t('dn.email')} *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" /></div>
            <div><Label>{t('c.phone')}</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1.5" placeholder="+258 …" /></div>
          </div>
          <div className="mt-3">
            <Label>{t('pa.kind')}</Label>
            <Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v })}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="partner">{t('pa.kindPartner')}</SelectItem>
                <SelectItem value="supporter">{t('pa.kindSupporter')}</SelectItem>
                <SelectItem value="funder">{t('pa.kindFunder')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3"><Label>{t('pa.msg')}</Label>
            <Textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" placeholder={t('pa.msgPh')} />
          </div>
          <Button onClick={submit} disabled={busy} className="mt-4 w-full rounded-full"><Send className="mr-2 h-4 w-4" />{t('pa.apply')}</Button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Doações / Apoiar
// ─────────────────────────────────────────────────────────────
export function DonatePage() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [donations, setDonations] = useState<Donation[] | null>(null)
  const [supporters, setSupporters] = useState<Partner[]>([])
  const [busy, setBusy] = useState(false)
  const [proof, setProof] = useState<string | null>(null)
  const [form, setForm] = useState({
    donor_name: '', email: '', amount: '500', method: '', reference: '', message: '', anonymous: false,
  })
  // v2.167 (EK): moeda da doação + câmbio vs MZN (/api/fx, cache no servidor)
  const [currency, setCurrency] = useState('MZN')
  const [fxRates, setFxRates] = useState<Record<string, number> | null>(null)
  useEffect(() => {
    fetch(apiUrl('/api/fx')).then((r) => r.json()).then((j: { rates?: Record<string, number> }) => setFxRates(j.rates || null)).catch(() => setFxRates(null))
  }, [])
  const toMzn = (amount: number, cur: string) => (cur === 'MZN' || !fxRates ? amount : amount * (fxRates[cur] || 0))

  const methods = (settings.payment_methods as { name: string; details?: string }[]) || []
  const goal = Number(settings.donation_goal || 0)
  // v2.18: links de apoio (Buy Me a Coffee e companhia) + métodos automáticos
  const supportLinks = [
    { key: 'pm_buymeacoffee_url', label: 'Buy Me a Coffee', Icon: Coffee },
    { key: 'pm_kofi_url', label: 'Ko-fi', Icon: Coffee },
    { key: 'pm_github_sponsors_url', label: 'GitHub Sponsors', Icon: HeartHandshake },
    { key: 'pm_patreon_url', label: 'Patreon', Icon: HeartHandshake },
  ].filter((l) => !!settings[l.key])
  const autoMethods = [
    { id: 'stripe', name: 'Stripe', on: settings.pm_stripe_enabled === true },
    { id: 'paypal', name: 'PayPal', on: settings.pm_paypal_enabled === true },
    { id: 'mpesa', name: 'M-Pesa', on: settings.pm_mpesa_enabled === true },
    { id: 'emola', name: 'e-Mola', on: settings.pm_emola_enabled === true },
  ].filter((m) => m.on)
  const [donPhone, setDonPhone] = useState('')
  const [autoBusy, setAutoBusy] = useState<string | null>(null)

  const donateAuto = async (provider: string) => {
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return toast.error(t('dn.error'))
    setAutoBusy(provider)
    try {
      const r = await api.paymentsCheckout({ provider, kind: 'donation', amount, donor_name: form.donor_name || 'Anónimo', email: form.email, message: form.message, anonymous: form.anonymous, phone: donPhone })
      if (r.redirect_url) { window.location.href = r.redirect_url; return }
      if (r.instruction) toast.success(r.instruction)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAutoBusy(null) }
  }

  useEffect(() => {
    api.data<Donation[]>({ op: 'select', table: 'donations', order: { col: 'created_at', ascending: false }, limit: 30 })
      .then((r) => setDonations(r.data || []))
      .catch(() => setDonations([]))
    api.data<Partner[]>({ op: 'select', table: 'partners' })
      .then((r) => setSupporters((r.data || []).filter((p) => p.kind !== 'partner')))
      .catch(() => setSupporters([]))
  }, [])

  // v2.167 (EK): o total angariado é SEMPRE em MZN — doações noutra moeda são
  // convertidas (≈) antes de somar; antes somavam o número cru como se fosse MZN
  const total = useMemo(() => (donations || []).reduce((s, d) => s + toMzn(Number(d.amount || 0), d.currency || 'MZN'), 0), [donations, fxRates])
  const hasForeign = useMemo(() => (donations || []).some((d) => (d.currency || 'MZN') !== 'MZN'), [donations])
  const pct = goal > 0 ? Math.min(100, Math.round((total / goal) * 100)) : null

  const submit = async () => {
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return toast.error(t('dn.error'))
    if (!form.anonymous && !form.donor_name.trim()) return toast.error(t('dn.error'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'donations',
        payload: {
          donor_name: form.anonymous ? t('dn.anon') : form.donor_name.trim(),
          email: form.email.trim() || null,
          amount, currency,
          method: form.method || methods[0]?.name || null,
          reference: form.reference.trim() || null,
          proof_base64: proof, message: form.message.trim() || null, anonymous: form.anonymous,
        },
      })
      toast.success(t('dn.thanks'))
      setForm({ donor_name: '', email: '', amount: '500', method: '', reference: '', message: '', anonymous: false })
      setProof(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="carsai-page-in mx-auto max-w-6xl px-4 py-12">
      {/* Hero */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow justify-center"><Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> {t('n.donate')}</p>
        <h1 className="carsai-h2 mt-3">{t('dn.title')}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t('dn.sub')}</p>
      </div>

      {/* Barra de progresso / impacto real — BANDA DE TINTA (texto creme explícito) */}
      <div className="ink-band mt-8 p-6">
        <div className="grid gap-4 text-center sm:grid-cols-3">
          <div>
            <p className="stat-num text-2xl">{fmtMoney(total, 'MZN')}</p>
            <p className="mt-1 text-xs text-[color:var(--ink-muted)]">{t('dn.raised')}{hasForeign ? ` · ${t('dn.approx')}` : ''}</p>
          </div>
          <div>
            <p className="stat-num text-2xl tnum">{(donations || []).length}</p>
            <p className="mt-1 text-xs text-[color:var(--ink-muted)]">{t('dn.donors')}</p>
          </div>
          <div>
            <p className="stat-num text-2xl">{goal > 0 ? fmtMoney(goal, String(settings.currency || 'MZN')) : '—'}</p>
            <p className="mt-1 text-xs text-[color:var(--ink-muted)]">{t('dn.goal')}</p>
          </div>
        </div>
        {pct !== null && (
          <div className="mt-5">
            <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="tnum mt-1.5 text-center text-xs text-[color:var(--ink-muted)]">{pct}% · {t('dn.goal')}</p>
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Formulário */}
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold"><Heart className="h-5 w-5 fill-rose-500 text-rose-500" /> {t('dn.donateNow')}</h2>
          {/* v2.18: apoio com um clique — Buy Me a Coffee, Ko-fi, Sponsors, Patreon */}
          {supportLinks.length > 0 && (
            <div className="carsai-surface mt-4 rounded-2xl p-5" data-testid="support-links">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Coffee className="h-4 w-4 text-[color:var(--gold)]" /> {t('dn.supportTitle')}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t('dn.supportHint')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {supportLinks.map(({ key, label, Icon }) => (
                  <a key={key} href={String(settings[key])} target="_blank" rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors hover:bg-secondary">
                    <Icon className="h-4 w-4 text-[color:var(--gold)]" /> {label} <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}
          {/* v2.18: checkout automático de doações */}
          {autoMethods.length > 0 && (
            <div className="carsai-surface mt-4 rounded-2xl p-5" data-testid="donate-auto">
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Zap className="h-4 w-4 text-[color:var(--gold)]" /> {t('dn.autoTitle')}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {autoMethods.map((m) => (
                  <Button key={m.id} variant="outline" size="sm" className="rounded-full" onClick={() => void donateAuto(m.id)} disabled={autoBusy !== null} data-testid={`donate-${m.id}`}>
                    {autoBusy === m.id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Zap className="mr-1.5 h-4 w-4 text-[color:var(--gold)]" />}
                    {m.name}
                  </Button>
                ))}
              </div>
              {(autoMethods.some((m) => m.id === 'mpesa' || m.id === 'emola')) && (
                <div className="mt-3">
                  <Label>{t('pay.phone')} <span className="text-muted-foreground">({t('pay.phoneHint')})</span></Label>
                  <Input value={donPhone} onChange={(e) => setDonPhone(e.target.value)} className="mt-1.5" placeholder="84 123 4567" inputMode="tel" />
                </div>
              )}
              <p className="mt-2 text-xs text-muted-foreground">{t('dn.autoHint')}</p>
            </div>
          )}
          <div className="carsai-panel mt-4 space-y-4 rounded-2xl p-6" data-testid="donation-form">
            <div>
              <Label>{t('dn.amount')} *</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {currency === 'MZN' && ['100', '250', '500', '1000', '2500'].map((v) => (
                  <button key={v} type="button" onClick={() => setForm({ ...form, amount: v })}
                    className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition-colors tnum',
                      form.amount === v ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-secondary')}>
                    {v}
                  </button>
                ))}
                <Input value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} type="number" min="1"
                  className="w-32" placeholder={t('dn.custom')} aria-label={t('dn.custom')} />
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-32" data-testid="donation-currency"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DONATION_CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {currency !== 'MZN' && Number(form.amount) > 0 && fxRates && (
                <p className="tnum mt-1.5 text-xs text-muted-foreground" data-testid="donation-approx">
                  ≈ {fmtMoney(toMzn(Number(form.amount), currency), 'MZN')} {t('dn.approx')}
                </p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>{t('dn.name')} *</Label><Input value={form.donor_name} onChange={(e) => setForm({ ...form, donor_name: e.target.value })} disabled={form.anonymous} className="mt-1.5" data-testid="donation-name" /></div>
              <div><Label>{t('dn.email')}</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>{t('dn.method')}</Label>
                <Select value={form.method || (methods[0]?.name || 'none')} onValueChange={(v) => setForm({ ...form, method: v === 'none' ? '' : v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {methods.length === 0 && <SelectItem value="none">—</SelectItem>}
                    {methods.map((m) => <SelectItem key={m.name} value={m.name}>{m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                {methods.length > 0 && (methods.find((m) => m.name === (form.method || methods[0]?.name))?.details || methods[0]?.details) && (
                  <p className="mt-1.5 text-xs text-muted-foreground">→ {methods.find((m) => m.name === (form.method || methods[0]?.name))?.details || methods[0]?.details}</p>
                )}
              </div>
              <div><Label>{t('dn.reference')}</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="mt-1.5" placeholder="123456789" /></div>
            </div>
            <div>
              <Label>{t('dn.proof')}</Label>
              <div className="mt-1.5 flex items-center gap-2">
                <label className="flex-1 cursor-pointer">
                  <input type="file" accept="image/*,application/pdf" className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      if (f.size > 4 * 1024 * 1024) return toast.error(t('dn.bigFile'))
                      try { setProof(await fileToBase64(f, 900)); toast.success(t('c.saved')) } catch { toast.error(t('c.error')) }
                    }} />
                  <span className="flex items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary">
                    <Upload className="h-4 w-4" /> {proof ? t('dn.proofOk') : t('dn.proofChoose')}
                  </span>
                </label>
                {proof && <Button variant="ghost" size="sm" className="rounded-full text-rose-600" onClick={() => setProof(null)}>{t('c.delete')}</Button>}
              </div>
            </div>
            <div><Label>{t('dn.message')}</Label><Textarea rows={2} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" placeholder={t('dn.msgPh')} /></div>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={form.anonymous} onCheckedChange={(v) => setForm({ ...form, anonymous: v })} /> {t('dn.anonymous')}
            </label>
            <p className="text-xs text-muted-foreground">{t('dn.confirmNote')}</p>
            <Button onClick={submit} disabled={busy} className="w-full rounded-full" size="lg" data-testid="donation-submit">
              <Heart className="mr-2 h-4 w-4 fill-current" /> {t('dn.donate')}
            </Button>
          </div>

          {String(settings.donation_info || '') && (
            <div className="carsai-surface mt-6 rounded-2xl p-6">
              <h3 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-primary" /> {t('dn.info')}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{String(settings.donation_info)}</p>
            </div>
          )}
        </div>

        {/* Lista lateral */}
        <div className="space-y-8">
          <div>
            <h3 className="eyebrow"><Trophy className="h-3.5 w-3.5" /> {t('dn.recent')}</h3>
            {donations === null ? (
              <div className="mt-3 space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-2xl" />)}</div>
            ) : donations.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">{t('dn.empty')}</p>
            ) : (
              <ul className="mt-3 space-y-2" data-testid="donations-list">
                {donations.slice(0, 8).map((d) => (
                  <li key={d.id} className="carsai-surface flex items-center gap-3 rounded-2xl p-3">
                    <span className="seal h-9 w-9 shrink-0 text-xs uppercase">{d.anonymous ? '?' : d.donor_name.charAt(0)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{d.anonymous ? t('dn.anon') : d.donor_name}</p>
                      <p className="text-[11px] text-muted-foreground">{d.method || '—'} · {fmtDate(d.created_at)}</p>
                    </div>
                    <span className="stat-num whitespace-nowrap text-sm text-primary">
                      {fmtMoney(Number(d.amount), d.currency)}
                      {(d.currency || 'MZN') !== 'MZN' && (
                        <span className="block text-right text-[10px] font-normal text-muted-foreground">≈ {fmtMoney(toMzn(Number(d.amount), d.currency || 'MZN'), 'MZN')}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {supporters.length > 0 && (
            <div>
              <h3 className="eyebrow"><Users className="h-3.5 w-3.5" /> {t('dn.supporters')}</h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {supporters.map((p) => (
                  <div key={p.id} className="carsai-surface flex items-center gap-2 rounded-2xl p-2.5">
                    {p.logo_base64 ? (
                      <B64Image src={p.logo_base64} alt={p.name} className="h-8 w-8 shrink-0 rounded-full border border-border object-contain" />
                    ) : (
                      <span className="seal-outline h-8 w-8 shrink-0 text-[10px] uppercase">{p.name.charAt(0)}</span>
                    )}
                    <span className="truncate text-xs font-medium">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
