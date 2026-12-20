// Carsai LMS — v2.13: Base de conhecimento do CarsaiBot (RAG próprio) — admin
// Indexa o conteúdo dos cursos (lições) em chunks com embeddings opcionais;
// sem provedor de embeddings, a busca lexical (tsvector pt) alimenta o bot.
// v2.18: upload de ficheiros PDF/TXT/MD como fonte extra de conhecimento.
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import { BrainCircuit, RefreshCw, Database, Zap, Trash2, Sparkles, Layers, FileUp, FileText, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import { Loading, Empty, StatCard } from '@/components/lms/shared'
// v3.1: Reveal3D — cabeçalho e «cérebro» chegam com entrada única; os números
// reais contam via StatCard animate (delight budget do admin)
import { Reveal3D } from '@/components/motion'

interface KnowledgeStatus {
  embedding_ready: boolean
  embed_dim: number
  total_chunks: number
  embedded_chunks: number
  files?: { name: string; chunks: number }[]
  courses: { id: string; title: string; status: string; chunks: number }[]
}

export function KnowledgeAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<KnowledgeStatus | null>(null)
  const [err, setErr] = useState(false)
  const [busyCourse, setBusyCourse] = useState<string | 'all' | null>(null)
  // v2.18: upload de ficheiros (PDF/TXT/MD)
  const [uploading, setUploading] = useState(false)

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

  // v2.18: upload e indexação de ficheiro (PDF/TXT/MD)
  const uploadFile = async (file: File) => {
    if (file.size > 8 * 1024 * 1024) return toast.error(t('kn.fileTooBig'))
    setUploading(true)
    try {
      const b64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file) })
      const r = await api.knowledge.uploadFile(file.name, file.type, b64)
      toast.success(`${t('kn.fileIndexed')} ${r.indexed}${r.embeddings_used ? ' · embeddings' : ''}`)
      await load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('kn.indexFail'))
    } finally { setUploading(false) }
  }

  const removeFile = async (name: string) => {
    try { await api.knowledge.removeFile(name); toast.success(t('kn.removed')); await load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('kn.indexFail')) }
  }

  if (err) return <Empty icon={BrainCircuit} title={t('kn.noData')} />
  if (!data) return <Loading />

  const lexicalOnly = !data.embedding_ready
  const pct = data.total_chunks ? Math.round((data.embedded_chunks / data.total_chunks) * 100) : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-knowledge">
      {/* v3.1: entrada única do cabeçalho (botões de acção ficam estáticos) */}
      <Reveal3D preset="rise">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><BrainCircuit className="w-6 h-6 text-orange-500" /> {t('kn.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('kn.subtitle')}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => void load()} disabled={busyCourse !== null}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> {t('db.refresh')}
          </Button>
          <Button size="sm" onClick={() => void indexAll()} disabled={busyCourse !== null} data-testid="knowledge-index-all">
            <Sparkles className="w-4 h-4 mr-1.5" /> {busyCourse === 'all' ? t('c.loading') : t('kn.indexAll')}
          </Button>
        </div>
      </div>
      </Reveal3D>

      {/* estado do "cérebro" — v3.1: entrada única + números reais que contam */}
      <Reveal3D preset="rise">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Zap} label={t('kn.embStatus')} value={lexicalOnly ? t('kn.embOff') : t('kn.embOn')} tone={lexicalOnly ? 'amber' : 'green'} />
        <StatCard icon={Layers} label={t('kn.totalChunks')} value={data.total_chunks} tone="primary" animate />
        <StatCard icon={Database} label={t('kn.embeddedChunks')} value={data.embedded_chunks} sub={data.embedding_ready ? `${data.embed_dim}d · ${pct}%` : undefined} tone="violet" animate />
        <StatCard icon={BrainCircuit} label={t('kn.mode')} value={lexicalOnly ? t('kn.modeLexical') : t('kn.modeSemantic')} tone="red" />
      </div>
      </Reveal3D>

      <Card className="py-0 carsai-card-glow">
        <CardContent className="p-4 text-sm text-muted-foreground leading-relaxed">
          {lexicalOnly ? t('kn.embOffHint') : t('kn.embOnHint')}
        </CardContent>
      </Card>

      {/* v2.18: ficheiros (PDF/TXT/MD) — conhecimento extra do bot */}
      <Card className="py-0 carsai-card-glow">
        <CardContent className="p-5 space-y-3" data-testid="knowledge-files">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="font-semibold flex items-center gap-2"><FileText className="w-4.5 h-4.5 text-orange-500" /> {t('kn.filesTitle')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('kn.filesHint')}</p>
            </div>
            <label className="inline-flex items-center gap-1.5 h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground cursor-pointer hover:bg-primary/90">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />} {t('kn.uploadFile')}
              <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" className="hidden"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) await uploadFile(f); e.currentTarget.value = '' }} />
            </label>
          </div>
          {(!data.files || data.files.length === 0) ? (
            <p className="text-xs text-muted-foreground">{t('kn.noFiles')}</p>
          ) : (
            <div className="space-y-2">
              {data.files.map((f) => (
                <div key={f.name} className="flex items-center gap-3 rounded-xl border px-3 py-2">
                  <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm truncate flex-1" title={f.name}>{f.name}</span>
                  <Badge variant="outline" className="text-[10px] shrink-0">{f.chunks} {t('kn.chunks')}</Badge>
                  <Button size="icon" variant="ghost" className="text-rose-600 shrink-0" onClick={() => void removeFile(f.name)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* cursos */}
      <div className="space-y-2">
        <h3 className="font-semibold">{t('kn.courses')} ({data.courses.length})</h3>
        {data.courses.length === 0 && (
          <Empty icon={Layers} title={t('kn.empty')} />
        )}
        {data.courses.map((c) => (
          <Card key={c.id} className="py-0 carsai-card-glow">
            <CardContent className="p-4 flex items-center gap-3 flex-wrap">
              <div className="flex-1 min-w-48">
                <p className="font-medium text-sm truncate">{c.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-[10px]">{t(`s.${c.status}`)}</Badge>
                  <span className="text-xs text-muted-foreground">{c.chunks} {t('kn.chunks')}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0 flex-wrap">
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
