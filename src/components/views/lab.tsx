// Carsai LMS — v2.175 (ES): LABORATÓRIO — espaço de prática por ÁREAS, nas áreas
// de estudante E de formador (rotas student/lab + instructor/lab dentro das
// shells; /lab continua público e deep-linkable). Organização por áreas (pedido
// do produto: «mais organizado e bem dividido»):
// ── As 4 áreas ─
// Um laboratório client-side (0 servidor, 0 custo, 0 dados na BD) com 4 ÁREAS:
//   1. DESENVOLVIMENTO WEB — editor CodeMirror 6 (HTML/CSS/JS) com pré-visualização
//      ao vivo num iframe sandbox e 5 exemplos prontos. CodeMirror entra num
//      CHUNK PRÓPRIO via React.lazy + dynamic import: o bundle principal da
//      plataforma não cresce um byte (a área só descarrega ao ser aberta).
//   2. PROGRAMAÇÃO — JavaScript puro com saída capturada numa consola
//      (3 exercícios guiados: recursão, arrays, classes).
//   3. TERMINAL & LINUX — dois modos: SIMULADO (ash/busybox 100% JS, sistema de
//      ficheiros em memória + ~30 comandos) e REAL — dentro da app Android o
//      plugin nativo carsai-capacitor-alpine-terminal executa um Alpine Linux
//      verdadeiro por proot (mesma arquitectura do XCoder), com instalação
//      opcional num clique; no navegador só existe o modo simulado.
//   4. FERRAMENTAS — utilitários do dia-a-dia agrupados: Dados (JSON, Base64,
//      UUID), Texto e busca (regex), Design (cores).
// Acessibilidade: aria-labels, teclado completo, prefers-reduced-motion.
'use client'
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
// tipo APENAS (apagado em compile-time) — o EditorView vive no chunk do CodeMirror
import type { EditorView } from '@codemirror/view'
import { Play, RotateCcw, Download, TerminalSquare, FlaskConical, Wrench, Copy, Check, Braces, Regex, Binary, Palette, Fingerprint, MonitorSmartphone, X, HardDriveDownload, ArrowLeft, ArrowRight, Code, WrapText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useI18n } from '@/lib/i18n'
import { useRouter } from 'next/navigation'
import { AlpineTerminal, isRealTerminalAvailable, type AlpineTerminalStatus, type AlpineTerminalProgress } from '@/lib/native-terminal'
import type { PluginListenerHandle } from '@capacitor/core'

// ── Editor CodeMirror — CHUNK PRÓPRIO (o resto do Laboratório pinta antes) ──
// Funcionalidades inspiradas no XCoder (carsaimz/xcoder, src/cm/*): painel de
// busca (search), moldar linhas (indentedLineWrapping), scroll past end,
// tamanho do tipo de letra e atalhos Mod-Enter (executar) / Mod-s (descarregar).
const CodeMirrorEditor = lazy(async () => {
  const [{ default: CodeMirror }, { EditorView, keymap, scrollPastEnd }, { search }, { javascript }, { html }, { css }, { json }, { oneDark }] = await Promise.all([
    import('@uiw/react-codemirror'),
    import('@codemirror/view'),
    import('@codemirror/search'),
    import('@codemirror/lang-javascript'),
    import('@codemirror/lang-html'),
    import('@codemirror/lang-css'),
    import('@codemirror/lang-json'),
    import('@codemirror/theme-one-dark'),
  ])
  type Props = {
    value: string
    lang: 'html' | 'css' | 'js' | 'json'
    dark: boolean
    onChange: (v: string) => void
    className?: string
    wrap?: boolean
    fontSize?: number
    onRun?: () => void
    onSave?: () => void
    onCreateEditor?: (view: EditorView) => void
  }
  const Comp = (props: Props) => (
    <CodeMirror
      value={props.value}
      height="100%"
      theme={props.dark ? oneDark : 'light'}
      extensions={[
        props.lang === 'html' ? html({ matchClosingTags: true, autoCloseTags: true }) : props.lang === 'css' ? css() : props.lang === 'json' ? json() : javascript(),
        search({ top: true }),
        scrollPastEnd(),
        ...(props.wrap ? [EditorView.lineWrapping] : []),
        EditorView.theme({ '&': { fontSize: `${props.fontSize ?? 13}px` } }),
        keymap.of([
          ...(props.onRun ? [{ key: 'Mod-Enter', preventDefault: true, run: () => { props.onRun?.(); return true } }] : []),
          ...(props.onSave ? [{ key: 'Mod-s', preventDefault: true, run: () => { props.onSave?.(); return true } }] : []),
        ]),
      ]}
      onChange={props.onChange}
      onCreateEditor={props.onCreateEditor}
      className={props.className}
      basicSetup={{ lineNumbers: true, foldGutter: true, autocompletion: true, highlightSelectionMatches: true }}
    />
  )
  return { default: Comp }
})

const EditorFallback = () => (
  <div className="flex items-center justify-center h-full min-h-48 text-sm text-muted-foreground gap-2" aria-live="polite">
    <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden />
    CodeMirror…
  </div>
)

// ── Inserção rápida no cursor (inspirada no quickTools do XCoder) ──────
const insertAtCursor = (view: EditorView | null, text: string, back = 0) => {
  if (!view) return
  const { from, to } = view.state.selection.main
  view.dispatch({
    changes: { from, to, insert: text },
    selection: { anchor: from + text.length - back },
    scrollIntoView: true,
  })
  view.focus()
}

const QUICK_ITEMS: { k: string; label: string; ins: string; back?: number }[] = [
  { k: 'tab', label: '⇥ Tab', ins: '  ' },
  { k: 'brace', label: '{ }', ins: '{}', back: 1 },
  { k: 'paren', label: '( )', ins: '()', back: 1 },
  { k: 'brack', label: '[ ]', ins: '[]', back: 1 },
  { k: 'ltgt', label: '< >', ins: '<>', back: 1 },
  { k: 'closetag', label: '</>', ins: '</>' },
  { k: 'dq', label: '" "', ins: '""', back: 1 },
  { k: 'sq', label: "' '", ins: "''", back: 1 },
  { k: 'semi', label: ';', ins: ';' },
  { k: 'colon', label: ':', ins: ':' },
  { k: 'eq', label: '=', ins: '=' },
  { k: 'arrow', label: '=>', ins: '=>' },
]

function QuickTools({ view, label }: { view: React.RefObject<EditorView | null>; label: string }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b bg-muted/30 px-2 py-1.5" role="toolbar" aria-label={label}>
      {QUICK_ITEMS.map((q) => (
        <button key={q.k} type="button" onClick={() => insertAtCursor(view.current, q.ins, q.back ?? 0)}
          aria-label={`${label} ${q.label}`}
          className="h-7 shrink-0 rounded-md border bg-background/70 px-1.5 font-mono text-[11px] leading-none text-foreground/80 transition hover:bg-secondary active:scale-95">
          {q.label}
        </button>
      ))}
    </div>
  )
}

// Opções do editor: moldar linhas + tamanho do tipo de letra (estilo XCoder)
function EditorOptionsRow({ wrap, setWrap, fontSize, setFontSize }: {
  wrap: boolean
  setWrap: (v: boolean) => void
  fontSize: number
  setFontSize: (fn: (f: number) => number) => void
}) {
  const { t } = useI18n()
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <Button size="sm" variant="outline" aria-pressed={wrap} aria-label={t('lab.pg.wrap')}
        data-testid="lab-wrap-toggle"
        className={`h-7 gap-1 px-2 text-xs ${wrap ? 'bg-secondary' : 'bg-background'}`}
        onClick={() => setWrap(!wrap)}>
        <WrapText className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t('lab.pg.wrap')}</span>
      </Button>
      <div className="inline-flex items-center overflow-hidden rounded-md border" role="group" aria-label={t('lab.pg.font')}>
        <button type="button" onClick={() => setFontSize((f) => Math.max(11, f - 1))} aria-label={t('lab.pg.fontSm')}
          data-testid="lab-font-down" className="h-7 w-7 bg-background text-xs font-bold hover:bg-secondary">A−</button>
        <span className="w-6 text-center text-[10px] text-muted-foreground" aria-hidden>{fontSize}</span>
        <button type="button" onClick={() => setFontSize((f) => Math.min(18, f + 1))} aria-label={t('lab.pg.fontLg')}
          data-testid="lab-font-up" className="h-7 w-7 bg-background text-xs font-bold hover:bg-secondary">A+</button>
      </div>
    </div>
  )
}

// ── Exemplos prontos (auto-contidos) ──
const EX_WELCOME = {
  html: `<div class="card">
  <h1>Olá, Moçambique!</h1>
  <p>Escreve o teu nome e clica em cumprimentar.</p>
  <input id="nome" placeholder="O teu nome" />
  <button id="btn">Cumprimentar</button>
  <p id="saida"></p>
</div>`,
  css: `.card { font-family: system-ui; max-width: 26rem; margin: 3rem auto;
  padding: 2rem; border-radius: 1rem; background: #fff;
  box-shadow: 0 10px 30px rgba(0,0,0,.12); }
h1 { color: #e11d48; margin: 0 0 .5rem; }
input, button { font-size: 1rem; padding: .55rem .9rem; border-radius: .6rem; }
input { border: 1px solid #ddd; width: 100%; box-sizing: border-box; }
button { margin-top: .75rem; background: #e11d48; color: #fff; border: 0; cursor: pointer; }
button:hover { filter: brightness(1.08); }`,
  js: `const btn = document.getElementById('btn')
btn.addEventListener('click', () => {
  const nome = document.getElementById('nome').value || 'aluno'
  document.getElementById('saida').textContent = 'Ax, ' + nome + '! Bem-vindo ao Laboratório.'
})`,
}
const EX_COUNTER = {
  html: `<div class="contador">
  <button id="menos">−</button>
  <span id="valor">0</span>
  <button id="mais">+</button>
</div>`,
  css: `.contador { display: flex; align-items: center; gap: 1.25rem;
  justify-content: center; margin-top: 4rem; font-family: system-ui; }
button { width: 3rem; height: 3rem; border-radius: 9999px; border: 0;
  background: #0f172a; color: #fff; font-size: 1.4rem; cursor: pointer; }
span { font-size: 2.6rem; font-weight: 800; min-width: 5rem; text-align: center; }`,
  js: `let n = 0
const pintar = () => document.getElementById('valor').textContent = n
document.getElementById('mais').onclick = () => { n++; pintar() }
document.getElementById('menos').onclick = () => { n--; pintar() }`,
}
const EX_CLOCK = {
  html: `<div class="relogio"><span id="h"></span><span id="m"></span><span id="s"></span></div>`,
  css: `.relogio { display: flex; gap: .5rem; justify-content: center;
  margin-top: 4rem; font-family: 'JetBrains Mono', monospace; }
.relogio span { background: #0f172a; color: #4ade80; font-size: 2.4rem;
  padding: .8rem 1rem; border-radius: .8rem; min-width: 4.2rem; text-align: center; }`,
  js: `const dois = (x) => String(x).padStart(2, '0')
setInterval(() => {
  const d = new Date()
  document.getElementById('h').textContent = dois(d.getHours())
  document.getElementById('m').textContent = dois(d.getMinutes())
  document.getElementById('s').textContent = dois(d.getSeconds())
}, 250)`,
}
const EX_FLEX = {
  html: `<div class="galeria">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
  <div class="item">4</div>
  <div class="item">5</div>
  <div class="item">6</div>
</div>`,
  css: `.galeria { display: flex; flex-wrap: wrap; gap: 1rem;
  justify-content: center; padding: 2rem; font-family: system-ui; }
.item { flex: 1 1 8rem; max-width: 12rem; height: 5rem;
  display: grid; place-items: center; border-radius: .8rem;
  background: linear-gradient(135deg, #0ea5e9, #6366f1);
  color: #fff; font-weight: 700; font-size: 1.3rem; }`,
  js: `// Experimenta: muda o número de itens no HTML
// e encolhe a janela — a grelha adapta-se sozinha.
console.log('Galeria flexbox responsiva — encolhe a janela para testar!')`,
}
const EX_FORM = {
  html: `<form id="registo" class="ficha">
  <h2>Criar conta</h2>
  <label>Nome <input id="nome" /></label>
  <label>E-mail <input id="email" type="email" /></label>
  <label>Idade <input id="idade" type="number" /></label>
  <button>Enviar</button>
  <p id="erros" class="erros"></p>
</form>`,
  css: `.ficha { max-width: 22rem; margin: 2rem auto; padding: 1.5rem;
  border-radius: 1rem; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,.12);
  font-family: system-ui; display: grid; gap: .75rem; }
label { display: grid; gap: .3rem; font-size: .85rem; }
input { padding: .5rem .7rem; border: 1px solid #ddd; border-radius: .5rem; }
button { background: #e11d48; color: #fff; border: 0; padding: .6rem;
  border-radius: .5rem; cursor: pointer; }
.erros { color: #be123c; font-size: .8rem; min-height: 1em; }`,
  js: `document.getElementById('registo').addEventListener('submit', (ev) => {
  ev.preventDefault()
  const erros = []
  const nome = document.getElementById('nome').value.trim()
  const email = document.getElementById('email').value.trim()
  const idade = Number(document.getElementById('idade').value)
  if (nome.length < 3) erros.push('O nome precisa de 3 letras ou mais.')
  if (!email.includes('@')) erros.push('O e-mail não é válido.')
  if (!(idade >= 10 && idade <= 99)) erros.push('A idade deve ter dois dígitos.')
  const saida = document.getElementById('erros')
  if (erros.length) { saida.textContent = erros.join(' ') }
  else { saida.textContent = ''; alert('Bem-vindo, ' + nome + '!') }
})`,
}
const EXAMPLES = [
  { id: 'welcome', t: 'ex.welcome', f: EX_WELCOME },
  { id: 'counter', t: 'ex.counter', f: EX_COUNTER },
  { id: 'clock', t: 'ex.clock', f: EX_CLOCK },
  { id: 'flex', t: 'ex.flex', f: EX_FLEX },
  { id: 'form', t: 'ex.form', f: EX_FORM },
]

const buildDoc = (html: string, css: string, js: string) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}
<script>
window.onerror = function (m, s, l) {
  var e = document.createElement('pre'); e.style.cssText = 'color:#f43f5e;font:12px monospace;white-space:pre-wrap;margin:8px;padding:8px;background:#fff1f2;border-radius:8px';
  e.textContent = '⚠ ' + m + ' (linha ' + l + ')'; document.body.appendChild(e)
}
<\/script><script>try{${js}}catch(err){document.body.appendChild(Object.assign(document.createElement('pre'),{style:'color:#f43f5e;font:12px monospace;white-space:pre-wrap;margin:8px;padding:8px;background:#fff1f2;border-radius:8px',textContent:'⚠ '+err.message}))}<\/script></body></html>`

// Documento da ÁREA DE PROGRAMAÇÃO: JavaScript puro com a consola capturada —
// console.log/warn/error/info pintam numa «consola» escura dentro do iframe sandbox.
const buildConsoleDoc = (js: string) => `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; background: #0c0a09; color: #d6d3d1; font: 12.5px/1.6 ui-monospace, 'JetBrains Mono', monospace; padding: 14px 16px; }
  .ln { white-space: pre-wrap; word-break: break-word; padding: 2.5px 0; border-bottom: 1px solid rgba(255,255,255,.05); }
  .warn { color: #fbbf24; } .err { color: #fb7185; } .info { color: #7dd3fc; }
  .boom { color: #fb7185; background: rgba(159,18,57,.25); margin: 10px 0; padding: 8px 10px; border-radius: 8px; white-space: pre-wrap; }
</style></head><body>
<script>
(function () {
  function fmt(v) {
    if (typeof v === 'string') return v
    try { return JSON.stringify(v) } catch (e) { return String(v) }
  }
  function ln(cls, args) {
    var e = document.createElement('div')
    e.className = 'ln' + (cls ? ' ' + cls : '')
    e.textContent = Array.prototype.map.call(args, fmt).join(' ')
    document.body.appendChild(e)
  }
  var log = console.log, warn = console.warn, err = console.error, info = console.info
  console.log = function () { ln('', arguments); log.apply(console, arguments) }
  console.warn = function () { ln('warn', arguments) }
  console.error = function () { ln('err', arguments) }
  console.info = function () { ln('info', arguments) }
})()
<\/script><script>try{${js}}catch(err){var e=document.createElement('div');e.className='boom';e.textContent='⚠ '+err.message;document.body.appendChild(e)}<\/script></body></html>`

// ── Exemplos da ÁREA DE PROGRAMAÇÃO (JavaScript puro, consola) ──
const EX_FACT = {
  js: `// Recursão: o fatorial de um número
function fatorial(n) {
  if (n <= 1) return 1
  return n * fatorial(n - 1)
}

for (let i = 1; i <= 6; i++) {
  console.log(i + '! =', fatorial(i))
}

console.info('O fatorial cresce rápido: 10! já passa de 3,6 milhões.')`,
}
const EX_ARRAYS = {
  js: `// Arrays: filter, map e reduce
const notas = [14, 8, 17, 10, 19, 12, 7, 15]

const positivas = notas.filter((n) => n >= 10)
console.log('Notas positivas:', positivas)

const comBonus = positivas.map((n) => Math.min(20, n + 1))
console.log('Com bónus (+1):', comBonus)

const media = notas.reduce((soma, n) => soma + n, 0) / notas.length
console.log('Média da turma:', media.toFixed(1))

console.info('Experimenta: acrescenta a tua nota ao array.')`,
}
const EX_CLASSES = {
  js: `// Classes e objetos
class Estudante {
  constructor(nome, curso) {
    this.nome = nome
    this.curso = curso
    this.creditos = 0
  }
  completarAula() { this.creditos++ }
  perfil() {
    return this.nome + ' (' + this.curso + ') — ' + this.creditos + ' créditos'
  }
}

const turma = [
  new Estudante('Ana', 'Informática'),
  new Estudante('Chico', 'Electrónica'),
  new Estudante('Zita', 'Contabilidade'),
]
turma[0].completarAula()
turma[0].completarAula()
turma[1].completarAula()
turma.forEach((e) => console.log(e.perfil()))`,
}
const EXAMPLES_PROG = [
  { id: 'fatorial', t: 'ex.fatorial', f: EX_FACT },
  { id: 'arrays', t: 'ex.arrays', f: EX_ARRAYS },
  { id: 'classes', t: 'ex.classes', f: EX_CLASSES },
]

// ─────────────────────────────────────────────────────────────────────────────
// ÁREA 3 — TERMINAL ALPINE (simulado)
// ─────────────────────────────────────────────────────────────────────────────
type FsNode = { type: 'dir'; children: Record<string, FsNode> } | { type: 'file'; content: string }

function alpineFs(): FsNode {
  const f = (content: string): FsNode => ({ type: 'file', content })
  const d = (children: Record<string, FsNode> = {}): FsNode => ({ type: 'dir', children })
  return d({
    home: d({ aluno: d({
      'leiame.txt': f('Bem-vindo ao terminal Alpine do Laboratório Carsai LMS.\n\nComandos úteis para começar:\n  ls          listar ficheiros\n  cd pasta    entrar numa pasta\n  cat ficheiro  mostrar o conteúdo\n  apk add gcc   instalar um pacote (simulado)\n  ajuda       lista todos os comandos\n\nPratica aqui à vontade — nada disto sai do teu navegador.'),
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

// ASCII Alpine (curto e leve)
const ALPINE_ART = [
  '    .hdddddddddddddddddd.    ',
  '   :hhhhhhhhhhhhhhhhhhhhhh:   ',
  '  .hhhhhhhhhhhhhhhhhhhhhhhhhh.  ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
  ' hhhh hhhh   hhhh   hhhh hhhh ',
]

const FLAG = '🇲🇿'

function TerminalBench() {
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
      'Welcome to Alpine Linux 3.21 (Carsai LMS Lab — simulado em JavaScript)',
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
            if (sp && sp.type === 'dir') delete sp.children[src.path[src.path.length - 1]]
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
          else { setPkgs((p) => [...p, pkg]); push('(1/1) A instalar ' + pkg, 'Executando glibc-bin… OK', 'OK: ' + pkgs.length + ' pacote(s) novos instalado(s)') }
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
          `  Terminal: Carsai LMS ${FLAG} Lab`,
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
// ÁREA 3.b — TERMINAL ALPINE REAL (apenas na app Android — plugin proot)
// ─────────────────────────────────────────────────────────────────────────────
function RealTerminalBench() {
  const { t } = useI18n()
  const router = useRouter()
  const native = useMemo(() => isRealTerminalAvailable(), [])
  const [status, setStatus] = useState<AlpineTerminalStatus | null>(null)
  const [installing, setInstalling] = useState(false)
  const [progress, setProgress] = useState<AlpineTerminalProgress | null>(null)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [text, setText] = useState('')
  const [input, setInput] = useState('')
  const outRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // estado inicial + listeners do plugin nativo (output/progress/exit)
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

  useEffect(() => { outRef.current?.scrollTo({ top: outRef.current.scrollHeight }) }, [text])

  const install = async () => {
    setInstalling(true); setError(''); setProgress({ stage: 'copy', pct: 0 })
    try {
      await AlpineTerminal.install()
      const s = await AlpineTerminal.status()
      setStatus(s)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
    setInstalling(false); setProgress(null)
  }

  const start = async () => {
    setError(''); setText('')
    try {
      await AlpineTerminal.start()
      setRunning(true)
      setText('Alpine Linux real (proot) — ligado à tua app.\nEscreve comandos (ex.: ls, apk add python3, uname -a). «exit» termina.\n\n')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const stop = async () => {
    try { await AlpineTerminal.stop() } catch { /* sessão já morta */ }
    setRunning(false)
  }

  const send = () => {
    const line = input
    if (!running) return
    setInput('')
    setText((p) => p + `\n~ $ ${line}\n`)
    AlpineTerminal.write({ data: line + '\n' }).catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }

  // ── navegador (sem app): o terminal real só existe dentro da app Android ──
  if (!native) {
    return (
      <Card className="carsai-panel rounded-2xl" data-testid="lab-realterminal-web">
        <CardContent className="p-6 space-y-3">
          <h3 className="flex items-center gap-2 font-semibold"><MonitorSmartphone className="w-4 h-4 text-primary" /> {t('lab.rt.title')}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t('lab.rt.webNote')}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" className="gap-1.5" onClick={() => { void router.push('/download-app') }} data-testid="lab-realterminal-download"><Download className="w-3.5 h-3.5" /> {t('lab.rt.getApp')}</Button>
            <span className="text-xs text-muted-foreground">{t('lab.rt.simStill')}</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  // ── app Android, ainda não instalado: CTA de instalação com progresso ─────
  if (!status?.installed) {
    return (
      <Card className="carsai-panel rounded-2xl" data-testid="lab-realterminal-install">
        <CardContent className="p-6 space-y-3">
          <h3 className="flex items-center gap-2 font-semibold"><HardDriveDownload className="w-4 h-4 text-primary" /> {t('lab.rt.title')}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t('lab.rt.installDesc')}</p>
          {status && <p className="text-xs font-mono text-muted-foreground">{t('lab.rt.device')}: {status.arch}</p>}
          {installing && (
            <div aria-live="polite">
              <div className="h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-valuenow={progress?.pct ?? 0} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress?.pct ?? 0}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{progress?.label || t('lab.rt.installing')} — {progress?.pct ?? 0}%</p>
            </div>
          )}
          {!installing && (
            <Button size="sm" className="gap-1.5" onClick={install} data-testid="lab-realterminal-install-btn"><HardDriveDownload className="w-3.5 h-3.5" /> {t('lab.rt.install')}</Button>
          )}
          {error && <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {error}</p>}
        </CardContent>
      </Card>
    )
  }

  // ── app Android, instalado: sessão de terminal real ────────────────────────
  return (
    <div className="carsai-panel overflow-hidden" data-testid="lab-realterminal">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-stone-950 text-stone-300 border-b border-white/10">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden />
        <TerminalSquare className="w-4 h-4 ml-1" aria-hidden />
        <span className="text-xs font-mono">alpine@carsai-lms — proot · {status?.arch || 'aarch64'}</span>
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          {!running && <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={start} data-testid="lab-realterminal-start">{t('lab.rt.start')}</Button>}
          {running && <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={stop} data-testid="lab-realterminal-stop"><X className="w-3.5 h-3.5" /> {t('lab.rt.stop')}</Button>}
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

// secção do terminal: alternância Simulado ⇄ Real (na web o real mostra o convite para a app)
function TerminalSection() {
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

// ─────────────────────────────────────────────────────────────────────────────
// ÁREA 4 — FERRAMENTAS (agrupadas: Dados / Texto e busca / Design)
// ─────────────────────────────────────────────────────────────────────────────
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

function JsonTool() {
  const { t } = useI18n()
  const [src, setSrc] = useState('{"plataforma":"Carsai LMS","pais":"Moçambique","lab":true}')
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
      <textarea aria-label={t('lab.json.in')} data-testid="lab-json-in" value={src} onChange={(e) => setSrc(e.target.value)}
        className="w-full h-28 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => act('fmt')}><Braces className="w-3.5 h-3.5" /> {t('lab.json.fmt')}</Button>
        <Button size="sm" variant="outline" onClick={() => act('min')}>{t('lab.json.min')}</Button>
        <CopyBtn text={out} label={t('lab.copy')} />
      </div>
      {err && <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {err}</p>}
      {!err && out && <pre aria-label={t('lab.json.out')} data-testid="lab-json-out" className="rounded-lg border bg-muted/30 p-3 font-mono text-xs overflow-auto max-h-44 whitespace-pre-wrap">{out}</pre>}
    </div>
  )
}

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
      <textarea aria-label={t('lab.regex.txt')} value={txt} onChange={(e) => setTxt(e.target.value)}
        className="w-full h-24 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
      <div aria-live="polite">
        {res.ok
          ? <p className="text-sm" data-testid="lab-regex-res">{t('lab.regex.hits')}: <strong>{res.m.length}</strong>{res.m.length > 0 && <> — <code className="font-mono text-primary">{res.m.slice(0, 10).join(', ')}</code></>}</p>
          : <p className="text-xs text-rose-600 font-mono" role="alert">⚠ {res.e}</p>}
      </div>
    </div>
  )
}

function Base64Tool() {
  const { t } = useI18n()
  const [txt, setTxt] = useState('Carsai LMS — Lab')
  const enc = (() => { try { return btoa(unescape(encodeURIComponent(txt))) } catch { return '' } })()
  const dec = (() => { try { return decodeURIComponent(escape(atob(txt))) } catch { return '' } })()
  const looksB64 = /^[A-Za-z0-9+/=]+\s*$/.test(txt) && txt.length % 4 === 0 && dec && dec !== txt
  return (
    <div className="space-y-3">
      <textarea aria-label={t('lab.b64.in')} value={txt} onChange={(e) => setTxt(e.target.value)}
        className="w-full h-20 rounded-lg border bg-muted/30 p-3 font-mono text-xs outline-none focus:border-ring/60" />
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

function ToolsBench() {
  const { t } = useI18n()
  // v2.175 (ES): ferramentas AGRUPADAS por área temática (pedido do produto:
  // «mais organizado e bem dividido») — Dados / Texto e busca / Design
  const groups: { id: string; title: string; tools: { id: string; icon: React.ComponentType<{ className?: string }>; title: string; body: React.ReactNode }[] }[] = [
    {
      id: 'data', title: t('lab.tools.g.data'), tools: [
        { id: 'json', icon: Braces, title: t('lab.json.title'), body: <JsonTool /> },
        { id: 'b64', icon: Binary, title: t('lab.b64.title'), body: <Base64Tool /> },
        { id: 'uuid', icon: Fingerprint, title: t('lab.uuid.title'), body: <UuidTool /> },
      ],
    },
    {
      id: 'text', title: t('lab.tools.g.text'), tools: [
        { id: 'regex', icon: Regex, title: t('lab.regex.title'), body: <RegexTool /> },
      ],
    },
    {
      id: 'design', title: t('lab.tools.g.design'), tools: [
        { id: 'color', icon: Palette, title: t('lab.color.title'), body: <ColorTool /> },
      ],
    },
  ]
  return (
    <div className="space-y-7" data-testid="lab-tools">
      {groups.map((g) => (
        <section key={g.id} aria-label={g.title}>
          <h3 className="carsai-eyebrow mb-3" data-testid={`lab-tools-${g.id}`}>{g.title}</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {g.tools.map((tl) => (
              <Card key={tl.id} className="carsai-panel py-0 rounded-2xl" data-testid={`lab-tool-${tl.id}`}>
                <CardContent className="p-5">
                  <h4 className="flex items-center gap-2 font-semibold text-sm mb-3"><tl.icon className="w-4 h-4 text-primary" /> {tl.title}</h4>
                  {tl.body}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ÁREA 1 — DESENVOLVIMENTO WEB (playground: editor + pré-visualização)
// ─────────────────────────────────────────────────────────────────────────────
function PlaygroundBench() {
  const { t } = useI18n()
  const [exId, setExId] = useState<string>('welcome')
  const [src, setSrc] = useState(() => ({ ...EX_WELCOME }))
  const [doc, setDoc] = useState(() => buildDoc(EX_WELCOME.html, EX_WELCOME.css, EX_WELCOME.js))
  const [tab, setTab] = useState<'html' | 'css' | 'js'>('html')
  const [auto, setAuto] = useState(true)
  const [dark, setDark] = useState(false)
  const [wrap, setWrap] = useState(true)
  const [fontSize, setFontSize] = useState(13)
  const timer = useRef<number | null>(null)
  const edRef = useRef<EditorView | null>(null)

  // tema actual do site → editor escuro/claro coerente
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')) }, [])

  const apply = useCallback((next: { html: string; css: string; js: string }) => {
    setDoc(buildDoc(next.html, next.css, next.js))
  }, [])

  const onEdit = (v: string) => {
    const next = { ...src, [tab]: v }
    setSrc(next)
    if (auto) {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => apply(next), 700)
    }
  }

  const pickExample = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id) || EXAMPLES[0]
    setExId(id); setSrc({ ...ex.f }); setTab('html'); apply({ ...ex.f })
  }

  const download = () => {
    const blob = new Blob([buildDoc(src.html, src.css, src.js)], { type: 'text/html' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'carsai-lab-experimento.html'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-3" data-testid="lab-playground">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-52" aria-label={t('lab.example')} data-testid="lab-example-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXAMPLES.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => apply(src)} className="gap-1.5" data-testid="lab-run"><Play className="w-3.5 h-3.5" /> {t('lab.run')}</Button>
        <Button size="sm" variant="outline" onClick={() => pickExample(exId)} className="gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> {t('lab.reset')}</Button>
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5"><Download className="w-3.5 h-3.5" /> {t('lab.download')}</Button>
        <div className="ml-auto flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <Switch checked={auto} onCheckedChange={setAuto} aria-label={t('lab.autoRun')} />
            <span className="hidden sm:inline">{t('lab.autoRun')}</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <Switch checked={dark} onCheckedChange={setDark} aria-label="dark editor" />
            <span className="hidden sm:inline">dark</span>
          </label>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="carsai-panel overflow-hidden flex flex-col" style={{ minHeight: '30rem' }}>
          <div className="flex items-center justify-between gap-2 pl-2 pr-3 pt-2 border-b bg-muted/30">
            <Tabs value={tab} onValueChange={(v) => setTab(v as 'html' | 'css' | 'js')}>
              <TabsList className="bg-transparent h-9">
                <TabsTrigger value="html" className="text-xs">HTML</TabsTrigger>
                <TabsTrigger value="css" className="text-xs">CSS</TabsTrigger>
                <TabsTrigger value="js" className="text-xs">JS</TabsTrigger>
              </TabsList>
            </Tabs>
            <EditorOptionsRow wrap={wrap} setWrap={setWrap} fontSize={fontSize} setFontSize={setFontSize} />
          </div>
          {/* v2.175 (ES): barra de inserção rápida — inspirada no quickTools do XCoder */}
          <QuickTools view={edRef} label={t('lab.pg.quick')} />
          <div className="flex-1 min-h-0 text-[13px]" data-testid="lab-editor">
            <Suspense fallback={<EditorFallback />}>
              <CodeMirrorEditor value={src[tab]} lang={tab} dark={dark} wrap={wrap} fontSize={fontSize}
                onChange={onEdit}
                onCreateEditor={(v) => { edRef.current = v }}
                onRun={() => apply(src)}
                onSave={download}
                className="h-full overflow-auto" />
            </Suspense>
          </div>
        </div>

        <div className="carsai-panel overflow-hidden flex flex-col" style={{ minHeight: '30rem' }}>
          <div className="px-4 py-2 border-b bg-muted/30 text-xs font-medium text-muted-foreground flex items-center gap-2">
            <FlaskConical className="w-3.5 h-3.5" /> {t('lab.preview')}
          </div>
          <iframe
            title={t('lab.preview')}
            sandbox="allow-scripts allow-modals"
            srcDoc={doc}
            className="flex-1 w-full bg-white"
            data-testid="lab-preview"
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t('lab.pg.hint')}</p>
    </div>
  )
}

// ───────
// ÁREA 2 — PROGRAMAÇÃO (JavaScript puro com consola capturada)
// ───────
function ProgBench() {
  const { t } = useI18n()
  const [exId, setExId] = useState<string>('fatorial')
  const [src, setSrc] = useState<string>(EX_FACT.js)
  const [doc, setDoc] = useState<string>(() => buildConsoleDoc(EX_FACT.js))
  const [auto, setAuto] = useState(true)
  const [dark, setDark] = useState(false)
  const [wrap, setWrap] = useState(true)
  const [fontSize, setFontSize] = useState(13)
  const timer = useRef<number | null>(null)
  const edRef = useRef<EditorView | null>(null)

  // tema actual do site → editor escuro/claro coerente
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')) }, [])

  const apply = useCallback((code: string) => {
    setDoc(buildConsoleDoc(code))
  }, [])

  const onEdit = (v: string) => {
    setSrc(v)
    if (auto) {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => apply(v), 700)
    }
  }

  const pickExample = (id: string) => {
    const ex = EXAMPLES_PROG.find((e) => e.id === id) || EXAMPLES_PROG[0]
    setExId(id); setSrc(ex.f.js); apply(ex.f.js)
  }

  const download = () => {
    const blob = new Blob([src], { type: 'text/javascript' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'carsai-lab-programa.js'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-3" data-testid="lab-programacao">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-52" aria-label={t('lab.example')} data-testid="lab-prog-example">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EXAMPLES_PROG.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => apply(src)} className="gap-1.5" data-testid="lab-prog-run"><Play className="w-3.5 h-3.5" /> {t('lab.run')}</Button>
        <Button size="sm" variant="outline" onClick={() => pickExample(exId)} className="gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> {t('lab.reset')}</Button>
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5"><Download className="w-3.5 h-3.5" /> {t('lab.prog.download')}</Button>
        <div className="ml-auto flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <Switch checked={auto} onCheckedChange={setAuto} aria-label={t('lab.autoRun')} />
            <span className="hidden sm:inline">{t('lab.autoRun')}</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <Switch checked={dark} onCheckedChange={setDark} aria-label="dark editor" />
            <span className="hidden sm:inline">dark</span>
          </label>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="carsai-panel overflow-hidden flex flex-col" style={{ minHeight: '26rem' }}>
          <div className="flex items-center justify-between gap-2 pl-2 pr-3 pt-2 border-b bg-muted/30">
            <span className="inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              <Braces className="w-3.5 h-3.5" /> JavaScript
            </span>
            <EditorOptionsRow wrap={wrap} setWrap={setWrap} fontSize={fontSize} setFontSize={setFontSize} />
          </div>
          <QuickTools view={edRef} label={t('lab.pg.quick')} />
          <div className="flex-1 min-h-0 text-[13px]" data-testid="lab-prog-editor">
            <Suspense fallback={<EditorFallback />}>
              <CodeMirrorEditor value={src} lang="js" dark={dark} wrap={wrap} fontSize={fontSize}
                onChange={onEdit}
                onCreateEditor={(v) => { edRef.current = v }}
                onRun={() => apply(src)}
                onSave={download}
                className="h-full overflow-auto" />
            </Suspense>
          </div>
        </div>

        <div className="carsai-panel overflow-hidden flex flex-col" style={{ minHeight: '26rem' }}>
          <div className="px-4 py-2 border-b bg-muted/30 text-xs font-medium text-muted-foreground flex items-center gap-2">
            <TerminalSquare className="w-3.5 h-3.5" /> {t('lab.prog.console')}
          </div>
          <iframe
            title={t('lab.prog.console')}
            sandbox="allow-scripts allow-modals"
            srcDoc={doc}
            className="flex-1 w-full bg-stone-950"
            data-testid="lab-prog-console"
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{t('lab.prog.hint')}</p>
    </div>
  )
}

// ───────
// ÁREAS — grelha inicial + vista por área (pedido do produto: «bem dividido»)
// ───────
type LabArea = 'web' | 'prog' | 'term' | 'tools'

const AREAS: { id: LabArea; icon: LucideIcon; name: string; desc: string; chip: React.CSSProperties }[] = [
  {
    id: 'web', icon: Code, name: 'lab.area.web.name', desc: 'lab.area.web.desc',
    chip: { borderColor: 'rgba(56,189,248,.4)', background: 'rgba(56,189,248,.12)', color: '#7dd3fc' },
  },
  {
    id: 'prog', icon: Braces, name: 'lab.area.prog.name', desc: 'lab.area.prog.desc',
    chip: { borderColor: 'rgba(251,191,36,.4)', background: 'rgba(251,191,36,.12)', color: '#fcd34d' },
  },
  {
    id: 'term', icon: TerminalSquare, name: 'lab.area.term.name', desc: 'lab.area.term.desc',
    chip: { borderColor: 'rgba(52,211,153,.4)', background: 'rgba(52,211,153,.12)', color: '#6ee7b7' },
  },
  {
    id: 'tools', icon: Wrench, name: 'lab.area.tools.name', desc: 'lab.area.tools.desc',
    chip: { borderColor: 'rgba(167,139,250,.4)', background: 'rgba(167,139,250,.12)', color: '#c4b5fd' },
  },
]

function AreasGrid({ onOpen }: { onOpen: (a: LabArea) => void }) {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t('lab.areas.sub')}</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="lab-areas">
        {AREAS.map((a) => (
          <div key={a.id} className="carsai-panel flex flex-col gap-3 rounded-2xl p-5" data-testid={`lab-area-${a.id}`}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border" style={a.chip} aria-hidden>
              <a.icon className="h-5 w-5" />
            </span>
            <h3 className="text-base font-semibold leading-tight">{t(a.name)}</h3>
            <p className="flex-1 text-xs leading-relaxed text-muted-foreground">{t(a.desc)}</p>
            <Button size="sm" variant="outline" className="mt-auto justify-center gap-1.5"
              onClick={() => onOpen(a.id)} data-testid={`lab-open-${a.id}`}
              aria-label={`${t(a.name)} — ${t('lab.areas.open')}`}>
              {t('lab.areas.open')} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}

function AreaView({ area, onBack }: { area: LabArea; onBack: () => void }) {
  const { t } = useI18n()
  const meta = AREAS.find((a) => a.id === area)!
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="ghost" className="-ml-2 gap-1.5" onClick={onBack} data-testid="lab-back">
          <ArrowLeft className="h-4 w-4" /> {t('lab.areas.back')}
        </Button>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border" style={meta.chip} aria-hidden>
          <meta.icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 className="truncate font-semibold leading-tight">{t(meta.name)}</h2>
          <p className="truncate text-xs text-muted-foreground">{t(meta.desc)}</p>
        </div>
      </div>
      {area === 'web' && <PlaygroundBench />}
      {area === 'prog' && <ProgBench />}
      {area === 'term' && <TerminalSection />}
      {area === 'tools' && <ToolsBench />}
    </div>
  )
}

// ───────
// PÁGINA
// ───────
export function LabPage() {
  const { t } = useI18n()
  // v2.175 (ES): o laboratório abre na GRELHA DE ÁREAS e desce para a área
  // escolhida (Web / Programação / Terminal / Ferramentas). Dentro das áreas
  // autenticadas (student/lab, instructor/lab) a sidebar permanece visível.
  const [area, setArea] = useState<LabArea | null>(null)
  return (
    <div className="min-h-[70vh]">
      <section className="relative overflow-hidden border-b bg-stone-950 text-white">
        <div className="carsai-blueprint" aria-hidden />
        <div className="carsai-halo" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-12">
          <span className="carsai-eyebrow" style={{ color: 'oklch(0.85 0.13 65)' }}>Carsai LMS</span>
          <h1 className="carsai-h1-hero carsai-display mt-2 font-bold" data-testid="lab-title">
            {t('lab.title')} <FlaskConical className="inline h-8 w-8 text-orange-400" aria-hidden />
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-stone-300">{t('lab.sub')}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className="carsai-chip" style={{ borderColor: 'rgba(251,146,60,.4)', background: 'rgba(251,146,60,.12)', color: '#fdba74' }}>CodeMirror 6</span>
            <span className="carsai-chip" style={{ borderColor: 'rgba(74,222,128,.4)', background: 'rgba(74,222,128,.12)', color: '#86efac' }}>Alpine Linux</span>
            <span className="carsai-chip" style={{ borderColor: 'rgba(56,189,248,.4)', background: 'rgba(56,189,248,.12)', color: '#7dd3fc' }}>100% no navegador</span>
          </div>
        </div>
      </section>

      <div className="carsai-section mx-auto max-w-7xl px-4">
        {area
          ? <AreaView area={area} onBack={() => setArea(null)} />
          : <AreasGrid onOpen={setArea} />}
      </div>
    </div>
  )
}
