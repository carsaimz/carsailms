// Carsai Academy — v2.34: ÁREA DA INSTITUIÇÃO (/organisation/*)
// Área administrativa com autoridade própria: dashboard, membros, cursos,
// aulas (auditoria curricular), auditoria de actividade, comunicação e
// notificações, repartição de receitas, definições e perfil.
'use client'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Building2, LayoutDashboard, Users, BookOpen, ListVideo, ScrollText, Megaphone,
  Wallet, Settings, BadgeCheck, Check, X, Search, Loader2, GraduationCap, Percent, Send, Pencil,
  Trophy, RefreshCw, IdCard,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fmtMoney, fmtDate } from '@/lib/client'
import { Empty, Loading, B64Image, VerifiedBadge } from '@/components/lms/shared'
import { Page3DHero } from '@/components/lms/page-3d'
import { Reveal } from '@/components/lms/reveal'
import { Tilt3DCard } from '@/components/lms/scroll-3d-stage'
import type { Institution, InstitutionMember, EarningEntry } from '@/lib/types'
import type { BadgeInstitution } from '@/components/lms/id-cards'
import { askConfirm } from '@/components/lms/confirm'
// v2.147 (BJ): + descarga de crachá por MEMBRO na própria linha (membros
// activos — a associação utilizador↔membro vem da própria lista de contas)
import { MemberIdCardsDialog, downloadBadgePdfOne, memberCardCtx, type BadgeMember } from '@/components/lms/id-cards'
import { useApp } from '@/store/app'
import { idcardDesignOf } from '@/lib/idcard-designs'

// ─── tipos locais ────────────────────────────────────────────────
interface OrgOverview {
  institution: Institution & { members_count?: number }
  me: InstitutionMember
  isOwner: boolean
  stats: {
    members: number; requests: number; courses: number; published: number
    students: number; enrollments: number; completed: number
    gross: number; institution_amount: number
  }
  requests_list: (InstitutionMember & { user_name: string; user_email: string; user_verified?: boolean })[]
  recent_enrollments: { id: string; course_title: string; student_name: string; enrolled_at: string }[]
}
interface OrgCourse {
  id: string; title: string; status: string; price: number; currency: string; level?: string
  thumbnail_base64?: string | null
  instructor_id: string; instructor_name: string; instructor_verified: boolean
  students: number; lessons: number; created_at: string
}
interface OrgLesson { id: string; title: string; course_id: string; course_title: string; kind: string; status?: string; is_free_preview?: boolean; created_at: string }
interface OrgActivity { id: string; user_name?: string; action: string; details?: string; created_at: string }
interface OrgPeople {
  members: { id: string; name: string; email: string; member_role: string }[]
  students: { id: string; name: string; email: string; courses: number }[]
  courses: { id: string; title: string }[]
}

const COURSE_ST: Record<string, { cls: string; key: string }> = {
  published: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'ins.stPublished' },
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'ins.stPending' },
  draft: { cls: 'bg-secondary text-secondary-foreground', key: 'ins.stDraft' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'ins.stRejected' },
}

/** Sem instituição activa (ou sem ser dono) — orientação */
function OrgEmpty({ isAdmin }: { isAdmin: boolean }) {
  const { t } = useI18n()
  return (
    <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="org-empty">
      <Building2 className="w-14 h-14 mx-auto text-muted-foreground/40" />
      <h1 className="text-xl font-bold">{t('org.noArea')}</h1>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">{isAdmin ? t('org.noAreaAdmin') : t('org.noAreaHint')}</p>
    </div>
  )
}

/** Gancho de carga da área — null enquanto carrega, false sem instituição */
function useOrgOverview() {
  const [data, setData] = useState<OrgOverview | null | false>(null)
  const load = useCallback(() => {
    api.view<OrgOverview | null>('org_overview').then((r) => setData(r.data || false)).catch(() => setData(false))
  }, [])
  useEffect(() => { load() }, [load])
  return { data, reload: load }
}

// ─── Dashboard ───────────────────────────────────────────────────
export function OrganisationDashboard() {
  const { t } = useI18n()
  const { data, reload } = useOrgOverview()
  if (data === null) return <Loading />
  if (!data) return <OrgEmpty isAdmin={false} />
  const { institution, stats, requests_list, recent_enrollments, isOwner } = data
  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-stage-3d" data-testid="org-dashboard">
      <Page3DHero
        variant="dashboard"
        icon={Building2}
        eyebrow={t('n.orgArea')}
        title={(
          <>
            {institution.name}
            {institution.verified && <BadgeCheck className="inline w-5 h-5 ms-2 text-sky-500 align-middle" />}
          </>
        )}
      />

      <Reveal dir="up" delay={40}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Tilt3DCard intensity={4} className="h-full rounded-xl [&>*]:h-full">
            <Card className="h-full py-0 carsai-card-glow carsai-pattern-bg carsai-stat-3d"><CardContent className="p-4 flex items-center gap-3"><Users className="w-7 h-7 text-violet-500" /><div><p className="text-lg font-bold carsai-stat-num">{stats.members}</p><p className="text-[11px] text-muted-foreground">{t('org.statMembers')}</p></div></CardContent></Card>
          </Tilt3DCard>
          <Tilt3DCard intensity={4} className="h-full rounded-xl [&>*]:h-full">
            <Card className="h-full py-0 carsai-card-glow carsai-pattern-bg carsai-stat-3d"><CardContent className="p-4 flex items-center gap-3"><BookOpen className="w-7 h-7 text-sky-500" /><div><p className="text-lg font-bold carsai-stat-num">{stats.courses}</p><p className="text-[11px] text-muted-foreground">{t('org.statCourses')}</p></div></CardContent></Card>
          </Tilt3DCard>
          <Tilt3DCard intensity={4} className="h-full rounded-xl [&>*]:h-full">
            <Card className="h-full py-0 carsai-card-glow carsai-pattern-bg carsai-stat-3d"><CardContent className="p-4 flex items-center gap-3"><GraduationCap className="w-7 h-7 text-emerald-500" /><div><p className="text-lg font-bold carsai-stat-num">{stats.students}</p><p className="text-[11px] text-muted-foreground">{t('org.statStudents')}</p></div></CardContent></Card>
          </Tilt3DCard>
          <Tilt3DCard intensity={4} className="h-full rounded-xl [&>*]:h-full">
            <Card className="h-full py-0 carsai-card-glow carsai-pattern-bg carsai-stat-3d"><CardContent className="p-4 flex items-center gap-3"><Wallet className="w-7 h-7 text-amber-500" /><div><p className="text-lg font-bold carsai-stat-num">{fmtMoney(stats.institution_amount)}</p><p className="text-[11px] text-muted-foreground">{t('org.statRevenue')}</p></div></CardContent></Card>
          </Tilt3DCard>
        </div>
      </Reveal>

      {isOwner && requests_list.length > 0 && (
        <Card className="py-0 border-amber-500/40 bg-amber-500/5 carsai-card-glow carsai-stat-3d"><CardContent className="p-5">
          <h3 className="font-semibold mb-3">{t('org.pendingRequests')} ({requests_list.length})</h3>
          <div className="space-y-2">
            {requests_list.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-2 border rounded-lg p-2.5 bg-background">
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-medium flex items-center gap-1.5">{r.user_name} <VerifiedBadge verified={r.user_verified} /></p>
                  <p className="text-[11px] text-muted-foreground">{r.user_email}</p>
                </div>
                <Button size="sm" variant="outline" className="text-emerald-600" onClick={async () => {
                  try {
                    await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: r.id }], payload: { status: 'active', joined_at: new Date().toISOString() } })
                    toast.success(t('c.saved'))
                    reload()
                  } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
                }}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                <Button size="sm" variant="outline" className="text-rose-500" onClick={async () => {
                  try {
                    await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: r.id }], payload: { status: 'rejected' } })
                    reload()
                  } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
                }}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
              </div>
            ))}
          </div>
        </CardContent></Card>
      )}

      <Reveal dir="up" delay={80}>
        <Tilt3DCard intensity={3} className="rounded-xl">
          <Card className="py-0 carsai-card-glow carsai-stat-3d"><CardContent className="p-5">
            <h3 className="font-semibold mb-3">{t('org.recentEnrollments')}</h3>
            {recent_enrollments.length === 0 ? <p className="text-sm text-muted-foreground">{t('org.noneYet')}</p> : (
              <div className="space-y-1.5">
                {recent_enrollments.map((e) => (
                  <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 text-sm border-b last:border-0 pb-1.5 last:pb-0">
                    <span className="font-medium">{e.student_name}</span>
                    <span className="text-muted-foreground flex-1 min-w-24 truncate">{e.course_title}</span>
                    <span className="text-[11px] text-muted-foreground">{fmtDate(e.enrolled_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent></Card>
        </Tilt3DCard>
      </Reveal>
    </div>
  )
}

// ─── Membros ─────────────────────────────────────────────────────
export function OrganisationMembers() {
  const { t } = useI18n()
  const { data, reload } = useOrgOverview()
  const [busyId, setBusyId] = useState<string | null>(null)
  if (data === null) return <Loading />
  if (!data) return <OrgEmpty isAdmin={false} />
  const { institution, isOwner } = data
  const setMember = async (id: string, status: 'active' | 'rejected' | 'left') => {
    setBusyId(id)
    try {
      await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: id }], payload: { status, joined_at: status === 'active' ? new Date().toISOString() : null } })
      toast.success(t('c.saved')); reload()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="org-members">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="w-6 h-6 text-violet-500" /> {t('org.membersTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.membersSub')}</p>
      </div>

      {isOwner && data.requests_list.length > 0 && (
        <Card className="py-0 border-amber-500/40 carsai-card-glow"><CardContent className="p-5">
          <h3 className="font-semibold mb-3">{t('ins.requests')} ({data.requests_list.length})</h3>
          <div className="space-y-2">
            {data.requests_list.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-2 border rounded-lg p-2.5">
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-medium flex items-center gap-1.5">{r.user_name} <VerifiedBadge verified={r.user_verified} /></p>
                  <p className="text-[11px] text-muted-foreground">{r.user_email}</p>
                </div>
                <Button size="sm" variant="outline" className="text-emerald-600" disabled={busyId === r.id} onClick={() => void setMember(r.id, 'active')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                <Button size="sm" variant="outline" className="text-rose-500" disabled={busyId === r.id} onClick={() => void setMember(r.id, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
              </div>
            ))}
          </div>
        </CardContent></Card>
      )}

      <MembersList institutionId={institution.id} onRemove={isOwner ? (id) => void setMember(id, 'left') : undefined} />

      {/* v2.51 — B-1: sub-contas de ESTUDANTE por turma (dono/admin) */}
      {isOwner && <OrgStudentAccounts institutionId={institution.id} institution={institution} />}
    </div>
  )
}

// ─── v2.51 — B-1: sub-contas institucionais por turma ───────────
// o requisito cria contas de estudante (individual ou em lote), agrupa por
// turma (cohort), suspende/activa, reenvia o link de palavra-passe e
// remove membros. Contas novas recebem palavra-passe temporária + link.
interface OrgAccountRow {
  id: string; user_id: string; member_role: string; status: string
  cohort: string; joined_at: string | null
  full_name: string; email: string; avatar_base64: string | null
  last_login: string | null
}
interface OrgAccountResult { email: string; name: string; status: string; detail?: string; temp_password?: string; setup_link?: string; emailed?: boolean }

/** v2.56 (Y-3): desafio semanal entre turmas — aulas concluídas desde a 2.ª-feira
 *  00:00 (UTC), calculadas no servidor sobre os membros ACTIVOS da instituição.
 *  Mostra a classificação da semana com líder de cada turma. */
interface CohortRow { cohort: string; label: string; lessons: number; active_members: number; leader_name: string; leader_lessons: number }

function CohortChallenge({ institutionId }: { institutionId: string }) {
  const { t } = useI18n()
  const [rows, setRows] = useState<CohortRow[] | null>(null)
  const load = useCallback(() => {
    api.view<{ data: CohortRow[] }>('cohort_challenge', { institution_id: institutionId })
      .then((r) => setRows(r.data?.data || [])).catch(() => setRows([]))
  }, [institutionId])
  useEffect(() => { load() }, [load])
  const max = Math.max(1, ...(rows || []).map((r) => r.lessons))
  return (
    <div className="rounded-xl border p-4 space-y-3" data-testid="org-cohort-challenge">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-semibold text-sm flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-500" /> {t('orgAcc.challenge')}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">{t('orgAcc.challengeHint')}</p>
        </div>
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={load} aria-label={t('c.refresh')}><RefreshCw className="w-3.5 h-3.5" /></Button>
      </div>
      {!rows || rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t('orgAcc.noChallenge')}</p>
      ) : (
        <div className="space-y-2.5">
          {rows.map((r, i) => (
            <div key={r.label || '__none'} className="space-y-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-6 text-center shrink-0">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</span>
                <span className="font-medium truncate flex-1">{r.label || t('orgAcc.noCohort')}</span>
                <span className="text-xs text-muted-foreground shrink-0">{r.active_members} {t('orgAcc.activeShort')}</span>
                <span className="font-semibold text-orange-600 shrink-0">{r.lessons} {t('orgAcc.lessonsShort')}</span>
              </div>
              <div className="h-1.5 rounded-full bg-secondary overflow-hidden ml-8">
                <div className="h-full rounded-full bg-orange-500/70 transition-[width]" style={{ width: `${Math.round((r.lessons / max) * 100)}%` }} />
              </div>
              {r.leader_lessons > 0 && (
                <p className="text-[11px] text-muted-foreground ml-8">👑 {r.leader_name} · {r.leader_lessons} {t('orgAcc.lessonsShort')}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function OrgStudentAccounts({ institutionId, institution }: { institutionId: string; institution: BadgeInstitution }) {
  const { t } = useI18n()
  const [rows, setRows] = useState<OrgAccountRow[] | null>(null)
  // v2.143 (AX): CRACHÁS — diálogo imprimível com os cartões dos membros activos
  const [badges, setBadges] = useState(false)
  const [cohortFilter, setCohortFilter] = useState('all')
  const [q, setQ] = useState('')
  const [dialog, setDialog] = useState(false)
  const [mode, setMode] = useState<'single' | 'bulk'>('single')
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [emailsText, setEmailsText] = useState('')
  const [cohort, setCohort] = useState('')
  const [busy, setBusy] = useState(false)
  const [lastResults, setLastResults] = useState<OrgAccountResult[] | null>(null)
  const [copied, setCopied] = useState('')
  // v2.147 (BJ): descarga do crachá DE UM membro activo na própria linha
  const settings = useApp((s) => s.settings)
  const [badgeRow, setBadgeRow] = useState<string | null>(null)
  const downloadRow = async (m: OrgAccountRow) => {
    const member: BadgeMember = { id: m.id, full_name: m.full_name, email: m.email, member_role: m.member_role, cohort: m.cohort, avatar_base64: m.avatar_base64, joined_at: m.joined_at }
    setBadgeRow(m.id)
    try {
      await downloadBadgePdfOne({ m: member, c: memberCardCtx(member, institution, t), institution, design: idcardDesignOf(String(settings?.idcard_design ?? '')), t })
      toast.success(t('orgAcc.badgeDownloadOk'))
    } catch { toast.error(t('c.error')) } finally { setBadgeRow(null) }
  }

  const load = useCallback(() => {
    api.view<{ data: OrgAccountRow[] }>('org_accounts', { institution_id: institutionId })
      .then((r) => setRows(r.data?.data || [])).catch(() => setRows([]))
  }, [institutionId])
  useEffect(() => { load() }, [load])

  const cohorts = [...new Set((rows || []).map((r) => r.cohort).filter(Boolean))]
  const filtered = (rows || []).filter((r) =>
    (cohortFilter === 'all' || (cohortFilter === '__none' ? !r.cohort : r.cohort === cohortFilter)) &&
    (!q || r.full_name.toLowerCase().includes(q.toLowerCase()) || r.email.toLowerCase().includes(q.toLowerCase())))

  const create = async () => {
    setBusy(true)
    try {
      const payload = mode === 'single'
        ? { action: 'create', institution_id: institutionId, name, email, cohort }
        : { action: 'bulk', institution_id: institutionId, emails_text: emailsText, cohort }
      const r = await fetch('/api/org-accounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const j = await r.json() as { error?: string; results?: OrgAccountResult[] }
      if (j.error) throw new Error(j.error)
      setLastResults(j.results || [])
      toast.success(t('orgAcc.createdToast'))
      setName(''); setEmail(''); setEmailsText('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const act = async (payload: Record<string, unknown>) => {
    try {
      await fetch('/api/org-accounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ institution_id: institutionId, ...payload }) })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).then(() => { setCopied(key); toast.success(t('c.copied')); setTimeout(() => setCopied(''), 1500) }).catch(() => { /* ignore */ })
  }

  if (rows === null) return <Loading />
  const students = rows.filter((r) => r.member_role === 'student')
  return (
    <Card className="py-0 carsai-card-glow" data-testid="org-student-accounts">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold flex items-center gap-2"><GraduationCap className="w-5 h-5 text-violet-500" /> {t('orgAcc.title')} ({students.length})</h3>
            <p className="text-sm text-muted-foreground mt-0.5">{t('orgAcc.sub')}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setBadges(true)} disabled={students.length === 0} data-testid="org-badges-open">
              <IdCard className="w-4 h-4 mr-1.5" /> {t('orgAcc.badges')}
            </Button>
            <Button size="sm" onClick={() => { setDialog(true); setLastResults(null) }} data-testid="org-acc-new">
              <GraduationCap className="w-4 h-4 mr-1.5" /> {t('orgAcc.new')}
            </Button>
          </div>
        </div>

        {students.length > 0 && (
          <>
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative flex-1 min-w-40">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} className="h-8 pl-8 text-sm" placeholder={t('col.searchPh')} />
              </div>
              <Select value={cohortFilter} onValueChange={setCohortFilter}>
                <SelectTrigger className="w-44 h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('orgAcc.allCohorts')}</SelectItem>
                  <SelectItem value="__none">{t('orgAcc.noCohort')}</SelectItem>
                  {cohorts.map((ch) => <SelectItem key={ch} value={ch}>{ch}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead><tr className="border-b bg-secondary/30 text-left">
                  <th className="px-3 py-2 font-medium">{t('c.name')}</th>
                  <th className="px-3 py-2 font-medium">{t('orgAcc.cohort')}</th>
                  <th className="px-3 py-2 font-medium">{t('mt.status')}</th>
                  <th className="px-3 py-2 font-medium text-right">{t('mt.actions')}</th>
                </tr></thead>
                <tbody>
                  {filtered.map((m) => (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="px-3 py-2">
                        <p className="font-medium">{m.full_name}</p>
                        <p className="text-[11px] text-muted-foreground">{m.email}</p>
                      </td>
                      <td className="px-3 py-2">
                        <Input defaultValue={m.cohort} className="h-7 w-28 text-xs" placeholder={t('orgAcc.noCohort')}
                          onBlur={(e) => { if ((e.target.value || '') !== (m.cohort || '')) void act({ action: 'set_cohort', id: m.id, cohort: e.target.value }) }} />
                      </td>
                      <td className="px-3 py-2">
                        {m.status === 'active'
                          ? <Badge className="bg-emerald-500/15 text-emerald-700 border-emerald-500/30" variant="outline">{t('orgAcc.active')}</Badge>
                          : <Badge variant="outline" className="text-amber-700 border-amber-500/30 bg-amber-500/10">{t('orgAcc.suspended')}</Badge>}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        {/* v2.147 (BJ): crachá do membro activo, sem abrir o diálogo */}
                        {m.status === 'active' && (
                          <Button size="sm" variant="ghost" className="h-7 text-xs text-orange-600" disabled={badgeRow === m.id}
                            onClick={() => void downloadRow(m)} aria-label={t('orgAcc.badgeDownload')} title={t('orgAcc.badgeDownload')} data-testid={`org-row-badge-${m.id}`}>
                            {badgeRow === m.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <IdCard className="w-3 h-3 mr-1" />}{t('orgAcc.badgeDownload')}
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="h-7 text-xs" title={m.status === 'active' ? t('orgAcc.suspend') : t('orgAcc.activate')}
                          onClick={() => void act({ action: 'set_status', id: m.id, status: m.status === 'active' ? 'pending' : 'active' })}>
                          {m.status === 'active' ? t('orgAcc.suspend') : t('orgAcc.activate')}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => void act({ action: 'resend_invite', id: m.id })}>{t('orgAcc.resend')}</Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-rose-500" onClick={() => void act({ action: 'delete', id: m.id })}>{t('c.delete')}</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* v2.56 (Y-3): desafio semanal entre turmas */}
        <CohortChallenge institutionId={institutionId} />

        <Dialog open={dialog} onOpenChange={setDialog}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{t('orgAcc.new')}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Tabs value={mode} onValueChange={(v) => setMode(v as 'single' | 'bulk')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="single">{t('orgAcc.single')}</TabsTrigger>
                  <TabsTrigger value="bulk">{t('orgAcc.bulk')}</TabsTrigger>
                </TabsList>
              </Tabs>
              {mode === 'single' ? (
                <div className="space-y-3">
                  <div className="space-y-1"><Label>{t('c.name')}</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ana Macuácua" /></div>
                  <div className="space-y-1"><Label>{t('c.email')}</Label><Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ana@exemplo.mz" dir="ltr" /></div>
                </div>
              ) : (
                <div className="space-y-1"><Label>{t('be.emails')}</Label>
                  <Textarea value={emailsText} onChange={(e) => setEmailsText(e.target.value)} rows={5} placeholder={'ana@exemplo.mz\njoao@exemplo.mz'} dir="ltr" />
                </div>
              )}
              <div className="space-y-1"><Label>{t('orgAcc.cohort')}</Label><Input value={cohort} onChange={(e) => setCohort(e.target.value)} placeholder={t('orgAcc.cohortPh')} /></div>
              <Button className="w-full" disabled={busy} onClick={create} data-testid="org-acc-create">
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <GraduationCap className="w-4 h-4 mr-1.5" />} {t('orgAcc.createBtn')}
              </Button>
              {lastResults && lastResults.length > 0 && (
                <div className="rounded-lg border p-3 space-y-2" data-testid="org-acc-results">
                  <p className="text-xs font-semibold">{t('orgAcc.results')}</p>
                  {lastResults.map((r, i) => (
                    <div key={`${r.email}-${i}`} className="text-xs border-b last:border-0 pb-2 last:pb-0">
                      <p className="font-medium">{r.name || r.email} — {r.status === 'created' ? t('orgAcc.rCreated') : r.status === 'member' ? t('orgAcc.rMember') : t('orgAcc.rFailed')}</p>
                      {r.status === 'failed' && r.detail && <p className="text-rose-600">{r.detail}</p>}
                      {r.temp_password && (
                        <p className="mt-1">{t('orgAcc.tempPass')}: <code className="font-mono bg-muted px-1 rounded">{r.temp_password}</code>
                          <Button size="sm" variant="ghost" className="h-5 ml-1 text-[10px]" onClick={() => copy(r.temp_password!, `pw-${i}`)}>{copied === `pw-${i}` ? '✓' : t('c.copy')}</Button>
                        </p>
                      )}
                      {r.setup_link && (
                        <Button size="sm" variant="ghost" className="h-5 mt-0.5 text-[10px] underline" onClick={() => copy(r.setup_link!, `lnk-${i}`)}>{copied === `lnk-${i}` ? '✓' : t('orgAcc.copyLink')}</Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* v2.143 (AX): crachás dos membros activos — modelo escolhido pelo admin */}
        <MemberIdCardsDialog open={badges} onOpenChange={setBadges} institution={institution}
          members={(rows || []).filter((r) => r.status === 'active').map((r) => ({
            id: r.id, full_name: r.full_name, email: r.email, member_role: r.member_role,
            cohort: r.cohort, avatar_base64: r.avatar_base64, joined_at: r.joined_at,
          }))} />
      </CardContent>
    </Card>
  )
}

/** lista de membros activos (via my_institution) */
function MembersList({ institutionId, onRemove }: { institutionId: string; onRemove?: (id: string) => void }) {
  const { t } = useI18n()
  const [rows, setRows] = useState<(InstitutionMember & { user_name: string; user_email: string; user_verified?: boolean })[] | null>(null)
  useEffect(() => {
    api.view<{ members: (InstitutionMember & { user_name: string; user_email: string; user_verified?: boolean })[] }>('my_institution')
      .then((r) => setRows(r.data?.members || [])).catch(() => setRows([]))
  }, [institutionId])
  if (!rows) return <Loading />
  if (rows.length === 0) return <Empty icon={Users} title={t('ins.noneYet')} />
  return (
    <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
      <table className="w-full text-sm">
        <thead><tr className="border-b bg-secondary/30 text-left">
          <th className="px-4 py-2.5 font-medium">{t('c.name')}</th>
          <th className="px-4 py-2.5 font-medium">{t('ins.role')}</th>
          <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
          {onRemove && <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>}
        </tr></thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id} className="border-b last:border-0">
              <td className="px-4 py-2.5">
                <p className="font-medium flex items-center gap-1.5">{m.user_name} {m.user_verified && <BadgeCheck className="w-3.5 h-3.5 text-sky-500" />}</p>
                <p className="text-[11px] text-muted-foreground">{m.user_email}</p>
              </td>
              <td className="px-4 py-2.5">{m.member_role === 'owner' ? <Badge variant="secondary">{t('ins.owner')}</Badge> : <Badge variant="outline">{t('ins.roleInstructor')}</Badge>}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{m.joined_at ? fmtDate(m.joined_at) : '—'}</td>
              {onRemove && (
                <td className="px-4 py-2.5 text-right">
                  {m.member_role !== 'owner' && (
                    <Button size="sm" variant="outline" className="h-8 text-rose-500" onClick={() => onRemove(m.id)}><X className="w-3.5 h-3.5 mr-1" />{t('ins.remove')}</Button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </CardContent></Card>
  )
}

// ─── Cursos dos membros ──────────────────────────────────────────
export function OrganisationCourses() {
  const { t } = useI18n()
  const [rows, setRows] = useState<OrgCourse[] | null>(null)
  const [q, setQ] = useState('')
  const [st, setSt] = useState('all')
  useEffect(() => {
    api.view<OrgCourse[]>('org_courses').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  if (!rows) return <Loading />
  const filtered = rows
    .filter((c) => (st === 'all' || c.status === st))
    .filter((c) => !q || c.title.toLowerCase().includes(q.toLowerCase()) || c.instructor_name.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="org-courses">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><BookOpen className="w-6 h-6 text-sky-500" /> {t('org.coursesTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.coursesSub')}</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9" />
        </div>
        <Select value={st} onValueChange={setSt}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('shop.all')}</SelectItem>
            <SelectItem value="published">{t('ins.stPublished')}</SelectItem>
            <SelectItem value="pending">{t('ins.stPending')}</SelectItem>
            <SelectItem value="draft">{t('ins.stDraft')}</SelectItem>
            <SelectItem value="rejected">{t('ins.stRejected')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? <Empty icon={BookOpen} title={t('org.noneYet')} /> : (
        <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-48">{t('tl.course')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.instructor')}</th>
              <th className="px-4 py-2.5 font-medium">{t('n.students')}</th>
              <th className="px-4 py-2.5 font-medium">{t('n.lessons')}</th>
              <th className="px-4 py-2.5 font-medium">{t('c.price')}</th>
              <th className="px-4 py-2.5 font-medium">{t('c.status')}</th>
            </tr></thead>
            <tbody>
              {filtered.map((c) => {
                const s = COURSE_ST[c.status] || COURSE_ST.draft
                return (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium">{c.title}</td>
                    <td className="px-4 py-2.5">{c.instructor_name} <VerifiedBadge verified={c.instructor_verified} /></td>
                    <td className="px-4 py-2.5">{c.students}</td>
                    <td className="px-4 py-2.5">{c.lessons}</td>
                    <td className="px-4 py-2.5">{Number(c.price) > 0 ? fmtMoney(c.price, c.currency) : t('cr.free')}</td>
                    <td className="px-4 py-2.5"><Badge className={`text-[10px] ${s.cls}`}>{t(s.key)}</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Aulas (auditoria curricular) ────────────────────────────────
export function OrganisationLessons() {
  const { t } = useI18n()
  const [rows, setRows] = useState<OrgLesson[] | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => {
    api.view<OrgLesson[]>('org_lessons').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  if (!rows) return <Loading />
  const filtered = rows.filter((l) => !q || l.title.toLowerCase().includes(q.toLowerCase()) || l.course_title.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="org-lessons">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ListVideo className="w-6 h-6 text-indigo-500" /> {t('org.lessonsTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.lessonsSub')}</p>
      </div>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9" />
      </div>
      {filtered.length === 0 ? <Empty icon={ListVideo} title={t('org.noneYet')} /> : (
        <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-44">{t('ls.title')}</th>
              <th className="px-4 py-2.5 font-medium min-w-36">{t('tl.course')}</th>
              <th className="px-4 py-2.5 font-medium">{t('ls.kind')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
            </tr></thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="px-4 py-2.5 font-medium">{l.title}{l.is_free_preview && <Badge variant="secondary" className="ml-2 text-[9px]">{t('ls.freePreview')}</Badge>}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{l.course_title}</td>
                  <td className="px-4 py-2.5">{l.kind}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{fmtDate(l.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Auditoria de actividade ─────────────────────────────────────
export function OrganisationAudits() {
  const { t } = useI18n()
  const [rows, setRows] = useState<OrgActivity[] | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => {
    api.view<OrgActivity[]>('org_activity').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  if (!rows) return <Loading />
  const filtered = rows.filter((l) => !q || (l.action || '').toLowerCase().includes(q.toLowerCase()) || (l.user_name || '').toLowerCase().includes(q.toLowerCase()) || (l.details || '').toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="org-audits">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ScrollText className="w-6 h-6 text-rose-500" /> {t('org.auditsTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.auditsSub')}</p>
      </div>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9" />
      </div>
      {filtered.length === 0 ? <Empty icon={ScrollText} title={t('org.noneYet')} /> : (
        <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
              <th className="px-4 py-2.5 font-medium">{t('ky.submittedBy')}</th>
              <th className="px-4 py-2.5 font-medium">{t('org.action')}</th>
              <th className="px-4 py-2.5 font-medium min-w-48">{t('org.details')}</th>
            </tr></thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">{fmtDate(l.created_at)}</td>
                  <td className="px-4 py-2.5 font-medium">{l.user_name || '—'}</td>
                  <td className="px-4 py-2.5"><Badge variant="outline" className="font-mono text-[10px]">{l.action}</Badge></td>
                  <td className="px-4 py-2.5 text-muted-foreground">{l.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Comunicação e notificações ──────────────────────────────────
export function OrganisationCommunication() {
  const { t } = useI18n()
  const [people, setPeople] = useState<OrgPeople | null>(null)
  const [tab, setTab] = useState<'members' | 'students'>('members')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.view<OrgPeople>('org_people').then((r) => setPeople(r.data || null)).catch(() => setPeople(null))
  }, [])
  useEffect(() => { load() }, [load])

  if (!people) return <Loading />
  const list = tab === 'members' ? people.members : people.students

  const send = async (userId: string, userName: string) => {
    if (!title.trim() || !body.trim()) return toast.error(t('org.needTitleBody'))
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'notifications', payload: { user_id: userId, title: title.trim(), message: body.trim(), type: 'info', link: '' } })
      toast.success(t('org.sentTo').replace('{name}', userName))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const sendAll = async () => {
    if (!title.trim() || !body.trim()) return toast.error(t('org.needTitleBody'))
    if (!(await askConfirm({ message: t('org.confirmAll').replace('{n}', String(list.length)) }))) return
    setBusy(true)
    let ok = 0, fail = 0
    for (const p of list) {
      try {
        await api.data({ op: 'insert', table: 'notifications', payload: { user_id: p.id, title: title.trim(), message: body.trim(), type: 'info', link: '' } })
        ok++
      } catch { fail++ }
    }
    toast.success(t('org.sentAll').replace('{ok}', String(ok)).replace('{fail}', String(fail)))
    setBusy(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="org-communication">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Megaphone className="w-6 h-6 text-amber-500" /> {t('org.commTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.commSub')}</p>
      </div>

      <Card className="py-0 carsai-card-glow"><CardContent className="p-5 space-y-3">
        <h3 className="font-semibold">{t('org.newMessage')}</h3>
        <div><Label>{t('n.title')} *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1" /></div>
        <div><Label>{t('c.message')} *</Label><Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="mt-1" /></div>
      </CardContent></Card>

      <Tabs value={tab} onValueChange={(v) => setTab(v as 'members' | 'students')}>
        <TabsList>
          <TabsTrigger value="members">{t('org.tabMembers')} ({people.members.length})</TabsTrigger>
          <TabsTrigger value="students">{t('org.tabStudents')} ({people.students.length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          {list.length === 0 ? <Empty icon={Users} title={t('org.noneYet')} /> : (
            <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
              <table className="w-full text-sm">
                <thead><tr className="border-b bg-secondary/30 text-left">
                  <th className="px-4 py-2.5 font-medium">{t('c.name')}</th>
                  <th className="px-4 py-2.5 font-medium">{tab === 'students' ? t('org.coursesCount') : t('ins.role')}</th>
                  <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
                </tr></thead>
                <tbody>
                  {list.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5">
                        <p className="font-medium">{p.name || p.email}</p>
                        <p className="text-[11px] text-muted-foreground">{p.email}</p>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{tab === 'students' ? `${p.courses}` : p.member_role === 'owner' ? t('ins.owner') : t('ins.roleInstructor')}</td>
                      <td className="px-4 py-2.5 text-right">
                        <Button size="sm" variant="outline" className="h-8" disabled={busy} onClick={() => void send(p.id, p.name || p.email)}>
                          <Send className="w-3.5 h-3.5 mr-1" />{t('org.send')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent></Card>
          )}
          {list.length > 0 && (
            <Button className="mt-4 w-full sm:w-auto" disabled={busy} onClick={() => void sendAll()}>
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Send className="w-4 h-4 mr-1.5" />}
              {t('org.sendAll')} ({list.length})
            </Button>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ─── Receitas da instituição ─────────────────────────────────────
export function OrganisationEarnings() {
  const { t } = useI18n()
  const [rows, setRows] = useState<EarningEntry[] | null>(null)
  useEffect(() => {
    api.view<EarningEntry[]>('org_earnings').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  if (!rows) return <Loading />
  const sum = (k: 'platform_amount' | 'institution_amount' | 'instructor_amount') => rows.reduce((s, r) => s + Number(r[k] || 0), 0)
  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="org-earnings">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Wallet className="w-6 h-6 text-amber-500" /> {t('org.earningsTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.earningsSub')}</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card className="py-0 carsai-card-glow"><CardContent className="p-4 flex items-center gap-3"><Percent className="w-7 h-7 text-emerald-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('platform_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.platform')}</p></div></CardContent></Card>
        <Card className="py-0 carsai-card-glow"><CardContent className="p-4 flex items-center gap-3"><Building2 className="w-7 h-7 text-violet-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('institution_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.institution')}</p></div></CardContent></Card>
        <Card className="py-0 carsai-card-glow carsai-pattern-bg"><CardContent className="p-4 flex items-center gap-3"><Wallet className="w-7 h-7 text-amber-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('instructor_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.instructor')}</p></div></CardContent></Card>
      </div>
      {rows.length === 0 ? <Empty icon={Wallet} title={t('cm.noEntries')} /> : (
        <Card className="py-0 overflow-x-auto carsai-card-glow"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-36">{t('cm.item')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.kind')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.instructor')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.gross')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.institution')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="px-4 py-2.5 font-medium">{r.course_title || r.material_title || '—'}</td>
                  <td className="px-4 py-2.5">{r.kind === 'course' ? t('cm.kindCourse') : t('cm.kindMaterial')}</td>
                  <td className="px-4 py-2.5">{r.instructor_name}</td>
                  <td className="px-4 py-2.5">{fmtMoney(r.gross_amount, r.currency)}</td>
                  <td className="px-4 py-2.5 text-violet-600 font-medium">{fmtMoney(r.institution_amount, r.currency)} <span className="text-[10px] text-muted-foreground">({r.institution_pct}%)</span></td>
                  <td className="px-4 py-2.5 text-muted-foreground">{fmtDate(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Definições da instituição ───────────────────────────────────
export function OrganisationSettings() {
  const { t } = useI18n()
  const { data, reload } = useOrgOverview()
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState<{ name: string; description: string; website: string; contact_email: string; logo_base64: string | null } | null>(null)

  useEffect(() => {
    if (data && !form) {
      setForm({
        name: data.institution.name || '',
        description: data.institution.description || '',
        website: data.institution.website || '',
        contact_email: data.institution.contact_email || '',
        logo_base64: (data.institution as Institution).logo_base64 || null,
      })
    }
  }, [data, form])

  if (data === null || !form) return <Loading />
  if (!data) return <OrgEmpty isAdmin={false} />
  if (!data.isOwner) return <div className="max-w-xl mx-auto py-12 text-center text-sm text-muted-foreground">{t('org.ownerOnly')}</div>

  const save = async () => {
    if (!form.name.trim()) return toast.error(t('ins.needName'))
    setBusy(true)
    try {
      await api.data({
        op: 'update', table: 'institutions',
        filters: [{ op: 'eq', col: 'id', val: data.institution.id }],
        payload: { name: form.name.trim(), description: form.description, website: form.website, contact_email: form.contact_email, logo_base64: form.logo_base64 },
      })
      toast.success(t('c.saved'))
      reload()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6" data-testid="org-settings">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="w-6 h-6 text-teal-500" /> {t('org.settingsTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('org.settingsSub')}</p>
      </div>
      <Card className="py-0 carsai-card-glow"><CardContent className="p-5 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-secondary/60 flex items-center justify-center overflow-hidden shrink-0">
            {form.logo_base64
              ? <B64Image src={form.logo_base64} alt={form.name} className="w-full h-full object-cover" seed="org" />
              : <Building2 className="w-7 h-7 text-violet-500" />}
          </div>
          <div className="flex-1">
            <Label>{t('ins.logo')}</Label>
            <Input type="file" accept="image/*" className="mt-1" onChange={async (e) => {
              const f = e.target.files?.[0]
              if (!f) return
              if (f.size > 2 * 1024 * 1024) return toast.error(t('mt.fileTooBig'))
              const { fileToBase64 } = await import('@/lib/client')
              setForm({ ...form, logo_base64: await fileToBase64(f) })
            }} />
          </div>
        </div>
        <div><Label>{t('ins.name')} *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
        <div><Label>{t('ins.desc')}</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label>{t('ins.website')}</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
          <div><Label>{t('ins.email')}</Label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="mt-1" dir="ltr" /></div>
        </div>
        <Button onClick={() => void save()} disabled={busy} data-testid="org-settings-save">
          {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Pencil className="w-4 h-4 mr-1.5" />} {t('c.save')}
        </Button>
      </CardContent></Card>
    </div>
  )
}

// ─── NAV da área ─────────────────────────────────────────────────
// v2.145 (BB): itens AGRUPADOS por categoria
// v2.158 (DB): ORGANISATION_NAV mudou para src/components/views/nav-config.tsx — o app-root
// importa-a daí para NÃO puxar este módulo para o bundle inicial.
