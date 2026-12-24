// Carsai Academy — v2.101.0: escolha do IDIOMA do documento ao BAIXAR.
// PT: o Regra: «ao clicar em baixar, deve pedir idioma e retornar certificado
//     traduzido, o mesmo vale para facturas». Diálogo partilhado por todos os
//     botões de download de documentos (certificados de curso/trilha + facturas).
//     6 idiomas com escrita latina (o PDF artesanal embute fontes WinAnsi —
//     árabe exigiria shaping, chinês fontes CID). Nomes NATIVOS — nunca
//     traduzidos, é assim que cada idioma se mostra a si mesmo.
//     Uso: const lang = await askDocLang() — devolve DocLang | null (cancelado).
// EN: Shared document-language picker dialog shown before every document
//     download; resolves DocLang | null via the askDocLang() promise pattern.
'use client'
import { useState } from 'react'
import { Languages } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { DOC_LANGS, DOC_LANG_NATIVE, type DocLang } from '@/lib/doc-labels'

/** Abre o diálogo (controlado pelo pai) e resolve o idioma escolhido. */
export type DocLangResolve = (lang: DocLang | null) => void

export function DocLangDialog({ resolve, onClose }: { resolve: DocLangResolve | null; onClose: () => void }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState<DocLang | null>(null)
  const open = !!resolve
  const pick = (l: DocLang) => {
    setBusy(l)
    resolve?.(l)
    onClose()
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { resolve?.(null); onClose() } }}>
      <DialogContent className="max-w-sm" data-testid="doc-lang-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Languages className="w-5 h-5 text-primary" />{t('dl.title')}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2">{t('dl.hint')}</p>
        {/* regra de produto: botões com texto > 1 palavra EMPILHADOS (1 acima do outro) */}
        <div className="grid gap-2">
          {DOC_LANGS.map((l) => (
            <Button
              key={l}
              variant={l === 'pt' ? 'default' : 'outline'}
              disabled={busy !== null}
              onClick={() => pick(l)}
              className="justify-start"
              data-testid={`doc-lang-${l}`}
            >
              <span className="font-semibold">{DOC_LANG_NATIVE[l]}</span>
              <span className="ml-auto text-xs text-muted-foreground uppercase">{l}</span>
            </Button>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">{t('dl.note')}</p>
      </DialogContent>
    </Dialog>
  )
}

/** Hook mínimo: devolve [pedidor, resolvedor, fecho] para o DocLangDialog. */
export function useDocLang(): { ask: () => Promise<DocLang | null>; resolve: DocLangResolve | null; close: () => void } {
  const [resolve, setResolve] = useState<DocLangResolve | null>(null)
  const ask = () => new Promise<DocLang | null>((res) => setResolve(() => res))
  return { ask, resolve, close: () => setResolve(null) }
}
