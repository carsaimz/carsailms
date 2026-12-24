// Carsai Academy — v2.176 (ET): FERRAMENTAS do Laboratório — agora organizadas
// EXACTAMENTE como a página /tools: catálogo de cartões (ícone colorido em cima,
// nome, descrição) e, ao clicar, a ferramenta abre numa vista centrada com o
// ícone acima do título e um botão «voltar». v2.176 adiciona 8 ferramentas
// (hashes SHA, JWT, URL, entidades HTML, diff, CSV⇄JSON, timestamp, caixas de
// texto) — 13 no total, todas 100% client-side, 0 download.
'use client'
import React, { useMemo, useState } from 'react'
import {
  Braces, Binary, Fingerprint, Regex, Palette, Hash, KeyRound, Link2, Code,
  GitCompare, Table2, Clock, CaseSensitive, Copy, Check, ChevronLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type LucideIcon = React.ComponentType<{ className?: string }>

function CopyBtn({ text, label }: { text: string; label: string }) {
  const { t } = useI18n()
  const [ok, setOk] = useState(false)
  return (
    <Button size="sm" variant="outline" className="gap-1.5" onClick={async () => {
      try { await navigator.clipboard.writeText(text) } catch { /* clipboard bloqueado */ }
      setOk(true); setTimeout(() => setOk(false), 1200)
    }} aria-label={label}>
      {ok ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      <span className="text-xs">{ok ? t('lab.copied') : t('lab.copy')}</span>
    </Button>
  )
}

const textAreaCls = 'w-full h-28 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60'
const preCls = 'rounded-lg border bg-muted/30 p-3 font-mono text-xs overflow-auto max-h-52 whitespace-pre-wrap'

// ── Dados: JSON ──────────────────────────────────────────────────────────────
function JsonTool() {
  const { t } = useI18n()
  const [src, setSrc] = useState('{"plataforma":"Carsai Academy","pais":"Moçambique","lab":true}')
  const [out, setOut] = useState<string>('')
  const [err, setErr] = useState<string>('')
  const act = (mode: 'fmt' | 'min') => {
    try {
      const o = JSON.parse(src)
      setOut(mode === 'fmt' ? JSON.stringify(o, null, 2) : JSON.stringify(o))
      setErr('')
    } catch (e) { setErr(e instanceof Error ? e.message : 'JSON inválido'); setOut('') }
  }
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.json.in')} data-testid="lab-json-in" value={src} onChange={(e) => setSrc(e.target.value)} className={textAreaCls} />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => act('fmt')}><Braces className="w-3.5 h-3.5" /> {t('lab.json.fmt')}</Button>
        <Button size="sm" variant="outline" onClick={() => act('min')}>{t('lab.json.min')}</Button>
        <CopyBtn text={out} label={t('lab.copy')} />
      </div>
      {err && <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {err}</p>}
      {!err && out && <pre aria-label={t('lab.json.out')} data-testid="lab-json-out" className={preCls}>{out}</pre>}
    </div>
  )
}

function Base64Tool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('Carsai Academy — Lab')
  const enc = (() => { try { return btoa(unescape(encodeURIComponent(txt))) } catch { return '' } })()
  const dec = (() => { try { return decodeURIComponent(escape(atob(txt))) } catch { return '' } })()
  const looksB64 = /^[A-Za-z0-9+/=]+\s*$/.test(txt) && txt.length % 4 === 0 && dec && dec !== txt
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.b64.in')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-20 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground w-10 pt-2">{t('lab.b64.enc')}</span>
          <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs">{enc}</code>
          <CopyBtn text={enc} label={t('lab.copy')} />
        </div>
        {looksB64 && (
          <div className="flex items-start gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground w-10 pt-2">{t('lab.b64.dec')}</span>
            <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs">{dec}</code>
            <CopyBtn text={dec} label={t('lab.copy')} />
          </div>
        )}
      </div>
    </div>
  )
}

function UuidTool() {
  const { t } = useI18n()
  const [v, setV] = useState(() => crypto.randomUUID())
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 px-3 py-2 font-mono text-sm" data-testid="lab-uuid">{v}</code>
        <CopyBtn text={v} label={t('lab.copy')} />
        <Button size="sm" onClick={() => setV(crypto.randomUUID())}><Fingerprint className="w-3.5 h-3.5" /> {t('lab.uuid.new')}</Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('lab.uuid.hint')}</p>
    </div>
  )
}

// ── Texto e busca ────────────────────────────────────────────────────────────
function RegexTool() {
  const { t } = useI18n()
  const [pat, setPat] = useState('^\\+258\\d{9}$')
  const [flags, setFlags] = useState('')
  const [txt, setTxt] = useState('+258841234567\n84/123/4567\n+25884123456')
  const res = useMemo(() => {
    try {
      const re = new RegExp(pat, flags.includes('g') ? flags : flags + 'g')
      const m = [...txt.matchAll(re)].map((x) => x[0])
      return { ok: true as const, m }
    } catch (e) { return { ok: false as const, e: e instanceof Error ? e.message : 'regex inválida' } }
  }, [pat, flags, txt])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-mono text-sm text-muted-foreground">/</span>
        <input aria-label={t('lab.regex.pat')} value={pat} onChange={(e) => setPat(e.target.value)} data-testid="lab-regex-pat"
          className="flex-1 min-w-40 rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-ring/60" />
        <span className="font-mono text-sm text-muted-foreground">/</span>
        <input aria-label={t('lab.regex.flags')} value={flags} onChange={(e) => setFlags(e.target.value.replace(/[^gimsuy]/g, ''))}
          className="w-16 rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-ring/60" placeholder="g" />
      </div>
      <textarea aria-label={t('lab.regex.txt')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-24 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div aria-live="polite">
        {res.ok
          ? <p className="text-sm" data-testid="lab-regex-res">{t('lab.regex.hits')}: <strong>{res.m.length}</strong>{res.m.length > 0 && <> — <code className="font-mono text-primary">{res.m.slice(0, 10).join(', ')}</code></>}</p>
          : <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {res.e}</p>}
      </div>
    </div>
  )
}

// ── v2.176: Hashes SHA (WebCrypto) ───────────────────────────────────────────
const HEX = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

function HashTool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('Carsai Academy')
  const [algo, setAlgo] = useState<'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'>('SHA-256')
  const [hash, setHash] = useState('')
  React.useEffect(() => {
    let alive = true
    crypto.subtle.digest(algo, new TextEncoder().encode(txt))
      .then((buf) => { if (alive) setHash(HEX(buf)) })
      .catch(() => { if (alive) setHash('') })
    return () => { alive = false }
  }, [txt, algo])
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.tool.hash')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-20 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div className="flex flex-wrap gap-2 items-center" role="group" aria-label={algo}>
        {(['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const).map((a) => (
          <button key={a} type="button" onClick={() => setAlgo(a)} aria-pressed={algo === a}
            className={cn('rounded-lg border px-2.5 py-1 font-mono text-xs transition', algo === a ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-secondary')}>
            {a}
          </button>
        ))}
      </div>
      <div className="flex items-start gap-2">
        <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs" data-testid="lab-hash-out">{hash}</code>
        <CopyBtn text={hash} label={t('lab.copy')} />
      </div>
    </div>
  )
}

// ── v2.176: Decodificador JWT ────────────────────────────────────────────────
const b64url = (s: string) => {
  const norm = s.replace(/-/g, '+').replace(/_/g, '/')
  const pad = norm + '='.repeat((4 - (norm.length % 4)) % 4)
  return decodeURIComponent(escape(atob(pad)))
}

function JwtTool() {
  const [tok, setTok] = useState('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbHVuby0xIiwibm9tZSI6IkFtaW5hIiwiZXhwIjoxOTk5OTk5OTk5fQ.tok')
  const res = useMemo(() => {
    try {
      const parts = tok.trim().split('.')
      if (parts.length < 2) return { ok: false as const, e: 'um JWT tem 3 partes separadas por «.»' }
      const header = JSON.parse(b64url(parts[0]))
      const payload = JSON.parse(b64url(parts[1]))
      return { ok: true as const, header, payload }
    } catch (e) { return { ok: false as const, e: e instanceof Error ? e.message : 'JWT inválido' } }
  }, [tok])
  return (
    <div className="space-y-3">
      <textarea aria-label="JWT" value={tok} onChange={(e) => setTok(e.target.value)} className={textAreaCls} />
      {res.ok ? (
        <div className="space-y-2">
          <div className="rounded-lg border bg-sky-500/5 border-sky-500/30 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">header</p>
            <pre className="font-mono text-xs overflow-auto whitespace-pre-wrap">{JSON.stringify(res.header, null, 2)}</pre>
          </div>
          <div className="rounded-lg border bg-emerald-500/5 border-emerald-500/30 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">payload</p>
            <pre className="font-mono text-xs overflow-auto whitespace-pre-wrap" data-testid="lab-jwt-payload">{JSON.stringify(res.payload, null, 2)}</pre>
            {typeof res.payload.exp === 'number' && (
              <p className="text-[11px] text-muted-foreground mt-1.5">exp → {new Date(res.payload.exp * 1000).toLocaleString()}</p>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">JWT decodificado — a assinatura não é verificada aqui (ferramenta de leitura).</p>
        </div>
      ) : <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {res.e}</p>}
    </div>
  )
}

// ── v2.176: URL encode/decode ────────────────────────────────────────────────
function UrlTool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('https://carsailms.vercel.app/cursos?q=programação&page=2')
  const enc = (() => { try { return encodeURIComponent(txt) } catch { return '' } })()
  const dec = (() => { try { return decodeURIComponent(txt.replace(/\+/g, ' ')) } catch { return '' } })()
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.tool.url')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-20 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      {([ [t('lab.tool.enc'), enc, 'lab-url-enc'], [t('lab.tool.dec'), dec, 'lab-url-dec'] ] as const).map(([label, val, tid]) => (
        <div key={tid} className="flex items-start gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground w-20 pt-2 shrink-0">{label}</span>
          <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs" data-testid={tid}>{val}</code>
          <CopyBtn text={val} label={t('lab.copy')} />
        </div>
      ))}
    </div>
  )
}

// ── v2.176: Entidades HTML ───────────────────────────────────────────────────
function EntitiesTool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('<p class="ax">Moçambique & cia</p>')
  const enc = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  const dec = (() => {
    try { return new DOMParser().parseFromString(txt, 'text/html').documentElement.textContent || '' } catch { return '' }
  })()
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.tool.entities')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-20 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      {([ [t('lab.tool.enc'), enc, 'lab-ent-enc'], [t('lab.tool.dec'), dec, 'lab-ent-dec'] ] as const).map(([label, val, tid]) => (
        <div key={tid} className="flex items-start gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground w-20 pt-2 shrink-0">{label}</span>
          <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs" data-testid={tid}>{val}</code>
          <CopyBtn text={val} label={t('lab.copy')} />
        </div>
      ))}
    </div>
  )
}

// ── v2.176: Diff de texto (LCS por linhas) ───────────────────────────────────
type DiffOp = { t: '=' | '+' | '-'; text: string }

function diffLines(a: string[], b: string[]): DiffOp[] | null {
  const n = a.length, m = b.length
  if (n * m > 400000) return null
  const dp: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const ops: DiffOp[] = []
  let i = 0, j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) { ops.push({ t: '=', text: a[i] }); i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: '-', text: a[i] }); i++ }
    else { ops.push({ t: '+', text: b[j] }); j++ }
  }
  while (i < n) { ops.push({ t: '-', text: a[i] }); i++ }
  while (j < m) { ops.push({ t: '+', text: b[j] }); j++ }
  return ops
}

function DiffTool() {
  const [a, setA] = useState('function soma(a, b) {\n  return a + b\n}')
  const [b, setB] = useState('function soma(a, b) {\n  // soma dois números\n  return a + b\n}')
  const ops = useMemo(() => diffLines(a.split('\n'), b.split('\n')), [a, b])
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <textarea aria-label="A" value={a} onChange={(e) => setA(e.target.value)} className={cn(textAreaCls, 'h-32')} />
        <textarea aria-label="B" value={b} onChange={(e) => setB(e.target.value)} className={cn(textAreaCls, 'h-32')} />
      </div>
      {ops === null
        ? <p className="text-xs text-rose-600 font-mono" role="alert">⚠ textos demasiado grandes para comparar</p>
        : (
          <div className="rounded-lg border font-mono text-xs overflow-auto max-h-52" data-testid="lab-diff-out">
            {ops.map((o, i) => (
              <div key={i} className={cn('px-3 py-0.5 whitespace-pre-wrap',
                o.t === '+' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : o.t === '-' ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'text-muted-foreground')}>
                {o.t === '=' ? '  ' : o.t === '+' ? '+ ' : '− '}{o.text || ' '}
              </div>
            ))}
          </div>
        )}
    </div>
  )
}

// ── v2.176: CSV ⇄ JSON ───────────────────────────────────────────────────────
const parseCsv = (src: string): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQ = false
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (inQ) {
      if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i++ } else inQ = false }
      else cell += c
    } else if (c === '"') inQ = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = '' }
    else if (c === '\r') { /* ignora */ }
    else cell += c
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row) }
  return rows.filter((r) => !(r.length === 1 && r[0] === ''))
}

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function CsvJsonTool() {
  const { t } = useI18n()
  const [csv, setCsv] = useState('nome,cidade,nota\nAmina,Maputo,16.5\nChico,Beira,12')
  const [json, setJson] = useState('[{"nome":"Amina","cidade":"Maputo","nota":16.5},{"nome":"Chico","cidade":"Beira","nota":12}]')
  const [dir, setDir] = useState<'c2j' | 'j2c'>('c2j')
  const out = useMemo(() => {
    try {
      if (dir === 'c2j') {
        const rows = parseCsv(csv)
        if (!rows.length) return ''
        const [head, ...body] = rows
        return JSON.stringify(body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? '']))), null, 2)
      }
      const parsed = JSON.parse(json)
      if (!Array.isArray(parsed) || !parsed.length || typeof parsed[0] !== 'object') return '⚠ precisa de um array de objetos'
      const head = [...new Set(parsed.flatMap((o) => Object.keys(o)))]
      return [head.map(csvCell).join(','), ...parsed.map((o) => head.map((h) => csvCell(o[h])).join(','))].join('\n')
    } catch (e) { return `⚠ ${e instanceof Error ? e.message : 'entrada inválida'}` }
  }, [dir, csv, json])
  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-lg border p-0.5 bg-muted/40" role="tablist" aria-label="CSV/JSON">
        <button type="button" role="tab" aria-selected={dir === 'c2j'} onClick={() => setDir('c2j')} className={cn('rounded-md px-3 py-1.5 text-xs font-semibold transition', dir === 'c2j' ? 'bg-background shadow-sm' : 'text-muted-foreground')}>CSV → JSON</button>
        <button type="button" role="tab" aria-selected={dir === 'j2c'} onClick={() => setDir('j2c')} className={cn('rounded-md px-3 py-1.5 text-xs font-semibold transition', dir === 'j2c' ? 'bg-background shadow-sm' : 'text-muted-foreground')}>JSON → CSV</button>
      </div>
      {dir === 'c2j'
        ? <textarea aria-label="CSV" value={csv} onChange={(e) => setCsv(e.target.value)} className="w-full h-24 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
        : <textarea aria-label="JSON" value={json} onChange={(e) => setJson(e.target.value)} className="w-full h-24 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />}
      <div className="flex items-start gap-2">
        <pre className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 p-2.5 font-mono text-xs overflow-auto max-h-44 whitespace-pre-wrap" data-testid="lab-csvjson-out">{out}</pre>
        <CopyBtn text={out} label={t('lab.copy')} />
      </div>
    </div>
  )
}

// ── v2.176: Timestamp ────────────────────────────────────────────────────────
function TimestampTool() {
  const { t } = useI18n()
  const [v, setV] = useState(() => String(Math.floor(Date.now() / 1000)))
  const [iso, setIso] = useState('')
  const parsed = useMemo(() => {
    const n = Number(v.trim())
    if (!Number.isFinite(n) || v.trim() === '') return null
    const ms = Math.abs(n) > 1e12 ? n : n * 1000
    const d = new Date(ms)
    return Number.isNaN(+d) ? null : d
  }, [v])
  const fromIso = useMemo(() => {
    if (!iso.trim()) return null
    const d = new Date(iso)
    return Number.isNaN(+d) ? null : d
  }, [iso])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <input aria-label="unix" value={v} onChange={(e) => setV(e.target.value)} data-testid="lab-ts-in"
          className="w-44 rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-ring/60" placeholder="1733560000" />
        <Button size="sm" variant="outline" onClick={() => setV(String(Math.floor(Date.now() / 1000)))}><Clock className="w-3.5 h-3.5" /> {t('lab.tool.now')}</Button>
      </div>
      {parsed && (
        <div className="space-y-1.5 text-sm font-mono" data-testid="lab-ts-out">
          <p className="rounded-lg border bg-muted/30 px-2.5 py-1.5 break-all">{parsed.toLocaleString()}</p>
          <p className="rounded-lg border bg-muted/30 px-2.5 py-1.5 break-all">{parsed.toISOString()}</p>
        </div>
      )}
      {!parsed && v.trim() !== '' && <p className="text-xs text-rose-600 font-mono" role="alert">⚠ número inválido (segundos ou milissegundos)</p>}
      <div className="flex flex-wrap gap-2 items-center">
        <input aria-label="ISO" type="datetime-local" value={iso} onChange={(e) => setIso(e.target.value)}
          className="rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-ring/60" />
        {fromIso && <code className="rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm" data-testid="lab-ts-unix">{Math.floor(+fromIso / 1000)}</code>}
      </div>
    </div>
  )
}

// ── v2.176: Caixas de texto ──────────────────────────────────────────────────
const splitWords = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean)

function TextCaseTool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('laboratório carsai lms')
  const w = splitWords(txt)
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
  const variants: [string, string][] = [
    ['UPPER', txt.toUpperCase()],
    ['lower', txt.toLowerCase()],
    ['Title', txt.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())],
    ['camelCase', w.length ? w[0].toLowerCase() + w.slice(1).map(cap).join('') : ''],
    ['PascalCase', w.map(cap).join('')],
    ['snake_case', w.map((x) => x.toLowerCase()).join('_')],
    ['kebab-case', w.map((x) => x.toLowerCase()).join('-')],
  ]
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.tool.case')} value={txt} onChange={(e) => setTxt(e.target.value)} className="w-full h-16 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div className="space-y-1.5">
        {variants.map(([name, val]) => (
          <div key={name} className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-[11px] font-semibold text-muted-foreground">{name}</span>
            <code className="flex-1 min-w-0 break-all rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-xs" data-testid={`lab-case-${name}`}>{val}</code>
            <CopyBtn text={val} label={t('lab.copy')} />
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Design ───────────────────────────────────────────────────────────────────
function ColorTool() {
  const { t } = useI18n()
  const [hex, setHex] = useState('#e11d48')
  const rgb = useMemo(() => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
    if (!m) return null
    const n = parseInt(m[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
  }, [hex])
  const hsl = useMemo(() => {
    if (!rgb) return null
    const r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
    let h = 0
    if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360 }
    const l = (mx + mn) / 2
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) }
  }, [rgb])
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <input type="color" aria-label={t('lab.color.pick')} value={rgb ? hex : '#e11d48'} onChange={(e) => setHex(e.target.value)} className="w-12 h-12 rounded-xl border cursor-pointer bg-transparent" data-testid="lab-color-pick" />
        <input aria-label={t('lab.color.hex')} value={hex} onChange={(e) => setHex(e.target.value)}
          className="w-32 rounded-lg border bg-muted/30 px-2.5 py-1.5 font-mono text-sm outline-none focus:border-ring/60" />
        <div className="w-12 h-12 rounded-xl border shadow-inner" style={{ background: rgb ? hex : 'transparent' }} aria-hidden />
      </div>
      {rgb && hsl ? (
        <div className="flex flex-wrap gap-2 text-sm font-mono" data-testid="lab-color-out">
          <code className="rounded-lg border bg-muted/30 px-2.5 py-1.5">rgb({rgb.r}, {rgb.g}, {rgb.b})</code>
          <code className="rounded-lg border bg-muted/30 px-2.5 py-1.5">hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</code>
          <code className="rounded-lg border bg-muted/30 px-2.5 py-1.5">oklch(0.{Math.round((0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 2.55)} 0 0)</code>
        </div>
      ) : <p className="text-xs text-rose-600 font-mono" role="alert">⚠ HEX inválido</p>}
    </div>
  )
}

// ── Catálogo (mesmo padrão da página /tools) ─────────────────────────────────
type ToolId = 'json' | 'b64' | 'uuid' | 'regex' | 'hash' | 'jwt' | 'url' | 'entities' | 'diff' | 'csvjson' | 'time' | 'case' | 'color'

const LAB_TOOLS: { id: ToolId; icon: LucideIcon; nameKey: string; descKey: string; accent: string; Comp: React.ComponentType }[] = [
  { id: 'json', icon: Braces, nameKey: 'lab.json.title', descKey: 'lab.json.desc', accent: 'text-emerald-600 bg-emerald-500/10', Comp: JsonTool },
  { id: 'b64', icon: Binary, nameKey: 'lab.b64.title', descKey: 'lab.b64.desc', accent: 'text-sky-600 bg-sky-500/10', Comp: Base64Tool },
  { id: 'uuid', icon: Fingerprint, nameKey: 'lab.uuid.title', descKey: 'lab.uuid.desc', accent: 'text-violet-600 bg-violet-500/10', Comp: UuidTool },
  { id: 'regex', icon: Regex, nameKey: 'lab.regex.title', descKey: 'lab.regex.desc', accent: 'text-rose-600 bg-rose-500/10', Comp: RegexTool },
  { id: 'hash', icon: Hash, nameKey: 'lab.tool.hash', descKey: 'lab.tool.hashDesc', accent: 'text-cyan-600 bg-cyan-500/10', Comp: HashTool },
  { id: 'jwt', icon: KeyRound, nameKey: 'lab.tool.jwt', descKey: 'lab.tool.jwtDesc', accent: 'text-amber-600 bg-amber-500/10', Comp: JwtTool },
  { id: 'url', icon: Link2, nameKey: 'lab.tool.url', descKey: 'lab.tool.urlDesc', accent: 'text-blue-600 bg-blue-500/10', Comp: UrlTool },
  { id: 'entities', icon: Code, nameKey: 'lab.tool.entities', descKey: 'lab.tool.entitiesDesc', accent: 'text-fuchsia-600 bg-fuchsia-500/10', Comp: EntitiesTool },
  { id: 'diff', icon: GitCompare, nameKey: 'lab.tool.diff', descKey: 'lab.tool.diffDesc', accent: 'text-teal-600 bg-teal-500/10', Comp: DiffTool },
  { id: 'csvjson', icon: Table2, nameKey: 'lab.tool.csvjson', descKey: 'lab.tool.csvjsonDesc', accent: 'text-lime-600 bg-lime-500/10', Comp: CsvJsonTool },
  { id: 'time', icon: Clock, nameKey: 'lab.tool.time', descKey: 'lab.tool.timeDesc', accent: 'text-orange-600 bg-orange-500/10', Comp: TimestampTool },
  { id: 'case', icon: CaseSensitive, nameKey: 'lab.tool.case', descKey: 'lab.tool.caseDesc', accent: 'text-indigo-600 bg-indigo-500/10', Comp: TextCaseTool },
  { id: 'color', icon: Palette, nameKey: 'lab.color.title', descKey: 'lab.color.desc', accent: 'text-pink-600 bg-pink-500/10', Comp: ColorTool },
]

export function ToolsBench() {
  const { t } = useI18n()
  const [open, setOpen] = useState<ToolId | null>(null)
  const tool = LAB_TOOLS.find((x) => x.id === open)
  if (open && tool) {
    const View = tool.Comp
    return (
      <div className="max-w-3xl mx-auto" data-testid="lab-tool-open">
        <Button variant="ghost" size="sm" className="-ml-2 mb-3 gap-1" onClick={() => setOpen(null)} data-testid="lab-tool-back">
          <ChevronLeft className="w-4 h-4" /> {t('lab.tools.all')}
        </Button>
        <div className="flex flex-col items-center text-center gap-2.5 mb-6">
          <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', tool.accent)}>
            <tool.icon className="w-6 h-6" aria-hidden />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t(tool.nameKey)}</h2>
            <p className="text-sm text-muted-foreground max-w-md">{t(tool.descKey)}</p>
          </div>
        </div>
        <Card className="carsai-panel py-0 rounded-2xl carsai-card-glow" data-testid={`lab-tool-${tool.id}`}>
          <CardContent className="p-5"><View /></CardContent>
        </Card>
      </div>
    )
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="lab-tools">
      {LAB_TOOLS.map((tl) => (
        <button key={tl.id} onClick={() => setOpen(tl.id)} data-testid={`lab-tool-card-${tl.id}`}
          className="group text-left rounded-2xl border bg-card p-5 transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-md">
          <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center mb-3', tl.accent)}>
            <tl.icon className="w-6 h-6" aria-hidden />
          </div>
          <p className="font-semibold group-hover:text-primary transition-colors min-w-0 break-words">{t(tl.nameKey)}</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t(tl.descKey)}</p>
        </button>
      ))}
    </div>
  )
}
