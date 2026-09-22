// Carsai LMS — Widget flutuante do CarsaiBot (assistente IA com contexto da página)
// v2.13: voz — ouvir as respostas (TTS) e falar com o microfone (STT)
// v2.14: IA no dispositivo (transformers.js), chips de sugestões, motor no rodapé
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X, Send, Trash2, Sparkles, Volume2, Square, Mic, Cpu, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Markdown } from '@/components/lms/markdown'
import { UserAvatar } from '@/components/lms/shared'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { cn } from '@/lib/utils'
import {
  ON_DEVICE_MODELS, deviceSupported, loadOnDevice, generateOnDevice,
  resetOnDevice, onDeviceReady, onDeviceKey, type OnDeviceKey, type OdProgress,
} from '@/lib/on-device-ai'

interface Msg { role: 'user' | 'assistant'; content: string }

const STORE_KEY = 'carsai_chat_history'
const OD_PREF_KEY = 'carsai_ondevice_ai'

type OdState = 'off' | 'loading' | 'ready' | 'error'

/** Rótulo do motor usado na última resposta (rodapé do widget) */
const ENGINE_LABEL: Record<string, string> = {
  local: 'CarsaiBrain',
  zai: 'GLM (Z.ai)',
  openai: 'OpenAI',
  groq: 'Groq',
  openrouter: 'OpenRouter',
  gemini: 'Gemini',
  custom: 'IA',
  device: 'On-device',
}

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

/** base64 em blocos (evita estouro de pilha com áudio longo) */
function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  const chunks: string[] = []
  const step = 0x8000
  for (let i = 0; i < bytes.length; i += step) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + step)))
  }
  return btoa(chunks.join(''))
}

// ── v2.36: voz na app nativa (APK) — STT nativo via cordova-plugin-speechrecognition.
// O MediaRecorder/getUserMedia do WebView é instável; o plugin usa o reconhecimento
// do sistema (Google) e devolve texto final — sem roundtrip /api/stt.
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

export function ChatbotWidget() {
  const { t, lang } = useI18n()
  const { settings, profile, route } = useApp()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  // v2.13: voz
  const [speaking, setSpeaking] = useState<number | null>(null) // índice da mensagem a ser lida
  const [recording, setRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)
  // v2.14: IA no dispositivo + motor da última resposta
  const [odPanel, setOdPanel] = useState(false)
  const [odState, setOdState] = useState<OdState>('off')
  const [odKey, setOdKey] = useState<OnDeviceKey>('multi')
  const [odPct, setOdPct] = useState(0)
  const [lastEngine, setLastEngine] = useState<string>('')

  const enabled = settings.chatbot_enabled !== false
  // v2.36: micro suportado — via WebView (web/PWA) OU via plugin nativo (APK)
  const webMic = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined'
  const [natSTT, setNatSTT] = useState<boolean>(() => isCordova() && !!nativeSpeech())
  useEffect(() => {
    if (!isCordova() || natSTT) return
    const check = () => setNatSTT(!!nativeSpeech())
    document.addEventListener('deviceready', check)
    check()
    return () => document.removeEventListener('deviceready', check)
  }, [natSTT])
  const micSupported = webMic || natSTT

  const stopAudio = () => {
    try { audioRef.current?.pause() } catch { /* ignore */ }
    audioRef.current = null
    setSpeaking(null)
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY)
      const parsed = saved ? (JSON.parse(saved) as { msgs: Msg[]; at: number }) : null
      if (parsed && Date.now() - parsed.at < 3600_000) setMsgs(parsed.msgs)
      const od = localStorage.getItem(OD_PREF_KEY)
      if (od === 'small' || od === 'multi') setOdKey(od)
    } catch { /* ignore */ }
    return () => { try { audioRef.current?.pause() } catch { /* ignore */ } }
  }, [])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs, open, odPanel])

  const persist = (m: Msg[]) => {
    setMsgs(m)
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ msgs: m, at: Date.now() })) } catch { /* ignore */ }
  }

  // ── v2.14: activar/desligar a IA no dispositivo ──
  const enableOd = async (key: OnDeviceKey) => {
    setOdKey(key)
    try { localStorage.setItem(OD_PREF_KEY, key) } catch { /* ignore */ }
    if (onDeviceReady() && onDeviceKey() === key) { setOdState('ready'); return }
    setOdState('loading')
    setOdPct(0)
    const filePct: Record<string, number> = {}
    try {
      await loadOnDevice(key, (p: OdProgress) => {
        if (typeof p.progress === 'number' && p.file) {
          filePct[p.file] = p.progress
          const vals = Object.values(filePct)
          setOdPct(Math.min(99, Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)))
        } else if (p.status === 'ready') setOdPct(100)
      })
      setOdPct(100)
      setOdState('ready')
    } catch {
      setOdState('error')
    }
  }
  const disableOd = () => {
    resetOnDevice()
    setOdState('off')
    try { localStorage.setItem(OD_PREF_KEY, 'off') } catch { /* ignore */ }
  }

  const send = async (override?: string) => {
    const text = (typeof override === 'string' ? override : input).trim()
    if (!text || busy) return
    stopAudio()
    const next: Msg[] = [...msgs, { role: 'user', content: text }]
    persist(next)
    setInput('')
    setBusy(true)
    try {
      // v2.14: IA no dispositivo primeiro (quando activa e pronta)
      if (odState === 'ready') {
        try {
          let acc = ''
          const sys = {
            role: 'system' as const,
            content: 'You are CarsaiBot, the assistant of the Carsai LMS platform (courses, enrolments, payments, certificates, points). Reply in the SAME language the user writes in. Be concise, friendly and helpful.',
          }
          const txt = await generateOnDevice(
            [sys, ...next.slice(-4).map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }))],
            (d) => { acc += d; setMsgs([...next, { role: 'assistant', content: acc }]) },
          )
          const final = (txt || acc || '⚠️').trim()
          setLastEngine('device')
          persist([...next, { role: 'assistant', content: final }])
          return
        } catch { /* modelo falhou — segue para a API */ }
      }
      // v2.9: streaming token a token — a mensagem do assistente cresce em tempo real
      let acc = ''
      setMsgs([...next, { role: 'assistant', content: '' }])
      const { engine } = await api.chatStream(next, collectPageContext(), (delta) => {
        acc += delta
        setMsgs([...next, { role: 'assistant', content: acc }])
      }, lang)
      setLastEngine(engine || '')
      persist([...next, { role: 'assistant', content: acc || '⚠️ Resposta vazia' }])
    } catch (e) {
      persist([...next, { role: 'assistant', content: `⚠️ ${e instanceof Error ? e.message : 'Erro de ligação'}` }])
    } finally {
      setBusy(false)
    }
  }

  // v2.13: ouvir a resposta do bot (TTS)
  const speak = async (idx: number, content: string) => {
    if (speaking === idx) { stopAudio(); return }
    stopAudio()
    setSpeaking(idx)
    try {
      const blob = await api.tts(content)
      const audio = new Audio(URL.createObjectURL(blob))
      audioRef.current = audio
      audio.onended = () => setSpeaking(null)
      audio.onerror = () => setSpeaking(null)
      await audio.play()
    } catch {
      setSpeaking(null)
    }
  }

  // v2.13: falar com o bot (STT via MediaRecorder)
  // v2.36: na app Android usa o reconhecimento nativo (cordovaplugin-speechrecognition)
  const toggleMic = async () => {
    const sr = isCordova() ? nativeSpeech() : null
    if (sr) {
      // caminho nativo — reconhecimento do sistema devolve o texto final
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
    if (recording) {
      try { recorderRef.current?.stop() } catch { /* ignore */ }
      setRecording(false)
      return
    }
    if (transcribing || busy) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop())
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
        if (blob.size < 2000) return // gravação demasiado curta — ignora
        setTranscribing(true)
        try {
          const b64 = bufferToBase64(await blob.arrayBuffer())
          const { text } = await api.stt(b64)
          if (text && text.trim()) await send(text.trim())
        } catch { /* falha silenciosa — o utilizador pode escrever */ } finally {
          setTranscribing(false)
        }
      }
      recorderRef.current = rec
      rec.start()
      setRecording(true)
    } catch { /* permissão negada ou erro — ignora */ }
  }

  // v2.9: abre o widget por pedido externo (Command Palette ⌘K)
  useEffect(() => {
    const open = () => setOpen(true)
    window.addEventListener('carsai:open-chat', open)
    return () => window.removeEventListener('carsai:open-chat', open)
  }, [])

  if (!enabled || route.path.startsWith('wizard')) return null

  const quickKeys = ['cb.q1', 'cb.q2', 'cb.q3', 'cb.q4']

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
            {/* v2.14: IA no dispositivo */}
            <button
              onClick={() => setOdPanel(!odPanel)}
              className="text-white/80 hover:text-white relative shrink-0"
              aria-label={t('cb.odTitle')}
              title={t('cb.odTitle')}
              data-testid="chatbot-od-btn"
            >
              <Cpu className="w-4 h-4" />
              {odState === 'ready' && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500" />}
            </button>
            <button onClick={() => { stopAudio(); persist([]) }} className="text-white/80 hover:text-white shrink-0" aria-label={t('cb.clear')}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* v2.14: painel da IA no dispositivo */}
          {odPanel && (
            <div className="border-t px-3 py-2.5 space-y-2 text-xs bg-secondary/40" data-testid="chatbot-od-panel">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5" /> {t('cb.odTitle')}</p>
                {odState === 'ready' && (
                  <button onClick={disableOd} className="text-[11px] rounded-md border px-2 py-0.5 hover:bg-secondary shrink-0">
                    {t('cb.odOff')}
                  </button>
                )}
              </div>
              <p className="text-muted-foreground leading-snug">{t('cb.odDesc')}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(['multi', 'small'] as OnDeviceKey[]).map((k) => (
                  <button key={k} disabled={odState === 'loading'}
                    onClick={() => enableOd(k)}
                    className={cn('rounded-lg border px-2 py-1.5 text-left transition-colors',
                      odKey === k ? 'border-orange-500 bg-orange-500/10' : 'hover:bg-secondary')}>
                    <span className="font-semibold block">{t(k === 'multi' ? 'cb.odMulti' : 'cb.odSmall')}</span>
                    <span className="text-[10px] text-muted-foreground">{ON_DEVICE_MODELS[k].size} · {k === 'multi' ? 'PT/ES/FR/DE/AR/ZH' : 'EN'}</span>
                  </button>
                ))}
              </div>
              {odState === 'off' && deviceSupported() && (
                <Button size="sm" className="w-full" onClick={() => enableOd(odKey)} data-testid="od-enable">
                  <Cpu className="w-3.5 h-3.5 mr-1.5" /> {t('cb.odLoad')} ({ON_DEVICE_MODELS[odKey].size})
                </Button>
              )}
              {odState === 'loading' && (
                <div className="space-y-1">
                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full bg-orange-500 transition-all" style={{ width: `${odPct}%` }} />
                  </div>
                  <p className="text-[10px] text-muted-foreground">{t('cb.odLoading')} {odPct}%</p>
                </div>
              )}
              {odState === 'ready' && (
                <p className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {t('cb.odReady')}
                </p>
              )}
              {odState === 'error' && <p className="text-rose-600">{t('cb.odError')}</p>}
              {!deviceSupported() && <p className="text-muted-foreground">{t('cb.odUnsupported')}</p>}
            </div>
          )}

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
                  <UserAvatar src={profile?.avatar_base64} name={profile?.full_name} rounded="rounded-lg" className="w-8 h-8 text-xs" />
                ) : (
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 bg-stone-950">
                    <img src="/logo.png" alt="" className="w-5 h-5 object-contain" />
                  </div>
                )}
                {m.role === 'assistant' ? (
                  <div className="rounded-xl rounded-tl-sm px-3.5 py-2.5 text-sm max-w-[85%] bg-secondary group relative">
                    <Markdown>{m.content}</Markdown>
                    {m.content && (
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
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={recording ? t('cb.listening') : transcribing ? t('cb.transcribe') : t('cb.placeholder')}
              data-testid="chatbot-input"
              className="flex-1 text-sm rounded-xl border bg-transparent px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-orange-500/40"
            />
            {micSupported && (
              <Button
                size="icon"
                variant={recording ? 'destructive' : 'outline'}
                onClick={() => void toggleMic()}
                disabled={busy || transcribing}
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
            {lastEngine && ENGINE_LABEL[lastEngine] ? <> · {ENGINE_LABEL[lastEngine]}</> : null}
          </p>
        </div>
      )}
    </>
  )
}
