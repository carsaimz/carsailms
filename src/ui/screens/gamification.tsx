// Carsai LMS — gamificação: ranking do estudante e conquistas
'use client'
import React, { useEffect, useState } from 'react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { Btn, Chip, Empty, Loading, Panel, Stat, Fio, cx, Avatar } from '@/ui/pieces'
import { Trophy, Medal, Target, Flame, Star } from 'lucide-react'

interface Gam {
  points?: number
  level?: string | null
  streak?: number
  best_streak?: number
  completed?: number
  badges?: Array<{ id: string; name?: string; icon?: string; earned?: boolean; earned_at?: string | null }>
  rank?: number
}
interface LbRow { user_id: string; name: string; points: number; level?: string | null }
interface Challenge { id: string; title?: string; description?: string | null; goal?: number; progress?: number; ends_at?: string | null; reward?: number }

export function GamificationPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [me, setMe] = useState<Gam | null>(null)
  const [lb, setLb] = useState<LbRow[]>([])
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([
      api.view<Gam>('my_gamification'),
      api.view<LbRow[]>('leaderboard'),
      api.view<Challenge[]>('my_challenges'),
    ]).then(([a, b, c]) => {
      setMe(a.data || null)
      setLb((b.data as LbRow[]) || [])
      setChallenges((c.data as Challenge[]) || [])
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  const myRank = lb.findIndex((r) => r.user_id === profile?.id) + 1
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.leaderboard')}</span><h1 className="t-h1">{t('gb.title2') || 'Pontos e ranking'}</h1></div></div>
      <div className="stat-row mb-6">
        <Stat n={me?.points ?? 0} label={t('gb.points') || 'Pontos'} />
        <Stat n={me?.rank || myRank || '—'} label={t('gb.rank') || 'Posição'} tone="amber" />
        <Stat n={me?.streak ?? 0} label={t('gb.streak') || 'Sequência'} tone="olive" hint={me?.best_streak ? `${t('gb.best') || 'máx.'} ${me.best_streak}` : undefined} />
        <Stat n={me?.completed ?? 0} label={t('st.completedCount') || 'Concluídos'} tone="lav" />
      </div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', alignItems: 'start' }}>
        <Panel title={t('gb.top') || 'Ranking geral'}>
          {lb.length === 0 ? <Empty title={t('rk.empty')} icon={<Trophy size={26} />} /> : (
            <div className="stack" style={{ gap: 0 }}>
              {lb.slice(0, 15).map((r, i) => (
                <div key={r.user_id} className="list-row" style={{ padding: '10px 0' }}>
                  <span className="t-num" style={{ width: 28, fontWeight: 700, color: i < 3 ? 'var(--coral-ink)' : 'var(--ink-faint)' }}>{i + 1}</span>
                  <Avatar name={r.name} size={30} />
                  <div className="grow"><b style={{ fontSize: '0.9rem' }}>{r.name}</b>{r.level ? <span className="t-tiny" style={{ marginLeft: 8 }}>{r.level}</span> : null}</div>
                  <span className="t-num" style={{ fontWeight: 700 }}>{Number(r.points).toLocaleString('pt-PT')}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <div className="stack" style={{ gap: 20 }}>
          <Panel title={t('gb.challenges') || 'Desafios'}>
            {challenges.length === 0 ? <p className="t-small">—</p> : challenges.map((c) => (
              <div key={c.id} className="list-row" style={{ alignItems: 'flex-start' }}>
                <Target size={16} className="coral" />
                <div className="grow">
                  <b style={{ fontSize: '0.9rem' }}>{c.title}</b>
                  {c.description && <p className="t-tiny">{c.description}</p>}
                  <div style={{ margin: '6px 0 0' }}>
                    <div style={{ height: 6, background: 'var(--paper-deep)', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, Math.round((Number(c.progress || 0) / Math.max(1, Number(c.goal || 1))) * 100))}%`, height: '100%', background: 'var(--coral)' }} />
                    </div>
                  </div>
                </div>
                <Chip tone="amber">+{c.reward ?? 0}</Chip>
              </div>
            ))}
          </Panel>
          <Panel title={t('gb.badges') || 'Distintivos'}>
            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              {(me?.badges || []).map((b) => (
                <span key={b.id} className="chip" style={b.earned ? { background: 'var(--amber-tint)', borderColor: 'transparent', color: 'var(--amber)' } : undefined}>
                  <Star size={11} />{b.name}
                </span>
              ))}
              {(me?.badges || []).length === 0 && <span className="t-small">—</span>}
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}

export function AchievementsPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; name?: string; icon?: string; earned?: boolean; earned_at?: string | null; description?: string | null }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<Gam>('my_gamification').then((r) => setRows((r.data?.badges as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.achievements')}</span><h1 className="t-h1">{t('ach.title') || 'Conquistas'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('ach.none') || 'Ainda sem conquistas'} icon={<Medal size={28} />} /> : (
        <div className="grid grid-4">
          {rows.map((b) => (
            <div key={b.id} className="card card-pad" style={{ textAlign: 'center', opacity: b.earned ? 1 : 0.45 }}>
              <Medal size={26} style={{ margin: '0 auto 10px', color: b.earned ? 'var(--amber)' : 'var(--ink-faint)' }} />
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{b.name}</div>
              {b.description && <div className="t-tiny mt-1">{b.description}</div>}
              {b.earned && b.earned_at && <div className="t-tiny mt-1">{b.earned_at.slice(0, 10)}</div>}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

void Flame
void Fio
void cx
void Btn
