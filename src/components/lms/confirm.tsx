// Carsai Academy — v2.42: modais de confirmação/aviso (pedido dregra — "SweetAlerts")
// Substitui o confirm()/prompt() NATIVO do browser (feio, em inglês, bloqueado
// em alguns WebViews) por modais estilizados da plataforma.
//
// API de Promise, usável em qualquer handler async:
//   await askConfirm({ message: t('c.confirmDelete') })          → boolean
//   await askConfirm({ message, danger: true, confirmText: t('c.delete') })
//   const note = await askPrompt({ message: t('wd.rejectNotePh') }) → string | null
//
// Montar <ConfirmHost /> UMA vez (app-root). Fila: confirmações simultâneas
// resolvem por ordem. Sem host montado (SSR/edge), cai para window.confirm/prompt.
'use client'
import React, { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useI18n } from '@/lib/i18n'

export interface ConfirmOpts {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
}
export interface PromptOpts {
  title?: string
  message?: string
  placeholder?: string
  defaultValue?: string
  confirmText?: string
  cancelText?: string
}

type Pending =
  | { kind: 'confirm'; id: number; opts: ConfirmOpts; resolve: (v: boolean) => void }
  | { kind: 'prompt'; id: number; opts: PromptOpts; resolve: (v: string | null) => void }

let push: ((p: Pending) => void) | null = null
let seq = 0

export function askConfirm(opts: ConfirmOpts): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (!push) return Promise.resolve(window.confirm(opts.message))
  return new Promise((resolve) => push!({ kind: 'confirm', id: ++seq, opts, resolve }))
}

export function askPrompt(opts: PromptOpts): Promise<string | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (!push) return Promise.resolve(window.prompt(opts.message || '', opts.defaultValue || ''))
  return new Promise((resolve) => push!({ kind: 'prompt', id: ++seq, opts, resolve }))
}

export function ConfirmHost() {
  const { t } = useI18n()
  const [queue, setQueue] = useState<Pending[]>([])
  // valor do campo do askPrompt — reinicia a cada NOVO item da fila via
  // ajuste de estado em render (padrão React "adjusting state when props
  // change", sem useEffect) para satisfazer o react-compiler
  const [val, setVal] = useState('')
  const [seenId, setSeenId] = useState(0)

  useEffect(() => {
    push = (p) => setQueue((q) => [...q, p])
    return () => { push = null }
  }, [])

  const current = queue[0] || null
  const isPrompt = current?.kind === 'prompt'
  if (current && current.id !== seenId) {
    setSeenId(current.id)
    setVal(current.kind === 'prompt' ? current.opts.defaultValue || '' : '')
  }

  const close = (result: boolean | string | null) => {
    if (!current) return
    setQueue((q) => q.slice(1))
    if (current.kind === 'confirm') current.resolve(Boolean(result))
    else current.resolve(result as string | null)
  }

  if (!current) return null
  const isConfirm = current.kind === 'confirm'
  const o = current.opts
  const danger = isConfirm && (o as ConfirmOpts).danger
  const cancelLabel = o.cancelText || t('c.cancel')
  const okLabel = o.confirmText || (!isConfirm ? t('c.confirm') : danger ? t('c.delete') : t('c.confirm'))

  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(current.kind === 'prompt' ? null : false) }}>
      <DialogContent className="max-w-sm" data-testid="confirm-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {danger && <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />}
            <span className="break-words">{o.title || (isConfirm ? t('c.confirm') : '')}</span>
          </DialogTitle>
          {o.message && <DialogDescription className="whitespace-pre-wrap break-words">{o.message}</DialogDescription>}
        </DialogHeader>
        {isPrompt && (
          <Input
            autoFocus
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder={current.opts.placeholder || ''}
            onKeyDown={(e) => { if (e.key === 'Enter') close(val) }}
            data-testid="confirm-prompt-input"
          />
        )}
        <div className="flex gap-2 justify-end flex-wrap">
          <Button variant="outline" onClick={() => close(isPrompt ? null : false)} data-testid="confirm-cancel">{cancelLabel}</Button>
          <Button
            variant={danger ? 'destructive' : 'default'}
            onClick={() => close(isPrompt ? val : true)}
            data-testid="confirm-ok"
          >
            {okLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
