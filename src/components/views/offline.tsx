'use client'
// Carsai LMS — v2.72 (Lote Z): Leitura offline
// Lista das aulas de TEXTO guardadas no dispositivo (localStorage) — funciona
// sem internet desde que a "casca" da app esteja em cache pelo service worker.
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { WifiOff, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { RichContent, Empty, Loading } from '@/components/lms/shared'
import { useI18n } from '@/lib/i18n'
import { readOfflineLessons, writeOfflineLessons, type OfflineLesson } from './student'

export function OfflineReaderPage() {
  const { t } = useI18n()
  const [list, setList] = useState<OfflineLesson[] | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)

  const refresh = () => setList(readOfflineLessons())
  // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage no mount (SSR devolve null; evita mismatch de hidratação)
  useEffect(() => { refresh() }, [])

  const remove = (id: string) => {
    const next = (list || []).filter((l) => l.id !== id)
    writeOfflineLessons(next)
    if (openId === id) setOpenId(null)
    setList(next)
    toast(t('off.removed'))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4" data-testid="offline-reader">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2"><WifiOff className="w-6 h-6 text-orange-600" /> {t('off.title')}</h1>
        {list && list.length > 0 && <Badge variant="outline" className="shrink-0">{t('off.count').replace('{n}', String(list.length))}</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">{t('off.hint')}</p>

      {!list && <Loading />}
      {list && list.length === 0 && <Empty icon={WifiOff} title={t('off.empty')} />}

      {list && list.map((l) => (
        <Card key={l.id} className="overflow-hidden">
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
