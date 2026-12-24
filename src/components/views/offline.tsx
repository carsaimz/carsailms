'use client'
// Carsai Academy — v2.72 (Lote Z) + v2.91: Leitura offline completa
// • Aulas de TEXTO guardadas no dispositivo (localStorage) — v2.72
// • PDFs de aulas guardados no IndexedDB (src/lib/offline-pdf.ts) — v2.91
// Funciona sem internet desde que a "casca" da app esteja em cache pelo
// service worker (v2.51). API NUNCA é cacheada; os ficheiros ficam locais.
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { WifiOff, Trash2, FileText, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RichContent, Empty, Loading } from '@/components/lms/shared'
import { useI18n } from '@/lib/i18n'
import { readOfflineLessons, writeOfflineLessons, type OfflineLesson } from './student'
import { listOfflinePdfs, removeOfflinePdf, pdfDataUrlToBlobUrl, MAX_PDFS, type OfflinePdf } from '@/lib/offline-pdf'

export function OfflineReaderPage() {
  const { t } = useI18n()
  const [list, setList] = useState<OfflineLesson[] | null>(null)
  const [pdfs, setPdfs] = useState<OfflinePdf[] | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)

  // setState dentro de promessas (fora do corpo síncrono do effect) — evita
  // cascata de renders e o erro react-hooks/set-state-in-effect; `alive`
  // protege contra setState após desmontagem
  useEffect(() => {
    let alive = true
    Promise.resolve().then(() => { if (alive) setList(readOfflineLessons()) })
    listOfflinePdfs().then((v) => { if (alive) setPdfs(v) }).catch(() => { if (alive) setPdfs([]) })
    return () => { alive = false }
  }, [])

  const remove = (id: string) => {
    const next = (list || []).filter((l) => l.id !== id)
    writeOfflineLessons(next)
    if (openId === id) setOpenId(null)
    setList(next)
    toast(t('off.removed'))
  }
  const removePdf = async (id: string) => {
    await removeOfflinePdf(id)
    if (pdfUrl) { URL.revokeObjectURL(pdfUrl); setPdfUrl(null) }
    setPdfs(await listOfflinePdfs())
    toast(t('off.removed'))
  }
  const openPdf = (p: OfflinePdf) => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    const url = pdfDataUrlToBlobUrl(p.pdf)
    setPdfUrl(url)
    setOpenId(p.id)
  }

  const total = (list?.length || 0) + (pdfs?.length || 0)

  return (
    <div className="max-w-3xl mx-auto space-y-4" data-testid="offline-reader">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2"><WifiOff className="w-6 h-6 text-orange-600" /> {t('off.title')}</h1>
        {total > 0 && <Badge variant="outline" className="shrink-0">{t('off.count').replace('{n}', String(total))}</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">{t('off.hint')}</p>

      {/* ── v2.91: PDFs guardados (IndexedDB) ── */}
      {pdfs !== null && pdfs.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-1.5 pt-1"><FileText className="w-4 h-4" /> {t('off.pdfTitle')} ({pdfs.length}/{MAX_PDFS})</h2>
          {pdfs.map((p) => (
            <Card key={p.id} className="overflow-hidden carsai-card-glow">
              <div className="p-4 flex items-start justify-between gap-3">
                <button className="min-w-0 text-left flex-1" onClick={() => (openId === p.id ? setOpenId(null) : openPdf(p))} aria-expanded={openId === p.id} data-testid={`offline-pdf-${p.id}`}>
                  <p className="text-xs text-muted-foreground truncate">{p.course}</p>
                  <p className="font-semibold text-sm truncate">{p.title}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(p.savedAt).toLocaleDateString()} · {(p.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                </button>
                <Button size="icon" variant="ghost" aria-label={t('off.remove')} onClick={() => void removePdf(p.id)} data-testid="offline-pdf-remove">
                  <Trash2 className="w-4 h-4 text-rose-600" />
                </Button>
              </div>
              {openId === p.id && pdfUrl && (
                <div className="px-4 pb-4 border-t pt-3 space-y-2">
                  <a href={pdfUrl} download={`${p.title || 'aula'}.pdf`} className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:underline">
                    <ExternalLink className="w-3.5 h-3.5" /> {t('off.pdfOpen')}
                  </a>
                  <iframe src={pdfUrl} title={p.title} className="w-full min-h-[32rem] rounded-lg border" />
                </div>
              )}
            </Card>
          ))}
        </>
      )}

      {/* ── Aulas de texto (v2.72) ── */}
      {list !== null && list.length > 0 && (
        <h2 className="text-sm font-semibold text-muted-foreground flex items-center gap-1.5 pt-1"><WifiOff className="w-4 h-4" /> {t('off.textTitle')}</h2>
      )}
      {!list && !pdfs && <Loading />}
      {list && list.length === 0 && pdfs !== null && pdfs.length === 0 && <Empty icon={WifiOff} title={t('off.empty')} />}

      {list && list.map((l) => (
        <Card key={l.id} className="overflow-hidden carsai-card-glow">
          <div className="p-4 flex items-start justify-between gap-3">
            <button className="min-w-0 text-left flex-1" onClick={() => setOpenId(openId === l.id ? null : l.id)} aria-expanded={openId === l.id}>
              <p className="text-xs text-muted-foreground truncate">{l.course}</p>
              <p className="font-semibold text-sm truncate">{l.title}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{new Date(l.savedAt).toLocaleDateString()}</p>
            </button>
            <Button size="icon" variant="ghost" aria-label={t('off.remove')} onClick={() => remove(l.id)} data-testid="offline-remove">
              <Trash2 className="w-4 h-4 text-rose-600" />
            </Button>
          </div>
          {openId === l.id && <div className="px-4 pb-4 border-t pt-3"><RichContent html={l.html} /></div>}
        </Card>
      ))}
    </div>
  )
}
