// Carsai Academy — v2.176 (ET): o editor do Laboratório — CodeMirror 6 num CHUNK
// PRÓPRIO (React.lazy), com funcionalidades inspiradas no XCoder (carsaimz/xcoder,
// src/cm/*): autocompletar (palavras do próprio documento + snippets por
// linguagem — inspirado em localWordCompletions.ts e snippets.js), guias de
// indentação (indentGuides.ts), chips de cor nos hex (colorChip.ts/colorView.ts),
// painel de busca, moldar linhas, scroll past end, tamanho do tipo de letra,
// barra de inserção rápida (quickTools) e atalhos Mod-Enter / Mod-s.
// v2.176: a barra de ferramentas passa a ser UMA linha compacta (o editor era
// «longo demais») e no móvel o editor e a saída alternam por separadores em vez
// de se empilharem.
'use client'
import React, { lazy, Suspense, useState } from 'react'
import type { EditorView, DecorationSet, Decoration, ViewUpdate, WidgetType } from '@codemirror/view'
import type { Extension } from '@codemirror/state'
import type { CompletionContext } from '@codemirror/autocomplete'
import { Button } from '@/components/ui/button'
import { WrapText } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export type EdLang = 'html' | 'css' | 'js' | 'json' | 'python' | 'sql'

// ── Editor CodeMirror — CHUNK PRÓPRIO (o resto do Laboratório pinta antes) ──
export const CodeMirrorEditor = lazy(async () => {
  const [
    { default: CodeMirror },
    viewMod,
    stateMod,
    { search },
    acMod,
    jsMod,
    htmlMod,
    cssMod,
    jsonMod,
    pyMod,
    sqlMod,
    { oneDark },
  ] = await Promise.all([
    import('@uiw/react-codemirror'),
    import('@codemirror/view'),
    import('@codemirror/state'),
    import('@codemirror/search'),
    import('@codemirror/autocomplete'),
    import('@codemirror/lang-javascript'),
    import('@codemirror/lang-html'),
    import('@codemirror/lang-css'),
    import('@codemirror/lang-json'),
    import('@codemirror/lang-python'),
    import('@codemirror/lang-sql'),
    import('@codemirror/theme-one-dark'),
  ])
  // valores com alias (os tipos vêm dos import type acima — uma desestruturação
  // de módulo perde a «dualidade» classe/tipo do CodeMirror)
  const { EditorView: EV, keymap, ViewPlugin, Decoration: Dec, WidgetType: Wt, scrollPastEnd } = viewMod
  const { RangeSetBuilder } = stateMod
  const { autocompletion, snippet } = acMod
  const { javascript, javascriptLanguage } = jsMod
  const { html, htmlLanguage } = htmlMod
  const { css, cssLanguage } = cssMod
  const { json } = jsonMod
  const { python, pythonLanguage } = pyMod
  const { sql } = sqlMod

  type Props = {
    value: string
    lang: EdLang
    dark: boolean
    onChange: (v: string) => void
    className?: string
    wrap?: boolean
    fontSize?: number
    onRun?: () => void
    onSave?: () => void
    onCreateEditor?: (view: EditorView) => void
  }

  // ── Snippets por linguagem (inspirado no snippets.js do XCoder) ────────────
  type Snip = { label: string; detail?: string; apply: ReturnType<typeof snippet> }
  const S = (body: string) => snippet(body)
  const SNIPPETS: Record<EdLang, Snip[]> = {
    html: [
      { label: 'html5', detail: 'página completa', apply: S('<!doctype html>\n<html lang="pt">\n<head>\n  <meta charset="utf-8">\n  <title>${Título}</title>\n</head>\n<body>\n  $0\n</body>\n</html>') },
      { label: 'table', detail: 'tabela', apply: S('<table>\n  <thead>\n    <tr><th>${Coluna}</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>${Dado}</td></tr>\n  </tbody>\n</table>') },
      { label: 'form', detail: 'formulário', apply: S('<form>\n  <label>\n    ${Etiqueta}\n    <input type="text" name="${nome}" />\n  </label>\n  <button type="submit">Enviar</button>\n</form>') },
      { label: 'linkcss', detail: 'folha de estilos', apply: S('<link rel="stylesheet" href="${estilos.css}" />') },
      { label: 'script', detail: 'bloco de JS', apply: S('<script>\n  $0\n</script>') },
      { label: 'img', detail: 'imagem', apply: S('<img src="${foto.jpg}" alt="${descrição}" />') },
    ],
    css: [
      { label: 'flex', detail: 'linha flexível', apply: S('display: flex;\nalign-items: ${center};\njustify-content: ${center};\ngap: ${1rem};') },
      { label: 'grid', detail: 'grelha', apply: S('display: grid;\ngrid-template-columns: repeat(${3}, 1fr);\ngap: ${1rem};') },
      { label: 'center', detail: 'centrar tudo', apply: S('display: grid;\nplace-items: center;') },
      { label: 'media', detail: 'media query', apply: S('@media (max-width: ${640px}) {\n  $0\n}') },
      { label: 'radius', detail: 'cantos arredondados', apply: S('border-radius: ${1rem};') },
      { label: 'shadow', detail: 'sombra suave', apply: S('box-shadow: 0 10px 30px rgba(0,0,0,.12);') },
    ],
    js: [
      { label: 'fn', detail: 'função', apply: S('function ${nome}(${args}) {\n  $0\n}') },
      { label: 'arrow', detail: 'função seta', apply: S('const ${nome} = (${args}) => {\n  $0\n}') },
      { label: 'for', detail: 'ciclo clássico', apply: S('for (let i = 0; i < ${10}; i++) {\n  $0\n}') },
      { label: 'forof', detail: 'ciclo for…of', apply: S('for (const ${item} of ${lista}) {\n  $0\n}') },
      { label: 'ifelse', detail: 'se…senão', apply: S('if (${condição}) {\n  $0\n} else {\n  \n}') },
      { label: 'log', detail: 'console.log', apply: S('console.log(${valor})') },
      { label: 'qs', detail: 'querySelector', apply: S("document.querySelector('${.classe}')") },
      { label: 'listener', detail: 'ouvinte de evento', apply: S("${seletor}.addEventListener('click', () => {\n  $0\n})") },
      { label: 'class', detail: 'classe', apply: S('class ${Nome} {\n  constructor(${args}) {\n    $0\n  }\n}') },
      { label: 'try', detail: 'try/catch', apply: S('try {\n  $0\n} catch (err) {\n  console.error(err)\n}') },
      { label: 'fetch', detail: 'pedido HTTP', apply: S("fetch('${https://…}')\n  .then((r) => r.json())\n  .then((dados) => console.log(dados))\n  .catch((err) => console.error(err))") },
    ],
    json: [],
    python: [
      { label: 'def', detail: 'função', apply: S('def ${nome}(${args}):\n    $0') },
      { label: 'class', detail: 'classe', apply: S('class ${Nome}:\n    def __init__(self, ${args}):\n        $0') },
      { label: 'for', detail: 'ciclo for', apply: S('for ${item} in ${lista}:\n    $0') },
      { label: 'ifmain', detail: 'ponto de entrada', apply: S("if __name__ == '__main__':\n    $0") },
      { label: 'with', detail: 'abrir ficheiro', apply: S("with open('${ficheiro.txt}') as ${f}:\n    $0") },
      { label: 'try', detail: 'try/except', apply: S('try:\n    $0\nexcept Exception as err:\n    print(err)') },
      { label: 'print', detail: 'escrever na saída', apply: S('print(${valor})') },
    ],
    sql: [
      { label: 'sel', detail: 'SELECT com WHERE', apply: S('SELECT ${*}\nFROM ${tabela}\nWHERE ${coluna} = ${valor};') },
      { label: 'selo', detail: 'SELECT ordenado', apply: S('SELECT ${*}\nFROM ${tabela}\nORDER BY ${coluna} DESC\nLIMIT ${10};') },
      { label: 'ins', detail: 'INSERT', apply: S("INSERT INTO ${tabela} VALUES (${valores});") },
      { label: 'upd', detail: 'UPDATE', apply: S("UPDATE ${tabela} SET ${coluna} = ${valor} WHERE ${condição};") },
      { label: 'del', detail: 'DELETE', apply: S("DELETE FROM ${tabela} WHERE ${condição};") },
      { label: 'ct', detail: 'CREATE TABLE', apply: S('CREATE TABLE ${tabela} (\n  id INT,\n  nome TEXT\n);') },
    ],
  }

  // ── Fontes de autocompletar: snippets + palavras do próprio documento ──────
  // (inspirado no localWordCompletions.ts do XCoder: colecciona identificadores
  // do ficheiro actual e oferecê-los-los enquanto se escreve)
  const WORD: Record<EdLang, RegExp> = {
    html: /^[A-Za-z][\w-]*$/, css: /^[A-Za-z-][\w-]*$/, js: /^[A-Za-z_$][\w$]*$/,
    json: /^[A-Za-z_$][\w$]*$/, python: /^[A-Za-z_][\w_]*$/, sql: /^[A-Za-z_][\w_]*$/,
  }
  const MATCH: Record<EdLang, RegExp> = {
    html: /[A-Za-z][\w-]*/, css: /[A-Za-z-][\w-]*/, js: /[A-Za-z_$][\w$]*/,
    json: /[A-Za-z_$][\w$]*/, python: /[A-Za-z_][\w_]*/, sql: /[A-Za-z_][\w_]*/,
  }

  const combinedSource = (lang: EdLang) => (context: CompletionContext) => {
    const snips = SNIPPETS[lang] || []
    const word = context.matchBefore(MATCH[lang])
    const prefix = word ? word.text.toLowerCase() : ''
    if (!word && !context.explicit) return null
    const from = word ? word.from : context.pos
    const snippetOpts = snips
      .filter((s) => s.label.toLowerCase().startsWith(prefix))
      .map((s) => ({ label: s.label, detail: s.detail, apply: s.apply, type: 'keyword' }))
    // palavras do documento (≥3 caracteres, sem repetir a palavra em curso)
    const seen = new Set<string>()
    const text = context.state.doc.toString()
    const re = new RegExp(MATCH[lang].source, 'g')
    let m: RegExpExecArray | null
    const wordOpts: { label: string; type: string }[] = []
    while ((m = re.exec(text)) && wordOpts.length < 40) {
      const w = m[0]
      if (w.length >= 3 && !seen.has(w) && w.toLowerCase() !== prefix && w.toLowerCase().startsWith(prefix)) {
        seen.add(w)
        wordOpts.push({ label: w, type: 'text' })
      }
    }
    const options = [...snippetOpts, ...wordOpts]
    if (!options.length) return null
    return { from, options, validFor: WORD[lang] }
  }

  // regista as fontes nos dados da linguagem (mantém as fontes nativas do
  // CodeMirror — HTML/CSS/JS continuam a completar etiquetas, propriedades…).
  // Aceita LanguageSupport (.language.data) e LRLanguage directa (.data).
  const attachCompletions = (support: unknown, lang: EdLang) => {
    try {
      const s = support as { language?: { data: { of: (d: unknown) => void } }; data?: { of: (d: unknown) => void } }
      const data = s.language?.data ?? s.data
      data?.of({ autocomplete: combinedSource(lang) })
    } catch { /* nunca bloquear o editor */ }
  }
  attachCompletions(javascriptLanguage, 'js')
  attachCompletions(htmlLanguage, 'html')
  attachCompletions(cssLanguage, 'css')
  attachCompletions(pythonLanguage, 'python')
  // instância SQL criada UMA vez (completar snippets + palavras registados nos dados)
  const sqlSupport = sql()
  attachCompletions(sqlSupport, 'sql')

  // ── Guias de indentação (inspirado no indentGuides.ts do XCoder) ───────────
  class GuideWidget extends Wt {
    toDOM() {
      const s = document.createElement('span')
      s.className = 'cm-indent-guide'
      s.setAttribute('aria-hidden', 'true')
      return s
    }
    eq() { return true }
    ignoreEvent() { return true }
  }
  const indentGuides = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      constructor(view: EditorView) { this.decorations = this.build(view) }
      update(u: ViewUpdate) { if (u.docChanged || u.viewportChanged) this.decorations = this.build(u.view) }
      build(view: EditorView) {
        const b = new RangeSetBuilder<Decoration>()
        for (const { from, to } of view.visibleRanges) {
          for (let pos = from; pos <= to;) {
            const line = view.state.doc.lineAt(pos)
            const m = /^(?: {2}|\t)+/.exec(line.text)
            const rest = m ? line.text.slice(m[0].length) : ''
            if (m && rest.trim().length) {
              const depth = m[0].includes('\t') ? m[0].length : m[0].length / 2
              for (let d = 1; d < depth; d++) {
                const col = d * 2
                if (col <= m[0].length) b.add(line.from + col, line.from + col, Dec.widget({ widget: new GuideWidget(), side: -1 }))
              }
            }
            if (line.to >= to) break
            pos = line.to + 1
          }
        }
        return b.finish()
      }
    },
    { decorations: (v) => v.decorations },
  )

  // ── Chips de cor nos valores hex (inspirado no colorChip/colorView do XCoder)
  class ChipWidget extends Wt {
    color: string
    constructor(color: string) { super(); this.color = color }
    toDOM() {
      const s = document.createElement('span')
      s.className = 'cm-color-chip'
      s.style.background = this.color
      s.setAttribute('aria-hidden', 'true')
      return s
    }
    eq(o: ChipWidget) { return o.color === this.color }
    ignoreEvent() { return true }
  }
  const colorChips = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      constructor(view: EditorView) { this.decorations = this.build(view) }
      update(u: ViewUpdate) { if (u.docChanged || u.viewportChanged) this.decorations = this.build(u.view) }
      build(view: EditorView) {
        const b = new RangeSetBuilder<Decoration>()
        for (const { from, to } of view.visibleRanges) {
          for (let pos = from; pos <= to;) {
            const line = view.state.doc.lineAt(pos)
            for (const m of line.text.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
              const hex = m[0]
              let color: string | null = null
              if (hex.length === 7 || hex.length === 9) color = hex
              else if (hex.length === 4) color = `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
              if (color) b.add(line.from + (m.index ?? 0), line.from + (m.index ?? 0), Dec.widget({ widget: new ChipWidget(color), side: 1 }))
            }
            if (line.to >= to) break
            pos = line.to + 1
          }
        }
        return b.finish()
      }
    },
    { decorations: (v) => v.decorations },
  )

  const Comp = (props: Props) => {
    const langExt: Extension = props.lang === 'html' ? html({ matchClosingTags: true, autoCloseTags: true })
      : props.lang === 'css' ? css()
      : props.lang === 'json' ? json()
      : props.lang === 'python' ? python()
      : props.lang === 'sql' ? sqlSupport
      : javascript()
    return (
      <CodeMirror
        value={props.value}
        height="100%"
        theme={props.dark ? oneDark : 'light'}
        extensions={[
          langExt,
          search({ top: true }),
          scrollPastEnd(),
          indentGuides,
          colorChips,
          // autocompletion explícita (a do basicSetup fica DESLIGADA para não duplicar)
          autocompletion({ activateOnTyping: true, icons: true, maxRenderedOptions: 40 }),
          ...(props.wrap ? [EV.lineWrapping] : []),
          EV.theme({
            '&': { fontSize: `${props.fontSize ?? 13}px` },
            '.cm-indent-guide': {
              display: 'inline-block', width: '0', height: '1.15em',
              borderLeft: props.dark ? '1px solid rgba(255,255,255,.14)' : '1px solid rgba(0,0,0,.12)',
              margin: '0 -1px 0 0',
            },
            '.cm-color-chip': {
              display: 'inline-block', width: '.85em', height: '.85em',
              border: '1px solid rgba(0,0,0,.2)', borderRadius: '.2em',
              margin: '0 .15em 0 0', verticalAlign: '-.1em',
            },
          }),
          keymap.of([
            ...(props.onRun ? [{ key: 'Mod-Enter', preventDefault: true, run: () => { props.onRun?.(); return true } }] : []),
            ...(props.onSave ? [{ key: 'Mod-s', preventDefault: true, run: () => { props.onSave?.(); return true } }] : []),
          ]),
        ]}
        onChange={props.onChange}
        onCreateEditor={props.onCreateEditor}
        className={props.className}
        basicSetup={{ lineNumbers: true, foldGutter: true, autocompletion: false, highlightSelectionMatches: true }}
      />
    )
  }
  return { default: Comp }
})

export const EditorFallback = () => (
  <div className="flex items-center justify-center h-full min-h-48 text-sm text-muted-foreground gap-2" aria-live="polite">
    <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden />
    CodeMirror…
  </div>
)

// ── Inserção rápida no cursor (inspirada no quickTools do XCoder) ──────────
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

// ── BARRA ÚNICA do editor (v2.176: o editor era «longo demais» — as duas
// barras passam a uma só linha compacta com inserção rápida + opções) ──────
export function BenchBar({ view, label, wrap, setWrap, fontSize, setFontSize }: {
  view: React.RefObject<EditorView | null>
  label: string
  wrap: boolean
  setWrap: (v: boolean) => void
  fontSize: number
  setFontSize: (fn: (f: number) => number) => void
}) {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b bg-muted/30 px-2 py-1.5" role="toolbar" aria-label={label}>
      {QUICK_ITEMS.map((q) => (
        <button key={q.k} type="button" onClick={() => insertAtCursor(view.current, q.ins, q.back ?? 0)}
          aria-label={`${label} ${q.label}`}
          className="h-7 shrink-0 rounded-md border bg-background/70 px-1.5 font-mono text-[11px] leading-none text-foreground/80 transition hover:bg-secondary active:scale-95">
          {q.label}
        </button>
      ))}
      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden />
      <span className="ml-auto flex shrink-0 items-center gap-1.5 pl-1">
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
      </span>
    </div>
  )
}

// ── Painéis: lado a lado no desktop; no MÓVEL alternam por separadores
// (v2.176: «o editor é longo demais» — editor e saída deixam de se empilhar) ─
export function SplitPanes({ a, b, labelA, labelB, testA, testB, heightClass = 'h-[24rem] lg:h-[30rem]' }: {
  a: React.ReactNode
  b: React.ReactNode
  labelA: string
  labelB: string
  testA: string
  testB: string
  heightClass?: string
}) {
  const { t } = useI18n()
  const [show, setShow] = useState<'a' | 'b'>('a')
  const tabCls = (on: boolean) =>
    cn('rounded-md px-3 py-1.5 text-xs font-semibold transition', on ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground')
  return (
    <div>
      <div className="mb-3 inline-flex rounded-lg border p-0.5 bg-muted/40 lg:hidden" role="tablist" aria-label={t('lab.ed.view')}>
        <button type="button" role="tab" aria-selected={show === 'a'} onClick={() => setShow('a')}
          data-testid={testA} className={tabCls(show === 'a')}>{labelA}</button>
        <button type="button" role="tab" aria-selected={show === 'b'} onClick={() => setShow('b')}
          data-testid={testB} className={tabCls(show === 'b')}>{labelB}</button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={cn('min-w-0', show === 'a' ? '' : 'hidden lg:block')} data-testid={`lab-pane-${testA}`}>{a}</div>
        <div className={cn('min-w-0', show === 'b' ? '' : 'hidden lg:block')} data-testid={`lab-pane-${testB}`}>{b}</div>
      </div>
    </div>
  )
}

// Painel padrão do editor (cabeçalho com abas/etiqueta + barra única + CodeMirror)
export function EditorPane({ title, head, children, ...bar }: {
  title: React.ReactNode
  head?: React.ReactNode
  children: React.ReactNode
  view: React.RefObject<EditorView | null>
  label: string
  wrap: boolean
  setWrap: (v: boolean) => void
  fontSize: number
  setFontSize: (fn: (f: number) => number) => void
  heightClass?: string
}) {
  return (
    <div className={cn('carsai-panel overflow-hidden flex flex-col', bar.heightClass)}>
      <div className="flex items-center justify-between gap-2 pl-2 pr-3 pt-2 border-b bg-muted/30">
        {title}
        {head}
      </div>
      <BenchBar view={bar.view} label={bar.label} wrap={bar.wrap} setWrap={bar.setWrap} fontSize={bar.fontSize} setFontSize={bar.setFontSize} />
      <div className="flex-1 min-h-0 text-[13px]">{children}</div>
    </div>
  )
}

export function SuspenseEditor({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<EditorFallback />}>{children}</Suspense>
}
