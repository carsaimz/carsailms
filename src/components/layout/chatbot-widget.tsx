// Carsai LMS — Widget flutuante do CarsaiBot (assistente IA com contexto da página)
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X, Send, Trash2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Markdown } from '@/components/lms/markdown'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { cn } from '@/lib/utils'

interface Msg { role: 'user' | 'assistant'; content: string }

const STORE_KEY = 'carsai_chat_history'

/** Recolhe o contexto da página actual para o CarsaiBot explicar melhor o ecrã. */
function collectPageContext() {
  const { route } = useApp.getState()
  let title = ''
  let excerpt = ''
  try {
    title = document.title || ''
    const main = document.querySelector('main') || document.body
    excerpt = (main?.innerText || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1200)
  } catch { /* ignore */ }
  return { route: route.path, params: route.params, title, excerpt }
}

export function ChatbotWidget() {
  const { t } = useI18n()
  const { settings, profile, route } = useApp()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const enabled = settings.chatbot_enabled !== false

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      const parsed = saved ? (JSON.parse(saved) as { msgs: Msg[]; at: number }) : null
      if (parsed && Date.now() - parsed.at < 3600_000) setMsgs(parsed.msgs)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs, open])

  const persist = (m: Msg[]) => {
    setMsgs(m)
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ msgs: m, at: Date.now() })) } catch { /* ignore */ }
  }

  const send = async () => {
    const text = input.trim()
    if (!text || busy) return
    const next: Msg[] = [...msgs, { role: 'user', content: text }]
    persist(next)
    setInput('')
    setBusy(true)
    try {
      // v2.9: streaming token a token — a mensagem do assistente cresce em tempo real
      let acc = ''
      const withPlaceholder = [...next, { role: 'assistant' as const, content: '' }]
      setMsgs(withPlaceholder)
      await api.chatStream(next, collectPageContext(), (delta) => {
        acc += delta
        setMsgs([...next, { role: 'assistant' as const, content: acc }])
      })
      persist([...next, { role: 'assistant', content: acc || '⚠️ Resposta vazia' }])
    } catch (e) {
      persist([...next, { role: 'assistant', content: `⚠️ ${e instanceof Error ? e.message : 'Erro de ligação'}` }])
    } finally {
      setBusy(false)
    }
  }

  // v2.9: abre o widget por pedido externo (Command Palette ⌘K)
  useEffect(() => {
    const open = () => setOpen(true)
    window.addEventListener('carsai:open-chat', open)
    return () => window.removeEventListener('carsai:open-chat', open)
  }, [])

  if (!enabled || route.path.startsWith('wizard')) return null

  return (
    <>
      {/* Botão flutuante com o logo da marca */}
      <button
        onClick={() => setOpen(!open)}
        data-testid="chatbot-toggle"
        aria-label={t('cb.title')}
        className={cn(
          'fixed z-50 bottom-5 right-5 w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-all hover:scale-105 bg-stone-950 border border-white/10',
          open && 'rotate-90 scale-90'
        )}
      >
        {open ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <img src="/logo.png" alt="CarsaiBot" className="w-9 h-9 object-contain" />
        )}
      </button>

      {/* Janela */}
      {open && (
        <div className="fixed z-50 bottom-24 right-4 sm:right-5 w-[calc(100vw-2rem)] sm:w-96 h-[28rem] sm:h-[30rem] rounded-2xl border bg-background shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
          <div className="bg-stone-950 px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="CarsaiBot" className="w-7 h-7 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm">{t('cb.title')}</p>
              <p className="text-white/75 text-[11px] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {t('cb.sub')} {profile ? `· ${profile.full_name.split(' ')[0]}` : ''}
              </p>
            </div>
            <button onClick={() => persist([])} className="text-white/80 hover:text-white" aria-label={t('cb.clear')}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3" data-testid="chatbot-messages">
            {msgs.length === 0 && (
              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-lg bg-stone-950 flex items-center justify-center shrink-0 mt-0.5">
                  <img src="/logo.png" alt="CarsaiBot" className="w-5 h-5 object-contain" />
                </div>
                <div className="bg-secondary rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm max-w-[85%]">
                  {t('cb.welcome')}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={cn('flex items-start gap-2', m.role === 'user' && 'flex-row-reverse')}>
                <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold',
                  m.role === 'user' ? 'bg-rose-500/10 text-rose-600' : 'bg-stone-950')}>
                  {m.role === 'user' ? (profile?.full_name?.charAt(0) || 'U') : <img src="/logo.png" alt="" className="w-5 h-5 object-contain" />}
                </div>
                {m.role === 'assistant' ? (
                  <div className="rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm max-w-[85%] bg-secondary">
                    <Markdown>{m.content}</Markdown>
                  </div>
                ) : (
                  <div className="rounded-xl rounded-tr-sm px-3.5 py-2.5 text-sm max-w-[85%] whitespace-pre-wrap bg-primary text-primary-foreground">
                    {m.content}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-muted-foreground text-xs pl-1">
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce [animation-delay:0.3s]" />
                </span>
              </div>
            )}
          </div>

          <div className="border-t p-2.5 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={t('cb.placeholder')}
              data-testid="chatbot-input"
              className="flex-1 text-sm rounded-xl border bg-transparent px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/40"
            />
            <Button size="icon" onClick={send} disabled={busy || !input.trim()} data-testid="chatbot-send" aria-label={t('c.send')} className="rounded-xl shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-center text-[10px] text-muted-foreground pb-1.5 -mt-0.5">Powered by <span className="font-semibold text-orange-600">CarsaiBot</span></p>
        </div>
      )}
    </>
  )
}
