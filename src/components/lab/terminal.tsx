// Carsai Academy — v2.176 (ET): TERMINAL & LINUX — dois modos:
//   · SIMULADO — ash/busybox 100% JS, sistema de ficheiros em memória, ~30
//     comandos (só no navegador, sempre disponível);
//   · REAL — dentro da app Android, o plugin nativo carsai-capacitor-alpine-terminal
//     executa um Alpine Linux verdadeiro por proot (arquitectura XCoder), com
//     instalação opcional num clique. A lógica de sessão vive no hook
//     useAlpineSession, partilhado com o Python real (área Python).
'use client'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TerminalSquare, X, MonitorSmartphone, HardDriveDownload, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { useRouter } from 'next/navigation'
import { AlpineTerminal, isRealTerminalAvailable, type AlpineTerminalStatus, type AlpineTerminalProgress } from '@/lib/native-terminal'
import type { PluginListenerHandle } from '@capacitor/core'

// ─────────────────────────────────────────────────────────────────────────────
// Terminal simulado (100% JS)
// ─────────────────────────────────────────────────────────────────────────────
type FsNode = { type: 'dir'; children: Record<string, FsNode> } | { type: 'file'; content: string }

function alpineFs(): FsNode {
  const f = (content: string): FsNode => ({ type: 'file', content })
  const d = (children: Record<string, FsNode> = {}): FsNode => ({ type: 'dir', children })
  return d({
    home: d({ aluno: d({
      'leiame.txt': f('Bem-vindo ao terminal Alpine do Laboratório Carsai Academy.\n\nComandos úteis para começar:\n  ls          listar ficheiros\n  cd pasta    entrar numa pasta\n  cat ficheiro  mostrar o conteúdo\n  apk add gcc   instalar um pacote (simulado)\n  ajuda       lista todos os comandos\n\nPratica aqui à vontade — nada disto sai do teu navegador.'),
      'poesia.txt': f('O Impala corre no mato de Gaza,\ne o Maxixe dança na baía.\nMoçambique é um código aberto\nque todos podemos compilar.'),
      projetos: d({
        'ola.js': f('console.log("Olá, mundo!")'),
        'soma.py': f('def soma(a, b):\n    return a + b'),
        'site': d({ 'index.html': f('<h1>O meu primeiro site</h1>') }),
      }),
    }) }),
    etc: d({ 'os-release': f('NAME="Alpine Linux"\nID=alpine\nVERSION_ID=3.21.0\nPRETTY_NAME="Alpine Linux v3.21"') }),
    usr: d({ bin: d(), share: d() }),
    tmp: d(),
  })
}

const ALPINE_ART = [
  '    .hdddddddddddddddddd.    ',
  '   :hhhhhhhhhhhhhhhhhhhhhh:   ',
  '  .hhhhhhhhhhhhhhhhhhhhhhhhhh.  ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
]

const FLAG = '🇲🇿'

export function TerminalBench() {
  const { t } = useI18n()
  const [lines, setLines] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [hist, setHist] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const [fs, setFs] = useState<FsNode>(alpineFs)
  const [cwd, setCwd] = useState<string[]>(['home', 'aluno'])
  const [pkgs, setPkgs] = useState<string[]>(['alpine-base', 'busybox'])
  const outRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const push = useCallback((...ls: string[]) => setLines((p) => [...p.slice(-400), ...ls]), [])

  useEffect(() => {
    push(
      'Welcome to Alpine Linux 3.21 (Carsai Academy Lab — simulado em JavaScript)',
      'Kernel 6.12-lab x86_64 — os comandos correm 100% no teu navegador.',
      "Escreve 'ajuda' (ou 'help') para ver os comandos disponíveis.",
      '',
    )
  }, [push])

  useEffect(() => { outRef.current?.scrollTo({ top: outRef.current.scrollHeight }) }, [lines])

  const nodeAt = (fsr: FsNode, path: string[]): FsNode | null => {
    let n: FsNode = fsr
    for (const part of path) {
      if (n.type !== 'dir' || !n.children[part]) return null
      n = n.children[part]
    }
    return n
  }

  const resolve = (arg: string): { path: string[]; node: FsNode | null } | null => {
    const parts = arg.startsWith('/') ? arg.split('/').filter(Boolean) : [...cwd, ...arg.split('/').filter(Boolean)]
    const out: string[] = []
    for (const p of parts) {
      if (p === '.') continue
      if (p === '..') out.pop()
      else out.push(p)
    }
    return { path: out, node: nodeAt(fs, out) }
  }

  const run = (raw: string) => {
    const cmd = raw.trim()
    push(`\u001b[36maluno@carsai-lab:${'/'.concat(cwd.join('/'))}$\u001b[0m ${cmd}`)
    if (!cmd) return
    setHist((h) => [...h, cmd]); setHistIdx(-1)
    const [name, ...args] = cmd.split(/\s+/)
    const fsRoot = fs

    const write = (mutator: (root: FsNode) => void) => {
      const clone: FsNode = JSON.parse(JSON.stringify(fsRoot))
      mutator(clone)
      setFs(clone)
    }

    switch (name) {
      case 'ajuda': case 'help':
        push('Comandos disponíveis:',
          '  ls [pasta]        lista o conteúdo          cd pasta       muda de pasta',
          '  pwd               pasta actual              cat ficheiro   mostra o conteúdo',
          '  head [-n N]       primeiras linhas          tail [-n N]    últimas linhas',
          '  echo texto        escreve texto             touch nome     cria ficheiro vazio',
          '  mkdir pasta       cria pasta                rm [-r] alvo   apaga ficheiro/pasta',
          '  cp origem destino   copia                   mv origem dest move/renomeia',
          '  wc ficheiro       conta linhas/palavras     grep termo f.  procura texto',
          '  apk add|search|info|remove  gestor de pacotes (simulado)',
          '  neofetch          info do sistema (arte)    uname [-a]     versão do kernel',
          '  date              data/hora                 whoami         utilizador actual',
          '  ps                processos                 free           memória',
          '  df [-h]           discos                    uptime         tempo ligado',
          '  history           histórico                 clear/cls      limpa o ecrã',
          "  vim               «experimenta o editor do Playground 😉»",
          '')
        break
      case 'ls': {
        const target = args.find((a) => !a.startsWith('-')) || '.'
        const r = resolve(target)
        if (!r?.node) { push(`ls: ${target}: Não existe tal ficheiro ou pasta`); break }
        if (r.node.type === 'file') { push(target); break }
        const names = Object.keys(r.node.children).sort()
        if (args.includes('-l') || args.includes('-la')) {
          push(`total ${names.length}`, ...names.map((n2) => {
            const c = r.node!.type === 'dir' ? r.node!.children[n2] : null
            return `${c && c.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'}    1 aluno  aluno   ${c && c.type === 'file' ? String(c.content.length).padStart(6) : '   4096'}  ${n2}${c && c.type === 'dir' ? '/' : ''}`
          }))
        } else push(names.length ? names.map((n2) => (r.node!.type === 'dir' && r.node!.children[n2].type === 'dir' ? n2 + '/' : n2)).join('   ') : '(vazio)')
        break
      }
      case 'cd': {
        const r = resolve(args[0] || '/home/aluno')
        if (!r?.node || r.node.type !== 'dir') { push(`cd: ${args[0] || ''}: Não existe tal pasta`); break }
        setCwd(r.path)
        break
      }
      case 'pwd': push('/'.concat(cwd.join('/'))); break
      case 'cat': case 'head': case 'tail': {
        const r = args.find((a) => !a.startsWith('-'))
        if (!r) { push(`${name}: falta o nome do ficheiro`); break }
        const node = resolve(r)?.node
        if (!node || node.type !== 'file') { push(`${name}: ${r}: Não existe tal ficheiro`); break }
        const ls2 = node.content.split('\n')
        const nArg = Number(args[args.indexOf('-n') + 1]) || 10
        push(...(name === 'head' ? ls2.slice(0, nArg) : name === 'tail' ? ls2.slice(-nArg) : ls2))
        break
      }
      case 'echo': push(args.join(' ').replace(/^["']|["']$/g, '')); break
      case 'touch': {
        if (!args[0]) { push('touch: falta o nome do ficheiro'); break }
        write((root) => {
          const dir = nodeAt(root, cwd)
          if (dir && dir.type === 'dir' && !dir.children[args[0]]) dir.children[args[0]] = { type: 'file', content: '' }
        })
        break
      }
      case 'mkdir': {
        if (!args[0]) { push('mkdir: falta o nome da pasta'); break }
        write((root) => {
          const dir = nodeAt(root, cwd)
          if (dir && dir.type === 'dir' && !dir.children[args[0]]) dir.children[args[0]] = { type: 'dir', children: {} }
        })
        break
      }
      case 'rm': {
        const target = args.find((a) => !a.startsWith('-'))
        if (!target) { push('rm: falta o alvo'); break }
        const r = resolve(target)
        if (!r?.node) { push(`rm: ${target}: Não existe`); break }
        if (r.node.type === 'dir' && !args.some((a) => a === '-r' || a === '-rf')) { push(`rm: ${target}: é uma pasta (usa rm -r)`); break }
        write((root) => {
          const parent = nodeAt(root, r!.path.slice(0, -1))
          if (parent && parent.type === 'dir') delete parent.children[r!.path[r!.path.length - 1]]
        })
        break
      }
      case 'cp': case 'mv': {
        const [o, dst] = args
        if (!o || !dst) { push(`${name}: uso: ${name} origem destino`); break }
        const src = resolve(o)
        if (!src?.node || src.node.type !== 'file') { push(`${name}: ${o}: Não existe tal ficheiro`); break }
        const d2 = resolve(dst)
        if (!d2) break
        const content = (src.node as { content: string }).content
        write((root) => {
          if (d2.node && d2.node.type === 'dir') {
            (d2.node as { children: Record<string, FsNode> }).children[src!.path[src!.path.length - 1]] = { type: 'file', content }
          } else {
            const parent = nodeAt(root, d2.path.slice(0, -1))
            if (parent && parent.type === 'dir') parent.children[d2.path[d2.path.length - 1]] = { type: 'file', content }
          }
          if (name === 'mv') {
            const sp = nodeAt(root, src.path.slice(0, -1))
            if (sp && sp.type === 'dir') delete sp.children[src.path[src!.path.length - 1]]
          }
        })
        break
      }
      case 'wc': {
        const r = args.find((a) => !a.startsWith('-'))
        const node = r ? resolve(r)?.node : null
        if (!node || node.type !== 'file') { push(`wc: ${r || ''}: Não existe tal ficheiro`); break }
        const c = (node as { content: string }).content
        push(`${c.split('\n').length}  ${c.split(/\s+/).filter(Boolean).length}  ${c.length} ${r}`)
        break
      }
      case 'grep': {
        const [needle, file] = args.filter((a) => !a.startsWith('-'))
        if (!needle || !file) { push('grep: uso: grep termo ficheiro'); break }
        const node = resolve(file)?.node
        if (!node || node.type !== 'file') { push(`grep: ${file}: Não existe tal ficheiro`); break }
        const hits = (node as { content: string }).content.split('\n').filter((l) => l.includes(needle))
        push(...(hits.length ? hits : ['(sem correspondências)']))
        break
      }
      case 'apk': {
        const sub = args[0]
        const pkg = args[1]
        if (sub === 'add') {
          if (!pkg) { push('apk add: falta o nome do pacote'); break }
          if (pkgs.includes(pkg)) push(`${pkg} já está instalado`)
          else { setPkgs((p) => [...p, pkg]); push('(1/1) A instalar ' + pkg, 'Executando glibc-bin… OK', 'OK: ' + pkgs.length + ' pacote(s) novo(s) instalado(s)') }
        } else if (sub === 'search') push(...(pkg ? [`#${pkg}`, `${pkg}-dev`, `py3-${pkg}`] : ['uso: apk search termo']))
        else if (sub === 'info') push(pkg ? `${pkg}: descrição simulada do pacote — instalado: ${pkgs.includes(pkg) ? 'sim' : 'não'}` : 'uso: apk info pacote')
        else if (sub === 'remove') {
          if (!pkg) { push('apk remove: falta o pacote'); break }
          setPkgs((p) => p.filter((x) => x !== pkg)); push('A remover ' + pkg, 'OK')
        } else push('uso: apk add|search|info|remove pacote')
        break
      }
      case 'neofetch': {
        push(...ALPINE_ART,
          '',
          `  aluno@carsai-lab`,
          `  ─────────────────`,
          `  OS: Alpine Linux 3.21.0 x86_64 (simulado)`,
          `  Kernel: 6.12.0-carsai-lab`,
          `  Shell: ash (busybox)`,
          `  Terminal: Carsai Academy ${FLAG} Lab`,
          `  CPU: JavaScript Engine`,
          `  Pacotes: ${pkgs.length} (apk)`,
          '')
        break
      }
      case 'uname': push(args.includes('-a') ? 'Linux carsai-lab 6.12.0-carsai-lab #1 SMP x86_64 GNU/Linux' : 'Linux'); break
      case 'date': push(new Date().toString()); break
      case 'whoami': push('aluno'); break
      case 'hostname': push('carsai-lab'); break
      case 'ps': push('  PID TTY          TIME CMD', '    1 ?        00:00:01 init', '   42 pts/0    00:00:00 ash', `   ${50 + Math.floor(Math.random() * 40)} pts/0    00:00:00 ps`); break
      case 'free': push('              total        used        free      shared', 'Mem:        8388608     1234567     7154041      131072', 'Swap:             0           0           0'); break
      case 'df': push('Filesystem      Size  Used Avail Use% Montado em', '/dev/root        32G   12G   20G  38% /', 'tmpfs           4.0G  512M  3.5G  13% /tmp'); break
      case 'uptime': push(` ${new Date().toTimeString().slice(0, 8)} up 2:13, 1 utilizador, load average: 0.14, 0.09, 0.05`); break
      case 'history': push(...hist.map((h, i2) => `  ${String(i2 + 1).padStart(4)}  ${h}`)); break
      case 'clear': case 'cls': setLines([]); break
      case 'vim': case 'vi': case 'nano': push(`${name}: usa o editor do Playground (aba «Editor de código») — aqui dentro só há ecos 🙂`); break
      case 'exit': case 'logout': push('logout — numa máquina real sairias da sessão. No Laboratório, o terminal fica aberto 🙂'); break
      case 'node': push(args.length ? 'node: execução de JS usa o Playground (aba «Editor de código»)' : 'v22.11.0 (informado pelo sistema simulado)'); break
      case 'python3': case 'python': push(`${name}: no navegador o Python é só texto — na APP, instala o terminal REAL e corre «apk add python3» para um Python verdadeiro (fica guardado no dispositivo).`); break
      case 'sqlite3': case 'sqlite': push(`${name}: no navegador usa a área «Base de Dados» (miniSQL). Na APP, instala o terminal REAL e corre «apk add sqlite» para um SQLite verdadeiro.`); break
      case 'mocambique': case 'mz': push('Moçambique tem 11 províncias, 1 laboratório aqui — e muitos estudantes a praticar. ' + FLAG); break
      default:
        push(`ash: ${name}: comando não encontrado`, "Escreve 'ajuda' para ver a lista de comandos.")
    }
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { run(input); setInput('') }
    else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const idx = histIdx < 0 ? hist.length - 1 : Math.max(0, histIdx - 1)
      if (hist[idx] !== undefined) { setHistIdx(idx); setInput(hist[idx]) }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx >= 0) {
        const idx = histIdx + 1
        if (idx >= hist.length) { setHistIdx(-1); setInput('') } else { setHistIdx(idx); setInput(hist[idx]) }
      }
    }
  }

  return (
    <div className="carsai-panel overflow-hidden" data-testid="lab-terminal">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-stone-950 text-stone-300 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-500" aria-hidden />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" aria-hidden />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden />
        <TerminalSquare className="w-4 h-4 ml-2" aria-hidden />
        <span className="text-xs font-mono">aluno@carsai-lab: /{'/'.concat(cwd.join('/')).replace('//', '/')}</span>
        <span className="ml-auto flex items-center gap-1.5">
          <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => setLines([])}>{t('lab.term.clear')}</Button>
        </span>
      </div>
      <div
        ref={outRef}
        className="bg-stone-950 text-emerald-100/90 font-mono text-[12.5px] leading-relaxed p-4 h-[26rem] overflow-y-auto whitespace-pre-wrap break-words"
        onClick={() => inputRef.current?.focus()}
        role="log" aria-live="polite" aria-label={t('lab.term.title')}
      >
        {lines.map((l, i) => (
          <div key={i} className="whitespace-pre-wrap break-all">{l}</div>
        ))}
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-emerald-400 font-mono shrink-0">aluno@carsai-lab:$</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            className="flex-1 min-w-0 bg-transparent text-emerald-100 font-mono text-[12.5px] outline-none caret-emerald-400"
            aria-label={t('lab.term.input')}
            data-testid="lab-terminal-input"
            autoCapitalize="none" autoCorrect="off" spellCheck={false}
          />
        </div>
      </div>
      <p className="px-4 py-2 text-[11px] text-muted-foreground border-t bg-muted/30">{t('lab.term.hint')}</p>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Sessão REAL do Alpine — hook partilhado pelo terminal e pelo runner de Python
// ─────────────────────────────────────────────────────────────────────────────
export function useAlpineSession() {
  const native = useMemo(() => isRealTerminalAvailable(), [])
  const [status, setStatus] = useState<AlpineTerminalStatus | null>(null)
  const [installing, setInstalling] = useState(false)
  const [progress, setProgress] = useState<AlpineTerminalProgress | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [text, setText] = useState('')

  useEffect(() => {
    if (!native) return
    let mounted = true
    AlpineTerminal.status()
      .then((s) => { if (mounted) { setStatus(s); setRunning(s.running) } })
      .catch(() => { /* status falhou — o erro aparece no install/start */ })
    const subs: Array<Promise<PluginListenerHandle>> = [
      AlpineTerminal.addListener('output', ({ data }) => setText((p) => (p + data).slice(-60000))),
      AlpineTerminal.addListener('progress', (pr) => setProgress(pr)),
      AlpineTerminal.addListener('exit', ({ code }) => {
        setRunning(false)
        setText((p) => p + `\n[alpine: sessão terminada — código ${code}]\n`)
      }),
    ]
    return () => { mounted = false; subs.forEach((s) => { void s.then((h) => h.remove()) }) }
  }, [native])

  const install = useCallback(async () => {
    setInstalling(true); setError(''); setProgress({ stage: 'copy', pct: 0 })
    try {
      await AlpineTerminal.install()
      const s = await AlpineTerminal.status()
      setStatus(s)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    setInstalling(false); setProgress(null)
  }, [])

  const start = useCallback(async () => {
    setError(''); setText('')
    try {
      await AlpineTerminal.start()
      setRunning(true)
      setText('Alpine Linux real (proot) — ligado à tua app.\n')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  const stop = useCallback(async () => {
    try { await AlpineTerminal.stop() } catch { /* sessão já morta */ }
    setRunning(false)
  }, [])

  const writeRaw = useCallback((data: string) => {
    AlpineTerminal.write({ data }).catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  return { native, status, installing, progress, error, setError, running, text, setText, install, start, stop, writeRaw }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
export { sleep }

/** Envia um script para o stdin do shell — heredoc entre plicas (sem interpolação). */
export const scriptToStdin = (code: string, cmd: string) => `${cmd} <<'CARSAILAB_EOF'\n${code}\nCARSAILAB_EOF\n`

// Cartão de instalação do runtime real (partilhado pelo terminal e pelo Python)
export function InstallCard({ title, desc, session, testId }: {
  title: string
  desc: string
  session: ReturnType<typeof useAlpineSession>
  testId: string
}) {
  const { t } = useI18n()
  const { status, installing, progress, error, install } = session
  return (
    <Card className="carsai-panel rounded-2xl carsai-card-glow" data-testid={testId}>
      <CardContent className="p-6 space-y-3">
        <h3 className="flex items-center gap-2 font-semibold"><HardDriveDownload className="w-4 h-4 text-primary" /> {title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
        {status && <p className="text-xs font-mono text-muted-foreground">{t('lab.rt.device')}: {status.arch}</p>}
        {installing && (
          <div aria-live="polite">
            <div className="h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={progress?.pct ?? 0} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${progress?.pct ?? 0}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{progress?.label || t('lab.rt.installing')} — {progress?.pct ?? 0}%</p>
          </div>
        )}
        {!installing && (
          <Button size="sm" className="gap-1.5" onClick={() => { void install() }} data-testid={`${testId}-btn`}>
            <HardDriveDownload className="w-3.5 h-3.5" /> {t('lab.rt.install')}
          </Button>
        )}
        {error && <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {error}</p>}
      </CardContent>
    </Card>
  )
}

// Convite na web (o runtime real só existe dentro da app Android)
export function WebGateCard({ title, note, testId }: { title: string; note: string; testId: string }) {
  const { t } = useI18n()
  const router = useRouter()
  return (
    <Card className="carsai-panel rounded-2xl carsai-card-glow" data-testid={testId}>
      <CardContent className="p-6 space-y-3">
        <h3 className="flex items-center gap-2 font-semibold"><MonitorSmartphone className="w-4 h-4 text-primary" /> {title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{note}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" className="gap-1.5" onClick={() => { void router.push('/download-app') }} data-testid={`${testId}-download`}>
            <Download className="w-3.5 h-3.5" /> {t('lab.rt.getApp')}
          </Button>
          <span className="text-xs text-muted-foreground">{t('lab.rt.simStill')}</span>
        </div>
      </CardContent>
    </Card>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Terminal REAL (apenas na app Android)
// ─────────────────────────────────────────────────────────────────────────────
export function RealTerminalBench() {
  const { t } = useI18n()
  const session = useAlpineSession()
  const { native, status, error, running, text, setText, start, stop } = session
  const outRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [input, setInput] = useState('')

  useEffect(() => { outRef.current?.scrollTo({ top: outRef.current.scrollHeight }) }, [text])

  const send = () => {
    const line = input
    if (!running) return
    setInput('')
    setText((p) => p + `\n~ $ ${line}\n`)
    session.writeRaw(line + '\n')
  }

  if (!native) {
    return <WebGateCard title={t('lab.rt.title')} note={t('lab.rt.webNote')} testId="lab-realterminal-web" />
  }
  if (!status?.installed) {
    return <InstallCard title={t('lab.rt.title')} desc={t('lab.rt.installDesc')} session={session} testId="lab-realterminal-install" />
  }

  return (
    <div className="carsai-panel overflow-hidden" data-testid="lab-realterminal">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-stone-950 text-stone-300 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden />
        <TerminalSquare className="w-4 h-4 ml-1" aria-hidden />
        <span className="text-xs font-mono">alpine@carsai-lms — proot · {session.status?.arch || 'aarch64'}</span>
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          {!running && <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => { void start() }} data-testid="lab-realterminal-start">{t('lab.rt.start')}</Button>}
          {running && <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => { void stop() }} data-testid="lab-realterminal-stop"><X className="w-3.5 h-3.5" /> {t('lab.rt.stop')}</Button>}
          <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => setText('')}>{t('lab.term.clear')}</Button>
        </span>
      </div>
      <div
        ref={outRef}
        className="bg-stone-950 text-emerald-100/90 font-mono text-[12.5px] leading-relaxed p-4 h-[26rem] overflow-y-auto whitespace-pre-wrap break-words"
        onClick={() => inputRef.current?.focus()}
        role="log" aria-live="polite" aria-label={t('lab.rt.title')}
      >
        <div className="whitespace-pre-wrap break-all">{text}</div>
        {running && (
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-emerald-400 font-mono shrink-0">~ $</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') send() }}
              className="flex-1 min-w-0 bg-transparent text-emerald-100 font-mono text-[12.5px] outline-none caret-emerald-400"
              aria-label={t('lab.term.input')}
              data-testid="lab-realterminal-input"
              autoCapitalize="none" autoCorrect="off" spellCheck={false}
            />
          </div>
        )}
      </div>
      <p className="px-4 py-2 text-[11px] text-muted-foreground border-t bg-muted/30">{running ? t('lab.rt.runningHint') : t('lab.rt.stoppedHint')}</p>
      {error && <p className="px-4 py-2 text-xs text-rose-600 font-mono border-t" role="alert">⚠ {error}</p>}
    </div>
  )
}

export function TerminalSection() {
  const { t } = useI18n()
  const [mode, setMode] = useState<'sim' | 'real'>('sim')
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border p-0.5 bg-muted/40" role="tablist" aria-label={t('lab.tab.terminal')}>
          <button
            onClick={() => setMode('sim')}
            role="tab" aria-selected={mode === 'sim'}
            data-testid="lab-terminal-mode-sim"
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${mode === 'sim' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t('lab.rt.sim')}
          </button>
          <button
            onClick={() => setMode('real')}
            role="tab" aria-selected={mode === 'real'}
            data-testid="lab-terminal-mode-real"
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition inline-flex items-center gap-1.5 ${mode === 'real' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {t('lab.rt.real')}
            <span className="rounded-full bg-primary/10 text-primary px-1.5 py-0.5 text-[10px] font-bold">{t('lab.rt.badge')}</span>
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{mode === 'sim' ? t('lab.rt.simDesc') : t('lab.rt.realDesc')}</p>
      </div>
      {mode === 'sim' ? <TerminalBench /> : <RealTerminalBench />}
    </div>
  )
}
