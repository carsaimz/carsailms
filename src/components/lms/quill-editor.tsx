// Carsai LMS — Editor de texto enriquecido baseado em Quill 2 (v2.15)
// Substitui o antigo RichEditor (document.execCommand, depreciado nos browsers).
//
// Variantes de toolbar:
//  - full     → admin: todas as funcionalidades (cabeçalhos, cores, RTL, vídeo, alinhamento…)
//  - standard → formador: cabeçalhos, imagens, código, citações, indentação (para aulas)
//  - limited  → resto (estudantes, formulários públicos): formatação básica + listas + link
//
// O conteúdo é HTML (compatível com o RichContent e com o que já está no banco).
// Imagens são inseridas como base64 (consistente com o resto da plataforma, sem storage externo).
'use client'
import React, { useEffect, useRef } from 'react'
import type QuillType from 'quill'
import 'quill/dist/quill.snow.css'

export type QuillVariant = 'full' | 'standard' | 'limited'

/** vazio = sem texto e sem embeds (imagens/vídeos) */
function isBlank(q: QuillType): boolean {
  if (q.getText().trim()) return false
  try {
    return !q.getContents().ops.some((op) => typeof op.insert === 'object' && op.insert !== null)
  } catch { return !q.getText().trim() }
}

const TOOLBARS: Record<QuillVariant, unknown[][]> = {
  full: [
    [{ header: [1, 2, 3, 4, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    ['blockquote', 'code-block'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }, { direction: 'rtl' }],
    ['link', 'image', 'video'],
    ['clean'],
  ],
  standard: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline'],
    ['blockquote', 'code-block'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    ['link', 'image'],
    ['clean'],
  ],
  limited: [
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'clean'],
  ],
}

export function QuillEditor({ value, onChange, minHeight = 160, placeholder, variant = 'limited' }: {
  value: string
  onChange: (html: string) => void
  minHeight?: number
  placeholder?: string
  variant?: QuillVariant
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const quillRef = useRef<QuillType | null>(null)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const valueRef = useRef(value)
  valueRef.current = value

  // monta o Quill uma única vez (import dinâmico — evita SSR)
  useEffect(() => {
    let disposed = false

    const boot = async () => {
      const Quill = (await import('quill')).default
      if (disposed || !hostRef.current || quillRef.current) return

      const q: QuillType = new Quill(hostRef.current, {
        theme: 'snow',
        placeholder,
        modules: {
          toolbar: {
            container: TOOLBARS[variant] || TOOLBARS.limited,
            handlers: {
              // inserir imagem do dispositivo como base64 (sem storage externo)
              image: () => {
                const input = document.createElement('input')
                input.type = 'file'
                input.accept = 'image/*'
                input.onchange = () => {
                  const file = input.files?.[0]
                  if (!file) return
                  const reader = new FileReader()
                  reader.onload = () => {
                    const range = q.getSelection(true)
                    q.insertEmbed(range.index, 'image', String(reader.result || ''), 'user')
                    q.setSelection(range.index + 1, 0)
                  }
                  reader.readAsDataURL(file)
                }
                input.click()
              },
            },
          },
        },
      })

      // conteúdo inicial — HTML legado do antigo editor (execCommand) é normalizado pelo clipboard
      const initial = valueRef.current || ''
      if (initial) {
        try { q.clipboard.dangerouslyPasteHTML(initial, 'silent') } catch { q.setText('') }
      }

      // sincroniza alterações para o pai (HTML; vazio = '')
      q.on('text-change', () => {
        const html = isBlank(q) ? '' : q.root.innerHTML
        onChangeRef.current(html)
      })

      quillRef.current = q
    }

    void boot()
    return () => { disposed = true; quillRef.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- monta uma única vez; value/onChange chegam via refs
  }, [variant])

  // se o pai trocar o valor externamente (ex.: gerador de IA preenche a descrição),
  // reflete no editor — só quando não há conflito com o valor actual
  useEffect(() => {
    const q = quillRef.current
    if (!q) return
    const current = isBlank(q) ? '' : q.root.innerHTML
    const next = value || ''
    if (next !== current && !q.hasFocus()) {
      try {
        if (next) q.clipboard.dangerouslyPasteHTML(next, 'silent')
        else q.setText('')
      } catch { /* ignore */ }
    }
  }, [value])

  return (
    <div className="carsai-quill rounded-lg border bg-background overflow-hidden" data-variant={variant}>
      <div ref={hostRef} style={{ minHeight }} />
    </div>
  )
}
