// Carsai LMS — v2.13: Base de conhecimento do CarsaiBot (RAG próprio) — admin
// Indexa o conteúdo dos cursos (lições) em chunks com embeddings opcionais;
// sem provedor de embeddings, a busca lexical (tsvector pt) alimenta o bot.
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import { BrainCircuit, RefreshCw, Database, Zap, Trash2, Sparkles, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import { Loading, Empty, StatCard } from '@/components/lms/shared'

interface KnowledgeStatus {
  embedding_ready: boolean
  embed_dim: number
  total_chunks: number
  embedded_chunks: number
  courses: { id: string; title: string; status: string; chunks: number }[]
}

export function KnowledgeAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<KnowledgeStatus | null>(null)
  const [err, setErr] = useState(false)
  const [busyCourse, setBusyCourse] = useState<string | 'all' | null>(null)

  const load = useCallback(async () => {
    setErr(false)
    try { setData(await api.knowledge.status<KnowledgeStatus>()) } catch { setErr(true) }
  }, [])

  useEffect(() => { void load() }, [load])

  const indexAll = async () => {
    setBusyCourse('all')
    try {
      const r = await api.knowledge.index()
      toast.success(`${t('kn.indexed')} ${r.indexed}${r.capped ? ' ⏳' : ''}${r.embeddings_used ? ' · ' + (r.embed_model || 'embeddings') : ''}`)
      if (r.capped) toast.message(t('kn.cappedHint'))
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('kn.indexFail'))
    } finally { setBusyCourse(null) }
  }

  const indexOne = async (courseId: string) => {
    setBusyCourse(courseId)
    try {
      const r = await api.knowledge.index(courseId)
      toast.success(`${t('kn.indexed')} ${r.indexed}${r.embeddings_used ? ' · ' + (r.embed_model || 'embeddings') : ''}`)
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('kn.indexFail'))
    } finally { setBusyCourse(null) }
  }

  const removeOne = async (courseId: string) => {
    setBusyCourse(courseId)
    try {
      await api.knowledge.remove(courseId)
      toast.success(t('kn.removed'))
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('kn.indexFail'))
    } finally { setBusyCourse(null) }
  }

  if (err) return <Empty icon={BrainCircuit} title={t('kn.noData')} />
  if (!data) return <Loading />

  const lexicalOnly = !data.embedding_ready
  const pct = data.total_chunks ? Math.round((data.embedded_chunks / data.total_chunks) * 100) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-knowledge">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BrainCircuit className="w-6 h-6 text-orange-500" /> {t('kn.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('kn.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={busyCourse !== null}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> {t('db.refresh')}
          </Button>
          <Button size="sm" onClick={() => void indexAll()} disabled={busyCourse !== null} data-testid="knowledge-index-all">
            <Sparkles className="w-4 h-4 mr-1.5" /> {busyCourse === 'all' ? t('c.loading') : t('kn.indexAll')}
          </Button>
        </div>
      </div>

      {/* estado do "cérebro" */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Zap} label={t('kn.embStatus')} value={lexicalOnly ? t('kn.embOff') : t('kn.embOn')} tone={lexicalOnly ? 'amber' : 'green'} />
        <StatCard icon={Layers} label={t('kn.totalChunks')} value={data.total_chunks} tone="primary" />
        <StatCard icon={Database} label={t('kn.embeddedChunks')} value={data.embedded_chunks} sub={data.embedding_ready ? `${data.embed_dim}d · ${pct}%` : undefined} tone="violet" />
        <StatCard icon={BrainCircuit} label={t('kn.mode')} value={lexicalOnly ? t('kn.modeLexical') : t('kn.modeSemantic')} tone="red" />
      </div>

      <Card className="py-0">
        <CardContent className="p-4 text-sm text-muted-foreground leading-relaxed">
          {lexicalOnly ? t('kn.embOffHint') : t('kn.embOnHint')}
        </CardContent>
      </Card>

      {/* cursos */}
      <div className="space-y-2">
        <h3 className="font-semibold">{t('kn.courses')} ({data.courses.length})</h3>
        {data.courses.length === 0 && (
          <Empty icon={Layers} title={t('kn.empty')} />
        )}
        {data.courses.map((c) => (
          <Card key={c.id} className="py-0">
            <CardContent className="p-4 flex items-center gap-3 flex-wrap">
              <div className="flex-1 min-w-48">
                <p className="font-medium text-sm truncate">{c.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-[10px]">{t(`s.${c.status}`)}</Badge>
                  <span className="text-xs text-muted-foreground">{c.chunks} {t('kn.chunks')}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={() => void indexOne(c.id)} disabled={busyCourse !== null} data-testid={`knowledge-index-${c.id}`}>
                  <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${busyCourse === c.id ? 'animate-spin' : ''}`} /> {t('kn.indexOne')}
                </Button>
                {c.chunks > 0 && (
                  <Button variant="ghost" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-500/10" onClick={() => void removeOne(c.id)} disabled={busyCourse !== null}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
