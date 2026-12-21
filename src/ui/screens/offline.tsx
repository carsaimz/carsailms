// Carsai Academy — leitor offline (aulas guardadas no dispositivo)
// Guardado pelo service worker / IndexedDB do modo offline; apenas apresenta.
'use client'
import React, { useEffect, useState } from 'react'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { Btn, Empty, Loading, Panel, Chip } from '@/ui/pieces'
import { WifiOff } from 'lucide-react'

interface SavedLesson { lesson_id: string; course_id: string; title: string; saved_at: string; html?: string | null }

function readSaved(): SavedLesson[] {
  try { return JSON.parse(localStorage.getItem('carsai_offline_lessons') || '[]') as SavedLesson[] } catch { return [] }
}

export function OfflineReaderPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<SavedLesson[] | null>(null)
  const [open, setOpen] = useState<SavedLesson | null>(null)
  useEffect(() => { setRows(readSaved()) }, [])
  const remove = (l: SavedLesson) => {
    const next = readSaved().filter((r) => r.lesson_id !== l.lesson_id)
    try { localStorage.setItem('carsai_offline_lessons', JSON.stringify(next)) } catch { /* ignore */ }
    setRows(next)
    setOpen(null)
  }
  if (!rows) return <Loading />
  if (open) {
    return (
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="row-between mb-3">
          <Btn v="ghost" sm onClick={() => setOpen(null)}>← {t('off.list') || 'Guardadas'}</Btn>
          <Btn v="danger" sm onClick={() => remove(open)}>{t('off.remove') || 'Remover'}</Btn>
        </div>
        <h1 className="t-h2">{open.title}</h1>
        <p className="t-tiny mt-1">{open.saved_at.slice(0, 16).replace('T', ' ')}</p>
        <div className="t-body mt-4" style={{ lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: open.html || `<p>${t('off.emptyBody') || 'Conteúdo indisponível offline.'}</p>` }} />
      </div>
    )
  }
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('off.nav')}</span><h1 className="t-h1">{t('off.title2') || 'Leitura offline'}</h1></div>
        <Chip>{rows.length}</Chip>
      </div>
      {rows.length === 0
        ? <Empty title={t('off.none') || 'Nada guardado'} body={t('off.hint') || 'Nas aulas, usa «Guardar offline» para ler sem rede.'} icon={<WifiOff size={26} />} action={<Btn v="out" onClick={() => navigate('student/dashboard')}>{t('st.backDash')}</Btn>} />
        : (
          <div className="stack" style={{ gap: 10 }}>
            {rows.map((l) => (
              <button key={l.lesson_id} className="card card-pad row-between" style={{ width: '100%', textAlign: 'left', gap: 14 }} onClick={() => setOpen(l)}>
                <div>
                  <b style={{ fontSize: '0.94rem' }}>{l.title}</b>
                  <div className="t-tiny mt-1">{l.saved_at.slice(0, 16).replace('T', ' ')}</div>
                </div>
                <Chip tone="olive">{t('off.saved') || 'Guardada'}</Chip>
              </button>
            ))}
          </div>
        )}
    </>
  )
}

void Panel
void urlFor
