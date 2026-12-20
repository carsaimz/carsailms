// Carsai LMS — Páginas comunitárias: Depoimentos, Parcerias/Apoio, Doações
// Todos os dados vêm exclusivamente do banco (sem conteúdo simulado).
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Star, Quote, Handshake, Landmark, Heart, Send, ExternalLink, Users, Trophy, Sparkles, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { B64Image, Empty, SectionTitle } from '@/components/lms/shared'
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
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* v3.1: entrada única do cabeçalho editorial (Lead do choreograph) */}
      <Reveal3D preset="rise">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="secondary" className="gap-1.5"><Quote className="w-3.5 h-3.5" /> {t('n.testimonials')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('tm.title')}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">{t('tm.sub')}</p>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="mt-6" data-testid="testimonial-cta"><Sparkles className="w-4 h-4 mr-2" />{t('tm.leave')}</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{t('tm.leave')}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>{t('tm.yourName')} *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" data-testid="testimonial-name" /></div>
                <div><Label>{t('tm.yourRole')}</Label><Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1.5" placeholder={t('tm.rolePh')} /></div>
              </div>
              <div>
                <Label>{t('tm.rating')}</Label>
                <div className="flex gap-1 mt-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button key={i} type="button" onClick={() => setForm({ ...form, rating: i })} aria-label={`${i}`}>
                      <Star className={cn('w-7 h-7 transition-colors', i <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30 hover:text-amber-300')} />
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
              <Button onClick={submit} disabled={busy} className="w-full"><Send className="w-4 h-4 mr-2" />{t('tm.send')}</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      </Reveal3D>

      {/* v3.1: entrada única da grelha — os cartões chegam JUNTOS (um entrance
          por contentor; nada de stagger em 6+ cartões, regra do choreograph) */}
      {items === null ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10"><Empty icon={Quote} title={t('tm.empty')} /></div>
      ) : (
        <Reveal3D preset="rise">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10" data-testid="testimonials-grid">
          {/* v3.0.0 fusão: brilho do redesign — o hover acende borda/sombra com a primária (sem erguer: não é clicável) */}
          {items.map((tm) => {
            const course = courses.find((c) => c.id === tm.course_id)
            return (
              <Card key={tm.id} className="py-0 flex flex-col carsai-card-glow"><CardContent className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between">
                  <Stars rating={tm.rating} />
                  <Quote className="w-5 h-5 text-orange-500/40" />
                </div>
                <p className="text-sm leading-relaxed mt-3 flex-1">“{tm.content}”</p>
                <div className="flex items-center gap-3 mt-5 pt-4 border-t">
                  {tm.avatar_base64 ? (
                    <B64Image src={tm.avatar_base64} alt={tm.name} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white flex items-center justify-center font-bold uppercase shrink-0">
                      {tm.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{tm.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{tm.role || t('tm.student')}{course ? ` · ${course.title}` : ''}</p>
                  </div>
                </div>
              </CardContent></Card>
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
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="secondary" className="gap-1.5"><Handshake className="w-3.5 h-3.5" /> {t('n.partners')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('pa.title')}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">{t('pa.sub')}</p>
      </div>

      {items === null ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-10 mt-10">
          {sections.map((s) => {
            const list = (items || []).filter((p) => p.kind === s.kind)
            if (list.length === 0) return null
            return (
              <section key={s.kind}>
                <SectionTitle icon={s.icon} title={s.title} />
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
                  {list.map((p) => (
                    <Card key={p.id} className="py-0 carsai-card-glow"><CardContent className="p-5">
                      <div className="flex items-center gap-3">
                        {p.logo_base64 ? (
                          <B64Image src={p.logo_base64} alt={p.name} className="w-11 h-11 rounded-xl object-contain bg-secondary" />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white flex items-center justify-center font-bold">
                            {p.name.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-sm truncate">{p.name}</p>
                          {p.website && (
                            <a href={p.website} target="_blank" rel="noreferrer" className="text-xs text-orange-600 hover:underline inline-flex items-center gap-1">
                              {t('pa.visit')} <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                      {p.description && <p className="text-xs text-muted-foreground mt-3 leading-relaxed line-clamp-4">{p.description}</p>}
                    </CardContent></Card>
                  ))}
                </div>
              </section>
            )
          })}
          {(items || []).length === 0 && <Empty icon={Handshake} title={t('pa.empty')} />}
        </div>
      )}

      {/* Candidatura */}
      <Card className="py-0 mt-12 border-dashed carsai-card-glow"><CardContent className="p-8">
        <div className="max-w-xl mx-auto">
          <h2 className="text-xl font-bold text-center">{t('pa.become')}</h2>
          <p className="text-sm text-muted-foreground text-center mt-1.5">{t('pa.becomeSub')}</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-6">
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
          <Button onClick={submit} disabled={busy} className="w-full mt-4"><Send className="w-4 h-4 mr-2" />{t('pa.apply')}</Button>
        </div>
      </CardContent></Card>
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
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto">
        <Badge variant="secondary" className="gap-1.5"><Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" /> {t('n.donate')}</Badge>
        <h1 className="text-3xl font-bold mt-4">{t('dn.title')}</h1>
        <p className="text-muted-foreground mt-3 leading-relaxed">{t('dn.sub')}</p>
      </div>

      {/* Barra de progresso / impacto real */}
      <Card className="py-0 mt-8 bg-gradient-to-r from-orange-500/10 to-rose-500/10 border-orange-500/20 carsai-card-glow">
        <CardContent className="p-6">
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-orange-600">{fmtMoney(total, 'MZN')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('dn.raised')}{hasForeign ? ` · ${t('dn.approx')}` : ''}</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{(donations || []).length}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('dn.donors')}</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{goal > 0 ? fmtMoney(goal, String(settings.currency || 'MZN')) : '—'}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('dn.goal')}</p>
            </div>
          </div>
          {pct !== null && (
            <div className="mt-5">
              <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-500 to-rose-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1.5 text-center">{pct}% · {t('dn.goal')}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-[1fr_380px] gap-8 mt-10">
        {/* Formulário */}
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2"><Heart className="w-5 h-5 text-rose-500" /> {t('dn.donateNow')}</h2>
          {/* v2.18: apoio com um clique — Buy Me a Coffee, Ko-fi, Sponsors, Patreon */}
          {supportLinks.length > 0 && (
            <div className="mt-4 rounded-2xl border bg-card p-5" data-testid="support-links">
              <p className="text-sm font-semibold">☕ {t('dn.supportTitle')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('dn.supportHint')}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {supportLinks.map(({ key, label, Icon }) => (
                  <a key={key} href={String(settings[key])} target="_blank" rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium hover:bg-secondary transition-colors">
                    <Icon className="w-4 h-4 text-amber-500" /> {label} ↗
                  </a>
                ))}
              </div>
            </div>
          )}
          {/* v2.18: checkout automático de doações */}
          {autoMethods.length > 0 && (
            <div className="mt-4 rounded-2xl border bg-card p-5" data-testid="donate-auto">
              <p className="text-sm font-semibold flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-500" /> {t('dn.autoTitle')}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {autoMethods.map((m) => (
                  <Button key={m.id} variant="outline" size="sm" onClick={() => void donateAuto(m.id)} disabled={autoBusy !== null} data-testid={`donate-${m.id}`}>
                    {autoBusy === m.id ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Zap className="w-4 h-4 mr-1.5 text-amber-500" />}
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
              <p className="text-xs text-muted-foreground mt-2">{t('dn.autoHint')}</p>
            </div>
          )}
          <Card className="py-0 mt-4 carsai-card-glow"><CardContent className="p-6 space-y-4" data-testid="donation-form">
            <div>
              <Label>{t('dn.amount')} *</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {currency === 'MZN' && ['100', '250', '500', '1000', '2500'].map((v) => (
                  <button key={v} type="button" onClick={() => setForm({ ...form, amount: v })}
                    className={cn('px-4 py-2 rounded-xl border text-sm font-semibold transition-colors',
                      form.amount === v ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary')}>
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
                <p className="text-xs text-muted-foreground mt-1.5" data-testid="donation-approx">
                  ≈ {fmtMoney(toMzn(Number(form.amount), currency), 'MZN')} {t('dn.approx')}
                </p>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>{t('dn.name')} *</Label><Input value={form.donor_name} onChange={(e) => setForm({ ...form, donor_name: e.target.value })} disabled={form.anonymous} className="mt-1.5" data-testid="donation-name" /></div>
              <div><Label>{t('dn.email')}</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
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
                  <p className="text-xs text-muted-foreground mt-1.5">→ {methods.find((m) => m.name === (form.method || methods[0]?.name))?.details || methods[0]?.details}</p>
                )}
              </div>
              <div><Label>{t('dn.reference')}</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="mt-1.5" placeholder="123456789" /></div>
            </div>
            <div>
              <Label>{t('dn.proof')}</Label>
              <div className="flex items-center gap-2 mt-1.5">
                <label className="flex-1 cursor-pointer">
                  <input type="file" accept="image/*,application/pdf" className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0]
                      if (!f) return
                      if (f.size > 4 * 1024 * 1024) return toast.error(t('dn.bigFile'))
                      try { setProof(await fileToBase64(f, 900)); toast.success(t('c.saved')) } catch { toast.error(t('c.error')) }
                    }} />
                  <span className="flex items-center justify-center gap-2 border border-dashed rounded-xl px-4 py-2.5 text-sm text-muted-foreground hover:bg-secondary">
                    <Upload className="w-4 h-4" /> {proof ? t('dn.proofOk') : t('dn.proofChoose')}
                  </span>
                </label>
                {proof && <Button variant="ghost" size="sm" className="text-rose-600" onClick={() => setProof(null)}>{t('c.delete')}</Button>}
              </div>
            </div>
            <div><Label>{t('dn.message')}</Label><Textarea rows={2} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" placeholder={t('dn.msgPh')} /></div>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={form.anonymous} onCheckedChange={(v) => setForm({ ...form, anonymous: v })} /> {t('dn.anonymous')}
            </label>
            <p className="text-xs text-muted-foreground">{t('dn.confirmNote')}</p>
            <Button onClick={submit} disabled={busy} className="w-full" size="lg" data-testid="donation-submit">
              <Heart className="w-4 h-4 mr-2 fill-current" /> {t('dn.donate')}
            </Button>
          </CardContent></Card>

          {String(settings.donation_info || '') && (
            <Card className="py-0 mt-6 carsai-card-glow"><CardContent className="p-6">
              <h3 className="font-semibold flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-600" /> {t('dn.info')}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed whitespace-pre-wrap">{String(settings.donation_info)}</p>
            </CardContent></Card>
          )}
        </div>

        {/* Lista lateral */}
        <div className="space-y-8">
          <div>
            <h3 className="font-semibold flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500" /> {t('dn.recent')}</h3>
            {donations === null ? (
              <div className="space-y-2 mt-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
            ) : donations.length === 0 ? (
              <p className="text-sm text-muted-foreground mt-3">{t('dn.empty')}</p>
            ) : (
              <ul className="space-y-2 mt-3" data-testid="donations-list">
                {donations.slice(0, 8).map((d) => (
                  <li key={d.id} className="flex items-center gap-3 rounded-xl border p-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white flex items-center justify-center text-xs font-bold uppercase shrink-0">
                      {d.anonymous ? '?' : d.donor_name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate">{d.anonymous ? t('dn.anon') : d.donor_name}</p>
                      <p className="text-[11px] text-muted-foreground">{d.method || '—'} · {fmtDate(d.created_at)}</p>
                    </div>
                    <span className="text-sm font-bold text-orange-600 whitespace-nowrap">
                      {fmtMoney(Number(d.amount), d.currency)}
                      {(d.currency || 'MZN') !== 'MZN' && (
                        <span className="block text-[10px] font-normal text-muted-foreground text-right">≈ {fmtMoney(toMzn(Number(d.amount), d.currency || 'MZN'), 'MZN')}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {supporters.length > 0 && (
            <div>
              <h3 className="font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-orange-600" /> {t('dn.supporters')}</h3>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {supporters.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 rounded-xl border p-2.5">
                    {p.logo_base64 ? (
                      <B64Image src={p.logo_base64} alt={p.name} className="w-8 h-8 rounded-lg object-contain" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold">{p.name.charAt(0)}</div>
                    )}
                    <span className="text-xs font-medium truncate">{p.name}</span>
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
