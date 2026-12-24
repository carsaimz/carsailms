'use client'
// Carsai Academy — v2.92: editor e visualizador de texto rico (Quill 2) para o fórum.
// Editor: Quill tema snow montado SÓ no browser (import dinâmico — evita SSR),
// toolbar mínima, imagens coladas são descartadas (sem base64 no corpo do tópico).
// Visualizador: DOMPurify no cliente (XSS-safe) com fallback para texto simples
// antes da hidratação. setState dentro de promessa (padrão anti set-state-in-effect).
import React, { useEffect, useMemo, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import { cn } from '@/lib/utils'
import { htmlToText } from '@/lib/rich-text'
import 'quill/dist/quill.snow.css'

const TOOLBAR = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'code-block'],
  ['link'],
  ['clean'],
] as const

export function RichTextEditor({ value, onChange, placeholder, testid }: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  testid?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let alive = true
    let quill: { off?: (e: string) => void } | null = null
    Promise.resolve().then(async () => {
      if (!alive || !hostRef.current) return
      const Quill = (await import('quill')).default
      if (!alive || !hostRef.current) return
      const Delta = Quill.import('delta') as new () => unknown
      const q = new Quill(hostRef.current, {
        theme: 'snow',
        placeholder,
        modules: { toolbar: TOOLBAR as unknown as Record<string, unknown> },
      })
      // colagem de imagens descartada (sem <img>/base64 no conteúdo)
      ;(q.getModule('clipboard') as { addMatcher: (s: string, f: () => unknown) => void }).addMatcher('IMG', () => new Delta())
      if (value && !/^<p>(<br\s*\/?>)?<\/p>$/.test(value)) q.clipboard.dangerouslyPasteHTML(value)
      const handler = () => {
        const html = (q.root as HTMLElement).innerHTML
        onChange(html === '<p><br></p>' ? '' : html)
      }
      q.on('text-change', handler)
      quill = q as unknown as { off?: (e: string) => void }
    })
    return () => {
      alive = false
      quill?.off?.('text-change')
    }
    // monta 1× por abertura do diálogo (o Radix desmonta o conteúdo fechado;
    // o rascunho volta ao remontar via dangerouslyPasteHTML(value))
  }, [])
  return (
    <div
      className="overflow-hidden rounded-md border bg-background [&_.ql-toolbar.ql-snow]:border-0 [&_.ql-toolbar.ql-snow]:border-b [&_.ql-toolbar.ql-snow]:bg-muted/40 [&_.ql-editor]:min-h-[140px] [&_.ql-editor]:text-sm [&_.ql-editor.ql-blank::before]:text-muted-foreground dark:[&_.ql-snow_.ql-stroke]:stroke-foreground dark:[&_.ql-snow_.ql-fill]:fill-foreground dark:[&_.ql-snow_.ql-picker-label]:text-foreground dark:[&_.ql-snow_.ql-picker-options]:bg-popover dark:[&_.ql-snow_.ql-picker-options]:border-border dark:[&_.ql-snow_.ql-editor]:bg-background"
      data-testid={testid}
    >
      <div ref={hostRef} />
    </div>
  )
}

// Visualização sanitizada — enquanto o DOMPurify não corre (SSR/antes do efeito)
// mostra texto simples; após hidratação mostra HTML limpo (sem scripts/iframes).
export function RichTextView({ html, className }: { html: string; className?: string }) {
  const [safe, setSafe] = useState<string | null>(null)
  const text = useMemo(() => htmlToText(html), [html])
  useEffect(() => {
    let alive = true
    Promise.resolve().then(() => {
      if (alive) setSafe(DOMPurify.sanitize(String(html || ''), { USE_PROFILES: { html: true } }))
    })
    return () => { alive = false }
  }, [html])
  if (safe === null) return <p className={cn('whitespace-pre-wrap break-words', className)}>{text}</p>
  return (
    <div
      className={cn(
        'break-words [&_a]:text-orange-600 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:text-xs [&_h2]:mt-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:text-sm [&_h3]:font-semibold [&_img]:hidden [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_pre]:my-1 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-2 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  )
}
