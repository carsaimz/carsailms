// Carsai LMS — Widget flutuante do CarsaiBot (assistente IA com contexto da página)
// v2.13: voz — ouvir as respostas (TTS) e falar com o microfone (STT)
// v2.37: IA 100% nos provedores — o modelo local/on-device foi REMOVIDO (nunca
//        chegava a 100% e não era usado); o CarsaiBrain é apenas contexto da IA.
// v2.39: voz 100% NATIVA (pedido: "não use IA, use qualquer meio nativo"):
//   • TTS — window.speechSynthesis (navegador/WebView usa as vozes do sistema,
//     zero tokens, funciona offline nas vozes instaladas)
//   • STT — Web Speech API (SpeechRecognition) no browser + plugin nativo
//     (cordova-plugin-speechrecognition) na APK; o roundtrip /api/stt foi removido
// v2.164 (EG): o CÉREBRO corre no BACKEND — o provedor «local» do admin roda o
//   GGUF (LFM2.5-230M) no servidor via llama.cpp; o utilizador não descarrega
//   nada e nenhuma API externa de IA é chamada. O widget só conversa com /api/chat.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X, Send, Trash2, Sparkles, Volume2, Square, Mic, Minus, Maximize2, Minimize2, Grip } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Markdown } from '@/components/lms/markdown'
import { UserAvatar } from '@/components/lms/shared'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { cn } from '@/lib/utils'

interface Msg { role: 'user' | 'assistant'; content: string }

const STORE_KEY = 'carsai_chat_history'
// v2.166 (EJ): o servidor envia o RÓTULO do provedor que respondeu (prioritário
// ou fallback) — mostra-se como vem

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

// ── v2.36/2.39: STT nativo na APK — cordova-plugin-speechrecognition usa o
// reconhecimento do sistema (Google) e devolve texto final — sem roundtrip /api/stt.
interface NativeSpeech {
  isRecognitionAvailable: (cb: (avail: boolean) => void) => void
  startListening: (onMatch: (matches: string[]) => void, onErr: (e: unknown) => void, opts?: { language?: string; matches?: number; prompt?: string; showPartial?: boolean }) => void
  stopListening: () => void
}
function isCordova(): boolean {
  return typeof window !== 'undefined' && !!(window as unknown as { cordova?: unknown }).cordova
}
function nativeSpeech(): NativeSpeech | null {
  const w = window as unknown as { plugins?: { speechRecognition?: NativeSpeech } }
  return w.plugins?.speechRecognition || null
}
const SPEECH_LANG: Record<string, string> = { pt: 'pt-PT', en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', ar: 'ar-SA', sw: 'sw-KE', zh: 'zh-CN' }

// ── v2.39: voz NATIVA — sem IA, sem servidor ───────────────
// TTS: speechSynthesis está disponível em todos os browsers modernos e na
// WebView Android (vozes do sistema). STT: SpeechRecognition (Chrome/Edge/
// Safari) OU plugin cordova na APK.
interface SpeechRecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: unknown) => void) | null
  onend: (() => void) | null
}
function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}
const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

/** Converte Markdown em texto plano para o sintetizador de voz */
function mdToSpeech(md: string): string {
  return String(md || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|]/g, ' ')
    .replace(/^[-+]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200)
}

export function ChatbotWidget() {
  const { t, lang } = useI18n()
  const { settings, profile, route, cosmetics } = useApp()
  // v2.39.3: a moldura equipada acompanha o avatar também no chatbot
  const myFrame = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_frame_id) || null
  const [open, setOpen] = useState(false)
  // v3.1: SAÍDA pela mesma aresta da entrada (consistência espacial):
  // a janela desliza de volta para baixo antes do unmount — nunca
  // «teletransporta». Entrada 200ms, saída 150ms (sistema a responder).
  const [closing, setClosing] = useState(false)
  const closeTRef = useRef(0)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  // v2.13: voz — v2.39: 100% nativa (speechSynthesis + SpeechRecognition)
  const [speaking, setSpeaking] = useState<number | null>(null) // índice da mensagem a ser lida
  const [recording, setRecording] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const recogRef = useRef<SpeechRecognitionLike | null>(null)
  // v2.37: motor da última resposta (rodapé) — a nuvem (ou o provedor local do
  // servidor, escolhido pelo admin) responde; o cliente nunca corre modelo.
  const [lastEngine, setLastEngine] = useState<string>('')

  // ── v2.74: FAB e janela REPOSICIONÁVEIS (pedido: botão cobria outros botões no mobile;
  // janela devia arrastar/minimizar/maximizar/redimensionar) ──
  const [fabPos, setFabPos] = useState<{ x: number; y: number } | null>(null)
  const [win, setWin] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  // v2.76: «minimizar» foi REMOVIDO — com win === null (janela nunca arrastada) a altura
  // vinha da classe h-[28rem] e o «–» só escondia o conteúdo (casca vazia). Pedido do
  // regra: o «–» passa a FECHAR a janela de vez, igual ao X do FAB.
  const [maximized, setMaximized] = useState(false)
  const dragRef = useRef<{ sx: number; sy: number; base: { x: number; y: number; w: number; h: number }; moved: boolean; mode: 'fab' | 'win' | 'resize-l' | 'resize-r' } | null>(null)
  const fabMovedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const clampFab = (p: { x: number; y: number }) => ({
    x: Math.min(Math.max(8, p.x), Math.max(8, window.innerWidth - 64)),
    y: Math.min(Math.max(8, p.y), Math.max(8, window.innerHeight - 64)),
  })
  const clampWin = (w: { x: number; y: number; w: number; h: number }) => {
    const vw = window.innerWidth, vh = window.innerHeight
    const cw = Math.min(Math.max(280, w.w), Math.max(280, vw - 16))
    const ch = Math.min(Math.max(320, w.h), Math.max(320, vh - 16))
    return { w: cw, h: ch, x: Math.min(Math.max(8, w.x), Math.max(8, vw - cw - 8)), y: Math.min(Math.max(8, w.y), Math.max(8, vh - ch - 8)) }
  }
  // geometria da posição por omissão (bottom-24 right-4 sm:w-96 h-[30rem])
  const defaultWin = () => {
    const vw = window.innerWidth, vh = window.innerHeight
    const w = Math.min(384, vw - 32), h = Math.min(480, vh - 112)
    return { w, h, x: vw - 16 - w, y: vh - 96 - h }
  }
  const persistWin = (w: { x: number; y: number; w: number; h: number }) => {
    setWin(w)
    try { localStorage.setItem('carsai_bot_win', JSON.stringify(w)) } catch { /* ignore */ }
  }

  useEffect(() => {
    try {
      const f = localStorage.getItem('carsai_bot_fab'); if (f) setFabPos(clampFab(JSON.parse(f) as { x: number; y: number }))
      const w = localStorage.getItem('carsai_bot_win'); if (w) setWin(clampWin(JSON.parse(w) as { x: number; y: number; w: number; h: number }))
    } catch { /* ignore */ }
    const onR = () => {
      setFabPos((p) => (p ? clampFab(p) : p))
      setWin((w) => (w ? clampWin(w) : w))
    }
    window.addEventListener('resize', onR)
    return () => window.removeEventListener('resize', onR)
  }, [])

  // v2.74: arrastar o botão flutuante (rato + toque via pointer events); toque curto = abrir/fechar
  const onFabPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const start = fabPos || { x: window.innerWidth - 76, y: window.innerHeight - 76 }
    dragRef.current = { sx: e.clientX, sy: e.clientY, base: { x: start.x, y: start.y, w: 56, h: 56 }, moved: false, mode: 'fab' }
    fabMovedRef.current = false
    const move = (ev: PointerEvent) => {
      const st = dragRef.current; if (!st) return
      const dx = ev.clientX - st.sx, dy = ev.clientY - st.sy
      if (Math.abs(dx) + Math.abs(dy) > 6) { st.moved = true; fabMovedRef.current = true }
      if (st.moved) setFabPos(clampFab({ x: st.base.x + dx, y: st.base.y + dy }))
    }
    // v2.75.1: pointercancel também encerra o gesto (não deixa listeners presos)
    const up = (ev: PointerEvent) => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', up)
      const st = dragRef.current
      dragRef.current = null
      if (st?.moved) {
        // íman: encosta à borda vertical mais próxima — fica fora do caminho do conteúdo
        const mid = st.base.x + (ev.clientX - st.sx) + 28
        const snapped = clampFab({ x: mid < window.innerWidth / 2 ? 8 : window.innerWidth - 64, y: st.base.y + (ev.clientY - st.sy) })
        setFabPos(snapped)
        try { localStorage.setItem('carsai_bot_fab', JSON.stringify(snapped)) } catch { /* ignore */ }
      }
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', up)
    document.addEventListener('pointercancel', up)
  }

  // v2.74: arrastar a janela pelo cabeçalho (funciona minimizada também)
  const onWinPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (maximized) return
    if ((e.target as HTMLElement).closest('button')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const base = win || defaultWin()
    dragRef.current = { sx: e.clientX, sy: e.clientY, base, moved: false, mode: 'win' }
    const apply = (ev: PointerEvent) => clampWin({ x: base.x + (ev.clientX - e.clientX), y: base.y + (ev.clientY - e.clientY), w: base.w, h: base.h })
    const move = (ev: PointerEvent) => {
      const st = dragRef.current; if (!st || st.mode !== 'win') return
      st.moved = true
      setWin(apply(ev))
    }
    const up = (ev: PointerEvent) => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointercancel', up)
      const st = dragRef.current
      dragRef.current = null
      if (st?.mode === 'win' && st.moved) persistWin(apply(ev))
    }
    // v2.75.1: pointercancel também encerra o gesto
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', up)
    document.addEventListener('pointercancel', up)
  }

  // v2.74: redimensionar pelas pegas dos cantos inferiores (esquerda cresce para a esquerda)
  const onResizePointerDown = (mode: 'resize-l' | 'resize-r') => (e: React.PointerEvent<HTMLDivElement>) => {
    if (maximized) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.stopPropagation()
    const base = win || defaultWin()
    dragRef.current = { sx: e.clientX, sy: e.clientY, base, moved: false, mode }
    const apply = (ev: PointerEvent) => {
      const dx = ev.clientX - e.clientX, dy = ev.clientY - e.clientY
      // v2.75.1: SEMPRE clampado — sem isto, arrastar a pega para dentro podia
      // gravar w/h negativos (CSS inválido + localStorage corrompido)
      return clampWin(mode === 'resize-r'
        ? { x: base.x, y: base.y, w: base.w + dx, h: base.h + dy }
        : { x: base.x + dx, y: base.y, w: base.w - dx, h: base.h + dy })
    }
    const move = (ev: PointerEvent) => {
      const st = dragRef.current; if (!st || st.mode === 'fab' || st.mode === 'win') return
      st.moved = true
      setWin(apply(ev))
    }
    const up = (ev: PointerEvent) => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', up)
      const st = dragRef.current
      dragRef.current = null
      if (st && (st.mode === 'resize-l' || st.mode === 'resize-r') && st.moved) persistWin(apply(ev))
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', up)
    document.addEventListener('pointercancel', up)
  }

  // v2.74: foco automático no campo (só dispositivos com rato — no toque evita abrir o teclado)
  useEffect(() => {
    if (!open) return
    try {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const tm = setTimeout(() => inputRef.current?.focus(), 180)
        return () => clearTimeout(tm)
      }
    } catch { /* ignore */ }
  }, [open])

  const enabled = settings.chatbot_enabled !== false
  // v2.36: micro via plugin nativo (APK) — v2.39: ou Web Speech API (browser) ou plugin
  const webSTT = !!getSpeechRecognition()
  const [natSTT, setNatSTT] = useState<boolean>(() => isCordova() && !!nativeSpeech())
  useEffect(() => {
    if (!isCordova() || natSTT) return
    const check = () => setNatSTT(!!nativeSpeech())
    document.addEventListener('deviceready', check)
    check()
    return () => document.removeEventListener('deviceready', check)
  }, [natSTT])
  const micSupported = webSTT || natSTT

  // v2.39: parar a leitura (speechSynthesis) — botão e desmontagem
  const stopSpeaking = () => {
    try { window.speechSynthesis?.cancel() } catch { /* ignore */ }
    setSpeaking(null)
  }

  // v3.1: fechar COM ponte — anima a saída (150ms) e só depois desmonta
  const closeWin = () => {
    if (closing) return
    stopSpeaking()
    setClosing(true)
    closeTRef.current = window.setTimeout(() => { setOpen(false); setClosing(false) }, 150)
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      const parsed = saved ? (JSON.parse(saved) as { msgs: Msg[]; at: number }) : null
      if (parsed && Date.now() - parsed.at < 3600_000) setMsgs(parsed.msgs)
    } catch { /* ignore */ }
    return () => {
      try { window.speechSynthesis?.cancel() } catch { /* ignore */ }
      try { recogRef.current?.abort() } catch { /* ignore */ }
      window.clearTimeout(closeTRef.current)
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs, open])

  const persist = (m: Msg[]) => {
    setMsgs(m)
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ msgs: m, at: Date.now() })) } catch { /* ignore */ }
  }

  const send = async (override?: string) => {
    const text = (typeof override === 'string' ? override : input).trim()
    if (!text || busy) return
    stopSpeaking()
    const next: Msg[] = [...msgs, { role: 'user', content: text }]
    persist(next)
    setInput('')
    setBusy(true)
    let acc = ''
    try {
      // v2.164 (EG): todo o cérebro corre no backend — o provedor que o admin
      // escolheu (nuvem ou o GGUF local do servidor) responde por /api/chat.
      setMsgs([...next, { role: 'assistant', content: '' }])
      const { engine } = await api.chatStream(next, collectPageContext(), (delta) => {
        acc += delta
        setMsgs([...next, { role: 'assistant', content: acc }])
      }, lang)
      setLastEngine(engine || '')
      persist([...next, { role: 'assistant', content: acc || '⚠️ Resposta vazia' }])
    } catch (e) {
      const raw = e instanceof Error ? e.message : 'Erro de ligação'
      if (raw === 'no_provider' || raw.startsWith('no_provider:')) {
        // v2.165 (EI): «no_provider:<motivo>» = o provedor CONFIGURADO falhou agora
        // (causa real na mensagem); «no_provider» a seco = nada configurado
        const reason = raw.startsWith('no_provider:') ? raw.slice('no_provider:'.length).trim() : ''
        persist([...next, { role: 'assistant', content: reason ? `⚠️ ${t('cb.providerFail')} — ${reason}` : `⚠️ ${t('cb.noProvider')}` }])
        return
      }
      persist([...next, { role: 'assistant', content: `⚠️ ${raw}` }])
    } finally {
      setBusy(false)
    }
  }

  // v2.39: ouvir a resposta do bot — speechSynthesis NATIVO (vozes do sistema,
  // zero tokens/IA). Substitui o TTS do servidor, que falhava sem provedor.
  const speak = (idx: number, content: string) => {
    if (speaking === idx) { stopSpeaking(); return }
    stopSpeaking()
    try {
      const synth = window.speechSynthesis
      if (!synth) return
      const utter = new SpeechSynthesisUtterance(mdToSpeech(content))
      const langTag = SPEECH_LANG[lang] || 'en-US'
      utter.lang = langTag
      utter.rate = 1
      // voz do sistema mais adequada ao idioma (pt-PT → voz pt…)
      const voices = synth.getVoices()
      const base = langTag.split('-')[0]
      const v = voices.find((x) => x.lang === langTag) || voices.find((x) => x.lang?.startsWith(base))
      if (v) utter.voice = v
      utter.onend = () => setSpeaking(null)
      utter.onerror = () => setSpeaking(null)
      setSpeaking(idx)
      synth.speak(utter)
    } catch { setSpeaking(null) }
  }

  // v2.39: falar com o bot — Web Speech API nativa (browser) ou plugin da APK.
  // O MediaRecorder + /api/stt (IA no servidor) foi REMOVIDO — falhava sem
  // provedor e gastava tokens.
  const toggleMic = () => {
    const sr = isCordova() ? nativeSpeech() : null
    if (sr) {
      // caminho nativo (APK) — reconhecimento do sistema devolve o texto final
      if (recording) { try { sr.stopListening() } catch { /* ignore */ } setRecording(false); return }
      if (busy) return
      setRecording(true)
      sr.startListening((matches) => {
        setRecording(false)
        const text = (matches && matches[0] || '').trim()
        if (text) void send(text)
      }, () => setRecording(false), { language: SPEECH_LANG[lang] || 'en-US', matches: 1, showPartial: false })
      return
    }
    // caminho browser — SpeechRecognition (Chrome/Edge/Safari)
    const SR = getSpeechRecognition()
    if (!SR) return
    if (recording) {
      try { recogRef.current?.stop() } catch { /* ignore */ }
      setRecording(false)
      return
    }
    if (busy) return
    try {
      const rec = new SR()
      recogRef.current = rec
      rec.lang = SPEECH_LANG[lang] || 'en-US'
      rec.continuous = false
      rec.interimResults = true
      rec.maxAlternatives = 1
      let finalText = ''
      rec.onresult = (e) => {
        finalText = ''
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i]
          if (r.isFinal) finalText += (r[0]?.transcript || '')
        }
        // sem final ainda — usa o parcial mais recente como fallback
        if (!finalText && e.results.length) {
          const last = e.results[e.results.length - 1]
          finalText = (last[0]?.transcript || '').trim()
        }
      }
      rec.onerror = () => setRecording(false)
      rec.onend = () => {
        setRecording(false)
        const text = finalText.trim()
        if (text) void send(text)
      }
      rec.start()
      setRecording(true)
    } catch { setRecording(false) }
  }

  // v2.9: abre o widget por pedido externo (Command Palette ⌘K)
  useEffect(() => {
    const open = () => setOpen(true)
    window.addEventListener('carsai:open-chat', open)
    return () => window.removeEventListener('carsai:open-chat', open)
  }, [])

  if (!enabled || route.path.startsWith('wizard')) return null

  const quickKeys = ['cb.q1', 'cb.q2', 'cb.q3', 'cb.q4', 'cb.q5', 'cb.q6']

  return (
    <>
      {/* Botão flutuante arrastável (v2.74) — toque curto abre/fecha, arrastar reposiciona (íman nas bordas) */}
      <button
        onPointerDown={onFabPointerDown}
        onClick={() => {
          if (fabMovedRef.current) { fabMovedRef.current = false; return }
          if (open) closeWin()
          else { stopSpeaking(); setOpen(true) }
        }}
        data-testid="chatbot-toggle"
        aria-label={t('cb.title')}
        className={cn(
          'fixed z-50 w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-[transform,box-shadow] duration-200 hover:scale-105 bg-stone-950 border border-white/10 touch-none select-none',
          !fabPos && 'bottom-5 right-5',
          open || closing ? 'rotate-90 scale-90' : '',
        )}
        style={fabPos ? { left: fabPos.x, top: fabPos.y } : undefined}
      >
        {open ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <img src="/logo.png" alt="CarsaiBot" className="w-9 h-9 object-contain" />
        )}
      </button>

      {/* Janela — arrastável pelo cabeçalho, redimensionável nos cantos, maximizável; fecha pelo «–», pelo X do FAB ou por novo toque no FAB (v2.76) */}
      {(open || closing) && (
        <div
          data-testid="chatbot-window"
          className={cn(
            // v2.75.1: `relative` REMOVIDO — no Tailwind v4 .relative vem DEPOIS de
            // .fixed no CSS gerado e ganhava, desligando o position:fixed (a janela
            // caía no fluxo da página e "não aparecia"). position:fixed já Ancora
            // os filhos absolute (pegas de resize) — relative é desnecessário.
            'fixed z-50 rounded-2xl border bg-background shadow-2xl flex flex-col overflow-hidden',
            closing
              ? 'animate-out fade-out-0 slide-out-to-bottom-4 duration-150'
              : 'animate-in slide-in-from-bottom-4 duration-200',
            !win && !maximized && 'bottom-24 right-4 sm:right-5 w-[calc(100vw-2rem)] sm:w-96 h-[28rem] sm:h-[30rem]',
            maximized && 'inset-2 w-auto h-auto sm:inset-4',
          )}
          style={win && !maximized ? { left: win.x, top: win.y, width: win.w, height: win.h } : undefined}
        >
          <div
            className="bg-stone-950 px-4 py-3 flex items-center gap-3 cursor-move touch-none select-none"
            onPointerDown={onWinPointerDown}
            title={t('cb.drag')}
            data-testid="chatbot-header"
          >
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="CarsaiBot" className="w-7 h-7 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-semibold text-sm">{t('cb.title')}</p>
              <p className="text-white/75 text-[11px] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {t('cb.sub')} {profile ? `· ${profile.full_name.split(' ')[0]}` : ''}
              </p>
            </div>
            {/* v2.76: o «–» FECHA a janela de vez (Requisito: "que feche como o X");
                maximizar alterna; lixeira limpa a conversa */}
            <div className="flex items-center gap-0.5 shrink-0">
              <button onClick={closeWin} aria-label={t('cb.minimize')} title={t('cb.minimize')} data-testid="chatbot-min" className="p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                <Minus className="w-4 h-4" />
              </button>
              <button onClick={() => setMaximized((m) => !m)} aria-label={maximized ? t('cb.restore') : t('cb.maximize')} title={maximized ? t('cb.restore') : t('cb.maximize')} data-testid="chatbot-max" className="p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors">
                {maximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button onClick={() => { stopSpeaking(); persist([]) }} className="p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors" aria-label={t('cb.clear')}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* conteúdo da conversa */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3" data-testid="chatbot-messages">
            {msgs.length === 0 && (
              <>
                <div className="flex items-start gap-2">
                  <div className="w-8 h-8 rounded-lg bg-stone-950 flex items-center justify-center shrink-0 mt-0.5">
                    <img src="/logo.png" alt="CarsaiBot" className="w-5 h-5 object-contain" />
                  </div>
                  <div className="bg-secondary rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm max-w-[85%]">
                    {t('cb.welcome')}
                  </div>
                </div>
                {/* v2.14: sugestões rápidas */}
                <div className="flex flex-wrap gap-1.5 pl-10" data-testid="chatbot-quick">
                  {quickKeys.map((k) => (
                    <button key={k} onClick={() => send(t(k))}
                      className="text-[11px] rounded-full border px-2.5 py-1 text-muted-foreground hover:border-orange-500 hover:text-orange-600 transition-colors">
                      {t(k)}
                    </button>
                  ))}
                </div>
              </>
            )}
            {msgs.map((m, i) => (
              <div key={i} className={cn('flex items-start gap-2', m.role === 'user' && 'flex-row-reverse')}>
                {m.role === 'user' ? (
                  <UserAvatar src={profile?.avatar_base64} name={profile?.full_name} rounded="rounded-lg" className="w-8 h-8 text-xs" frame={myFrame} />
                ) : (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 bg-stone-950">
                    <img src="/logo.png" alt="" className="w-5 h-5 object-contain" />
                  </div>
                )}
                {m.role === 'assistant' ? (
                  <div className="rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm max-w-[85%] bg-secondary group relative">
                    <Markdown>{m.content}</Markdown>
                    {m.content && ttsSupported && (
                      <button
                        onClick={() => speak(i, m.content)}
                        aria-label={speaking === i ? t('cb.stopVoice') : t('cb.speak')}
                        title={speaking === i ? t('cb.stopVoice') : t('cb.speak')}
                        data-testid={`chatbot-speak-${i}`}
                        className={cn('mt-1.5 inline-flex items-center gap-1 text-[11px] rounded-md px-1.5 py-0.5 transition-colors',
                          speaking === i ? 'bg-orange-500/15 text-orange-600 font-semibold' : 'text-muted-foreground hover:text-orange-600')}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {speaking === i && <Square className="w-3 h-3" />}
                      </button>
                    )}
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

          <div className="border-t p-2.5 flex gap-2 items-center">
            <input
              value={input}
              ref={inputRef}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={recording ? t('cb.listening') : t('cb.placeholder')}
              data-testid="chatbot-input"
              className="flex-1 text-sm rounded-xl border bg-transparent px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/40"
            />
            {micSupported && (
              <Button
                size="icon"
                variant={recording ? 'destructive' : 'outline'}
                onClick={() => toggleMic()}
                disabled={busy}
                data-testid="chatbot-mic"
                aria-label={recording ? t('cb.stopVoice') : t('cb.mic')}
                title={recording ? t('cb.stopVoice') : t('cb.mic')}
                className={cn('rounded-xl shrink-0', recording && 'animate-pulse')}
              >
                <Mic className="w-4 h-4" />
              </Button>
            )}
            <Button size="icon" onClick={() => send()} disabled={busy || !input.trim()} data-testid="chatbot-send" aria-label={t('c.send')} className="rounded-xl shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-center text-[10px] text-muted-foreground pb-1.5 -mt-0.5">
            Powered by <span className="font-semibold text-orange-600">CarsaiBot</span>
            {lastEngine ? <> · {lastEngine}</> : null}
          </p>

          {/* v2.74: pegas de redimensionamento (cantos inferiores) — escondidas quando maximizada */}
          {win && !maximized && (
            <>
              <div onPointerDown={onResizePointerDown('resize-l')} className="absolute left-0 bottom-0 w-5 h-5 cursor-nesw-resize touch-none" data-testid="chatbot-resize-l" aria-hidden>
                <Grip className="w-3.5 h-3.5 text-muted-foreground/50 absolute left-0.5 bottom-0.5 rotate-45" />
              </div>
              <div onPointerDown={onResizePointerDown('resize-r')} className="absolute right-0 bottom-0 w-5 h-5 cursor-nwse-resize touch-none" data-testid="chatbot-resize-r" aria-hidden>
                <Grip className="w-3.5 h-3.5 text-muted-foreground/50 absolute right-0.5 bottom-0.5 -rotate-45" />
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
