// Carsai LMS — Gamificação do estudante (v2.8): pontos, desafios e leaderboard
// v2.43: as medalhas saíram daqui para a página dedicada "Conquistas"
// (AchievementsPage — também usada pela área do formador)
// v3.2 «SELO & ARCO»: números-herói em serif, banda de tinta para a constância,
// classificação pautada com medalhas desenhadas — o boletim de mérito da casa.
'use client'
import React, { useEffect, useState } from 'react'
import {
  Trophy, Star, Award, Crown, Gem, PlayCircle, HelpCircle, GraduationCap,
  Medal, Sparkles, BookOpen, FileQuestion, Flag, TicketCheck, MessageSquareHeart, ShieldCheck, Flame, Target, ArrowRight, ExternalLink, Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtDate } from '@/lib/client'
import { Loading, Empty, StatCard, B64Image, TagChip, BADGE_ICONS, BadgeIcon, badgeShapeStyle } from '@/components/lms/shared'
// v3.1: Reveal3D — entradas em grupo (choreograph: um entrance por contentor,
// stagger curto e NÃO uniforme; listas funcionais ficam estáticas)
import { Reveal3D, CountUp } from '@/components/motion'
// v2.42.1: BADGE_ICONS movido para shared.tsx — fonte única usada também no
// perfil (CollectionsSection) e no perfil público, que antes mostravam o
// nome cru do ícone ('star …') em vez do ícone.

const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  lesson: PlayCircle, quiz: FileQuestion, enrollment: Flag,
  course: GraduationCap, certificate: Award, review: MessageSquareHeart, manual: Star, streak: Flame, challenge: Target,
}

interface LeaderRow {
  user_id: string; points: number; full_name: string
  avatar_base64?: string | null
  streak?: number
  is_vip?: boolean
  tag?: { name: string; icon: string; color_from: string; color_to: string } | null
  frame?: { color_from: string; color_to: string } | null
  badges: ({ name: string; icon: string } | null)[]
}
interface MyGamification {
  points: number; rank: number; total_ranked: number
  streak: { current: number; longest: number; last: string | null }
  badges: { id: string; code: string; name: string; description: string; icon: string; points_required: number; auto_award: boolean; shape?: string | null; awarded_at: string }[]
  all_badges: { id: string; code: string; name: string; description: string; icon: string; points_required: number; auto_award: boolean; shape?: string | null }[]
  recent: { action: string; ref_id: string | null; points: number; created_at: string }[]
}

interface WeeklyChallenges {
  week_start: string; resets_at: string
  challenges: { id: string; action: string; target: number; reward: number; progress: number; completed: boolean; claimed: boolean }[]
}

const CHALLENGE_LABEL: Record<string, string> = {
  lessons_3: 'ch.lessons3', lessons_5: 'ch.lessons5', quizzes_2: 'ch.quizzes2',
}

export function GamificationPage() {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const [mine, setMine] = useState<MyGamification | null>(null)
  const [board, setBoard] = useState<LeaderRow[]>([])
  const [chal, setChal] = useState<WeeklyChallenges | null>(null)

  useEffect(() => {
    if (!profile) return
    api.view<MyGamification>('my_gamification').then((r) => setMine(r.data)).catch(() => setMine({
      points: 0, rank: 0, total_ranked: 0, streak: { current: 0, longest: 0, last: null }, badges: [], all_badges: [], recent: [],
    }))
    api.view<LeaderRow[]>('leaderboard').then((r) => setBoard(r.data || [])).catch(() => setBoard([]))
    api.view<WeeklyChallenges>('my_challenges').then((r) => setChal(r.data)).catch(() => setChal(null))
  }, [profile])

  if (!profile) return <Empty title="Sessão necessária" />
  if (!mine) return <Loading />

  const earnedIds = new Set(mine.badges.map((b) => b.code))
  const streak = mine.streak || { current: 0, longest: 0, last: null }
  const actionLabel: Record<string, string> = {
    lesson: t('gm.actLesson'), quiz: t('gm.actQuiz'), enrollment: t('gm.actEnrollment'),
    course: t('gm.actCourse'), certificate: t('gm.actCertificate'), review: t('gm.actReview'),
    manual: t('gm.actManual'), streak: t('gm.actStreak'), challenge: t('gm.actChallenge'),
  }

  return (
    <div className="carsai-page-in max-w-6xl mx-auto space-y-8" data-testid="gamification">
      <div>
        <p className="eyebrow">Carsai LMS · Mérito</p>
        <h1 className="carsai-h2 mt-2 flex items-center gap-3">
          <span className="seal w-10 h-10 shrink-0"><Trophy className="w-5 h-5" /></span>
          {t('gm.title')}
        </h1>
        <p className="text-muted-foreground mt-2">{t('gm.subtitle')}</p>
      </div>

      {/* Os meus números — v3.1: CountUp nos números REAIS + entrada em grupo
          (delays não uniformes, decrescentes = orgânico; total < 300ms) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Reveal3D preset="rise" delay={0}><StatCard icon={Star} label={t('gm.myPoints')} value={mine.points} tone="amber" animate /></Reveal3D>
        <Reveal3D preset="rise" delay={55}><StatCard icon={Trophy} label={t('gm.myRank')} value={mine.rank} tone="primary" animate prefix="#" /></Reveal3D>
        <Reveal3D preset="rise" delay={95}><StatCard icon={Medal} label={t('gm.myBadges')} value={mine.badges.length} tone="violet" animate /></Reveal3D>
        <Reveal3D preset="rise" delay={125}><StatCard icon={Flame} label={t('gm.myStreak')} value={streak.current} tone="red" animate /></Reveal3D>
      </div>

      {/* v2.9: Streak — banda de TINTA da constância (entrada única do bloco) */}
      <Reveal3D preset="rise">
      <div className="ink-band p-5 flex flex-wrap items-center gap-4 text-[color:var(--ink-text)]">
        <div className="w-12 h-12 rounded-full bg-white/5 border border-white/15 flex items-center justify-center shrink-0">
          <Flame className="w-6 h-6 text-[color:var(--gold)]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{t('gm.streakTitle', String(streak.current))}</p>
          <p className="text-sm text-[color:var(--ink-muted)]">{t('gm.streakSub')}</p>
        </div>
        <div className="flex gap-5 text-center">
          <div><p className="stat-num text-2xl text-[color:var(--gold)]"><CountUp value={streak.current} /></p><p className="text-xs text-[color:var(--ink-muted)]">{t('gm.streakCurrent')}</p></div>
          <div><p className="stat-num text-2xl"><CountUp value={streak.longest} /></p><p className="text-xs text-[color:var(--ink-muted)]">{t('gm.streakLongest')}</p></div>
        </div>
      </div>
      </Reveal3D>

      {/* v2.10: Desafios da semana — entrada única do bloco (os 3 cartões chegam juntos) */}
      <Reveal3D preset="rise">
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="carsai-h2 text-lg flex items-center gap-2"><Target className="w-5 h-5 text-primary" /> {t('ch.title')}</h2>
          {chal?.resets_at && <span className="carsai-pill tnum">{t('ch.resets')} {new Date(chal.resets_at).toLocaleDateString('pt-PT')}</span>}
        </div>
        {!chal ? (
          <Empty icon={Target} title={t('c.noData')} />
        ) : (
          <div className="grid sm:grid-cols-3 gap-4">
            {chal.challenges.map((d) => {
              const Icon = ACTION_ICONS[d.action] || Target
              const pct = Math.round((d.progress / d.target) * 100)
              return (
                <div key={d.id} className={`carsai-surface p-4 space-y-2.5 ${d.claimed ? 'border-emerald-500/40 bg-emerald-500/5' : d.completed ? 'border-[color:var(--gold)]/50 bg-[color:var(--gold)]/10' : ''}`} data-testid={`challenge-${d.id}`}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[color:var(--primary)]/10 text-[color:var(--primary)] flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <p className="font-medium text-sm flex-1 leading-snug">{t(CHALLENGE_LABEL[d.id] || 'ch.lessons3')}</p>
                    <span className="stat-num text-sm text-primary shrink-0 tnum">+{d.reward}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${d.claimed ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center justify-between tnum">
                    <span>{d.progress}/{d.target}</span>
                    <span className={d.claimed ? 'text-emerald-600 font-medium' : d.completed ? 'text-[color:var(--gold)] font-medium' : ''}>
                      {d.claimed ? t('ch.claimed') : d.completed ? t('ch.done') : t('ch.inProgress')}
                    </span>
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
      </Reveal3D>

      {/* Como ganhar pontos */}
      <Reveal3D preset="rise">
      <div className="paper-card p-5 space-y-3">
        <h2 className="eyebrow">{t('gm.howTo')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center text-sm">
          {([
            ['lesson', 'gm.actLesson', 'gm.ptLesson'], ['quiz', 'gm.actQuiz', 'gm.ptQuiz'],
            ['enrollment', 'gm.actEnrollment', 'gm.ptEnrollment'], ['course', 'gm.actCourse', 'gm.ptCourse'],
            ['certificate', 'gm.actCertificate', 'gm.ptCertificate'], ['review', 'gm.actReview', 'gm.ptReview'],
          ] as const).map(([k, label, pts]) => {
            const Icon = ACTION_ICONS[k] || Star
            return (
              <div key={k} className="rounded-xl border bg-background p-3 space-y-1">
                <Icon className="w-5 h-5 mx-auto text-primary" />
                <p className="font-medium text-xs leading-tight">{t(label)}</p>
                <p className="text-primary font-bold text-sm tnum">+{t(pts)}</p>
              </div>
            )
          })}
        </div>
      </div>
      </Reveal3D>

      {/* Medalhas — movidas para a página dedicada "Conquistas" (v2.43,
          Requisito: "ao invés de empilhar tudo na classificação") */}
      <div className="carsai-surface flex items-center justify-between flex-wrap gap-2 px-4 py-3">
        <p className="text-sm text-muted-foreground flex items-center gap-2"><Medal className="w-4 h-4 text-[color:var(--gold)]" /> {t('gm.badgesMoved')}</p>
        <Button size="sm" className="rounded-full" onClick={() => navigate('student/achievements')} data-testid="goto-achievements">{t('n.achievements')} <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
      </div>

      {/* Actividade recente */}
      {mine.recent.length > 0 && (
        <div className="space-y-3">
          <h2 className="carsai-h2 text-lg">{t('gm.recent')}</h2>
          <div className="carsai-panel divide-y overflow-hidden">
            {mine.recent.map((r, i) => {
              const Icon = ACTION_ICONS[r.action] || Star
              return (
                <div key={i} className="flex items-center gap-3 p-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-[color:var(--primary)]/10 text-[color:var(--primary)] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="flex-1">{actionLabel[r.action] || r.action}</span>
                  <span className="text-xs text-muted-foreground">{fmtDate(r.created_at)}</span>
                  <span className="font-semibold text-emerald-600 tnum">+{r.points}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="space-y-3">
        <h2 className="carsai-h2 text-lg">{t('gm.boardTitle')}</h2>
        {board.length === 0 ? (
          <Empty icon={Trophy} title={t('gm.boardEmpty')} />
        ) : (
          <div className="carsai-panel divide-y overflow-hidden">
            {board.map((r, i) => {
              const isMe = r.user_id === profile.id
              return (
                <div key={r.user_id} className={`flex items-center gap-3 p-3 text-sm ${isMe ? 'bg-[color:var(--primary)]/10' : ''}`}>
                  <span className="w-8 flex justify-center">
                    {i === 0 ? <Medal className="w-5 h-5 text-[color:var(--gold)]" aria-label="1" />
                      : i === 1 ? <Medal className="w-5 h-5 text-slate-400" aria-label="2" />
                      : i === 2 ? <Medal className="w-5 h-5 text-[color:var(--primary)]" aria-label="3" />
                      : <span className="font-bold text-muted-foreground tnum">#{i + 1}</span>}
                  </span>
                  {/* v2.18: moldura equipada da loja (anel com gradiente) — conteúdo do utilizador */}
                  <span
                    className="w-11 h-11 rounded-full shrink-0 inline-flex items-center justify-center p-[2.5px]"
                    style={r.frame ? { background: `linear-gradient(135deg, ${r.frame.color_from}, ${r.frame.color_to})` } : undefined}
                  >
                    <span className="w-full h-full rounded-full bg-background p-[1.5px] inline-flex">
                      <span className="w-full h-full rounded-full overflow-hidden bg-primary text-[color:var(--primary-foreground)] font-bold flex items-center justify-center uppercase">
                        {r.avatar_base64
                          ? <B64Image src={r.avatar_base64} alt={r.full_name} seed={r.user_id} className="w-full h-full object-cover" />
                          : r.full_name.charAt(0)}
                      </span>
                    </span>
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate flex items-center gap-1.5">
                      <span className="truncate">{r.full_name}{isMe && <span className="text-primary"> · {t('gm.you')}</span>}</span>
                      {/* v2.18: tag equipada + VIP */}
                      {r.tag && <TagChip tag={r.tag} />}
                      {r.is_vip && <span className="shrink-0 rounded-full bg-[color:var(--gold)] px-1.5 py-0.5 text-[9px] font-bold text-[color:var(--ink)]">VIP</span>}
                      {!!r.streak && <span className="text-xs font-normal shrink-0 inline-flex items-center gap-0.5 text-[color:var(--primary)]" title={t('gm.myStreak')}><Flame className="w-3 h-3" />{r.streak}</span>}
                    </p>
                    {r.badges.length > 0 && (
                      <p className="text-xs text-muted-foreground truncate flex items-center gap-1"><Medal className="w-3 h-3 shrink-0" /> {r.badges.map((b) => b?.name).filter(Boolean).join(', ')}</p>
                    )}
                  </div>
                  <span className="font-bold text-primary tnum">{r.points} <span className="text-xs font-normal text-muted-foreground">{t('gm.pts')}</span></span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" /> {t('gm.antiCheat')}
      </p>
    </div>
  )
}

// ─── v2.43: Página dedicada de CONQUISTAS (estudante E formador) ───
// Requisito: "página de conquistas na parte de instructor e estudantes,
// ao invés de empilhar tudo na classificação ou perfil". Mostra TODAS as
// medalhas do catálogo (ganhas e bloqueadas, com ícone e forma reais),
// pontos/ranking/streak e resumo de actividade.
export function AchievementsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [mine, setMine] = useState<MyGamification | null>(null)
  // v2.47 (lote R): filtro do catálogo — todas / conquistadas / bloqueadas
  const [tab, setTab] = useState<'all' | 'earned' | 'locked'>('all')

  useEffect(() => {
    if (!profile) return
    api.view<MyGamification>('my_gamification').then((r) => setMine(r.data)).catch(() => setMine({
      points: 0, rank: 0, total_ranked: 0, streak: { current: 0, longest: 0, last: null }, badges: [], all_badges: [], recent: [],
    }))
  }, [profile])

  if (!profile) return <Empty title="Sessão necessária" />
  if (!mine) return <Loading />
  const earnedIds = new Set(mine.badges.map((b) => b.code))
  const streak = mine.streak || { current: 0, longest: 0, last: null }
  const pct = mine.all_badges.length ? Math.round((mine.badges.length / mine.all_badges.length) * 100) : 0

  return (
    <div className="carsai-page-in max-w-6xl mx-auto space-y-8" data-testid="achievements">
      <div>
        <p className="eyebrow">Carsai LMS · Colecção</p>
        <h1 className="carsai-h2 mt-2 flex items-center gap-3">
          <span className="seal w-10 h-10 shrink-0"><Medal className="w-5 h-5" /></span>
          {t('ac.title')}
        </h1>
        <p className="text-muted-foreground mt-2">{t('ac.subtitle')}</p>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Star} label={t('gm.myPoints')} value={mine.points} tone="amber" />
        <StatCard icon={Trophy} label={t('gm.myRank')} value={`#${mine.rank}`} tone="primary" />
        <StatCard icon={Medal} label={t('gm.myBadges')} value={`${mine.badges.length}/${mine.all_badges.length}`} tone="violet" />
        <StatCard icon={Flame} label={t('gm.myStreak')} value={streak.current} tone="red" />
      </div>

      {/* Progresso de colecção */}
      <div className="carsai-surface border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10 p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="font-semibold">{t('ac.collection')}</p>
          <span className="stat-num text-sm text-[color:var(--gold)] tnum">{pct}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full bg-[color:var(--gold)] transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs text-muted-foreground">{t('ac.collectionHint')}</p>
      </div>

      {/* v2.51 — B-3: pódio mensal por categoria (top 3 do último mês fechado) */}
      <CategoryPodium />

      {/* Catálogo completo — v2.47: filtros (todas/conquistadas/bloqueadas) com contagem */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="carsai-h2 text-lg">{t('ac.allBadges')}</h2>
          <div className="flex flex-wrap gap-1.5" data-testid="achv-tabs">
            {([
              { k: 'all', label: `${t('shop.all')} (${mine.all_badges.length})` },
              { k: 'earned', label: `${t('gm.earned')} (${mine.badges.length})` },
              { k: 'locked', label: `${t('gm.locked')} (${Math.max(0, mine.all_badges.length - mine.badges.length)})` },
            ] as const).map(({ k, label }) => (
              <button key={k} onClick={() => setTab(k)}
                className={`text-xs px-3.5 py-1.5 h-9 rounded-full border transition-colors ${tab === k ? 'border-[color:var(--primary)] bg-[color:var(--primary)]/10 text-[color:var(--primary)] font-semibold' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {(!mine.all_badges || mine.all_badges.length === 0) ? (
          <Empty icon={Medal} title={t('c.noData')} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...mine.all_badges]
              .filter((b) => tab === 'all' || (tab === 'earned' ? earnedIds.has(b.code) : !earnedIds.has(b.code)))
              .sort((a, b) => Number(earnedIds.has(b.code)) - Number(earnedIds.has(a.code)))
              .map((b) => {
                const earned = earnedIds.has(b.code)
                const shape = badgeShapeStyle(b.shape || 'circle')
                return (
                  <div key={b.id} className={`carsai-surface p-4 text-center space-y-2 ${earned ? 'border-[color:var(--gold)]/60 bg-[color:var(--gold)]/10' : 'opacity-60'}`} data-testid={`achv-${b.code}`}>
                    <div
                      className={`w-12 h-12 mx-auto flex items-center justify-center ${earned ? 'bg-[color:var(--gold)] text-[color:var(--ink)]' : 'bg-muted text-muted-foreground'}`}
                      style={shape}
                    >
                      <BadgeIcon icon={b.icon} className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-sm leading-tight">{b.name}</p>
                    {b.description && <p className="text-xs text-muted-foreground leading-snug">{b.description}</p>}
                    <p className="text-xs font-medium inline-flex items-center gap-1">
                      {earned
                        ? <span className="text-[color:var(--gold)] inline-flex items-center gap-1"><Check className="w-3 h-3" /> {t('gm.earned')}</span>
                        : b.points_required > 0
                          ? <span className="text-muted-foreground">{t('gm.requires')} {b.points_required}</span>
                          : <span className="text-muted-foreground">{t('gm.locked')}</span>}
                    </p>
                  </div>
                )
              })}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── v2.51 — B-3: pódio mensal por categoria ────────────────────
// Top 3 de cada categoria de cursos no último mês fechado (calculado pelo
// cron category-champions ou pelo botão manual do admin). Mostra medalhas
// de ouro/prata/bronze por categoria, com selector de período histórico.
interface ChampRow {
  id: string; period_ym: string; category_id: string; user_id: string
  rank: number; points: number; lessons_done: number; courses_done: number
  user_name: string; user_avatar: string | null
  category_name: string; category_icon: string
}
const MEDAL_CLS = (rank: number) => (rank === 1 ? 'text-[color:var(--gold)]' : rank === 2 ? 'text-slate-400' : 'text-[color:var(--primary)]')

function CategoryPodium() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<ChampRow[] | null>(null)
  const [periods, setPeriods] = useState<string[]>([])
  const [period, setPeriod] = useState('')

  useEffect(() => {
    // v2.98: FIX duplo-embrulho — «api.view» já devolve o CORPO { data, periods };
    // «r.data.data» era undefined e o pódio ficava sempre escondido
    api.view<{ data: ChampRow[]; periods: string[] }>('category_champions')
      .then((res) => {
        const body = res as unknown as { data?: ChampRow[] | { data?: ChampRow[] }; periods?: string[] }
        const d = body?.data
        const rows = Array.isArray(d) ? d : Array.isArray((d as { data?: ChampRow[] } | undefined)?.data) ? (d as { data: ChampRow[] }).data : []
        const periods = body?.periods || (d as { periods?: string[] } | undefined)?.periods || []
        setPeriods(periods)
        setPeriod(periods[0] || '')
        setRows(rows)
      })
      .catch(() => setRows([]))
  }, [])

  if (rows === null) return <Loading />
  if (rows.length === 0) return null // sem pódios fechados ainda — secção escondida
  const byCat = new Map<string, ChampRow[]>()
  for (const r of rows) {
    if (!byCat.has(r.category_name)) byCat.set(r.category_name, [])
    byCat.get(r.category_name)!.push(r)
  }
  return (
    <div className="space-y-3" data-testid="category-podium">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="carsai-h2 text-lg flex items-center gap-2"><Crown className="w-5 h-5 text-[color:var(--gold)]" /> {t('pod.title')}</h2>
        {periods.length > 1 && (
          <select value={period} onChange={(e) => setPeriod(e.target.value)}
            className="text-xs rounded-full border bg-card px-3 py-1.5 outline-none focus:border-primary/50" data-testid="podium-period">
            {/* v2.56 (Y-2): períodos anuais ('2026') ficam com o sufixo "ano" */}
            {periods.map((p) => <option key={p} value={p}>{/^\d{4}$/.test(p) ? `${p} · ${t('pod.year')}` : p}</option>)}
          </select>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{t('pod.hint')}</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...byCat.entries()].filter(([name]) => rows.some((r) => r.category_name === name && r.period_ym === period)).map(([catName, list]) => (
          <div key={catName} className="carsai-surface carsai-surface-hover p-4 space-y-2.5" data-testid={`podium-${catName}`}>
            <p className="font-semibold text-sm flex items-center gap-1.5"><Star className="w-4 h-4 text-primary" /> {catName}</p>
            {list
              .filter((r) => r.period_ym === period)
              .sort((a, b) => a.rank - b.rank)
              .map((r) => (
                <div key={r.id} className="flex items-center gap-2 text-sm">
                  <Medal className={`w-4 h-4 shrink-0 ${MEDAL_CLS(r.rank)}`} aria-label={String(r.rank)} />
                  {r.user_avatar
                    ? <B64Image src={r.user_avatar} alt={r.user_name} className="w-6 h-6 rounded-full object-cover" />
                    : <span className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold">{(r.user_name || '?').slice(0, 1).toUpperCase()}</span>}
                  <span className="truncate flex-1 font-medium">{r.user_name}</span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap tnum">{r.points} {t('gm.ptsShort')}</span>
                </div>
              ))}
            {/* v2.60 (O-3): ligação ao histórico público com a categoria pré-seleccionada */}
            {list[0]?.category_id && (
              <button onClick={() => navigate('ranking', { cat: list[0].category_id })}
                className="carsai-underline flex items-center gap-1 pt-1 text-[11px] text-primary"
                data-testid="podium-history-link">
                <ExternalLink className="w-3 h-3" /> {t('pod.viewPublicHistory')}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
