// Carsai Academy — v2.176 (ET): bancadas de DESENVOLVIMENTO WEB e PROGRAMAÇÃO.
// v2.176: layout COMPACTO — uma só barra de ferramentas (inserção rápida +
// moldar + tamanho do tipo de letra) e, no móvel, o editor e a pré-visualização
// alternam por separadores em vez de se empilharem (pedido do produto: «o editor
// é longo demais»). No desktop continuam lado a lado.
'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, Download, FlaskConical, TerminalSquare, Braces } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useI18n } from '@/lib/i18n'
import type { EditorView } from '@codemirror/view'
import { CodeMirrorEditor, EditorPane, SuspenseEditor, SplitPanes } from '@/components/lab/editor'
import { WEB_EXAMPLES, PROG_EXAMPLES, buildDoc, buildConsoleDoc } from '@/components/lab/examples'

// ───────
// ÁREA 1 — DESENVOLVIMENTO WEB (playground: editor + pré-visualização)
// ───────
export function PlaygroundBench() {
  const { t } = useI18n()
  const [exId, setExId] = useState<string>('welcome')
  const [src, setSrc] = useState(() => ({ ...WEB_EXAMPLES[0].f }))
  const [doc, setDoc] = useState(() => buildDoc(WEB_EXAMPLES[0].f.html, WEB_EXAMPLES[0].f.css, WEB_EXAMPLES[0].f.js))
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
    const ex = WEB_EXAMPLES.find((e) => e.id === id) || WEB_EXAMPLES[0]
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

  const editorPane = (
    <EditorPane
      title={
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'html' | 'css' | 'js')}>
          <TabsList className="bg-transparent h-9">
            <TabsTrigger value="html" className="text-xs">HTML</TabsTrigger>
            <TabsTrigger value="css" className="text-xs">CSS</TabsTrigger>
            <TabsTrigger value="js" className="text-xs">JS</TabsTrigger>
          </TabsList>
        </Tabs>
      }
      head={
        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <Switch checked={dark} onCheckedChange={setDark} aria-label="dark editor" />
          <span className="hidden sm:inline">dark</span>
        </label>
      }
      view={edRef} label={t('lab.pg.quick')} wrap={wrap} setWrap={setWrap} fontSize={fontSize} setFontSize={setFontSize}
      heightClass="h-[24rem] lg:h-[30rem]"
    >
      <SuspenseEditor>
        <CodeMirrorEditor value={src[tab]} lang={tab} dark={dark} wrap={wrap} fontSize={fontSize}
          onChange={onEdit}
          onCreateEditor={(v) => { edRef.current = v }}
          onRun={() => apply(src)}
          onSave={download}
          className="h-full overflow-auto" />
      </SuspenseEditor>
    </EditorPane>
  )

  const previewPane = (
    <div className="carsai-panel overflow-hidden flex flex-col h-full">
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
  )

  return (
    <div className="space-y-3" data-testid="lab-playground">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-52" aria-label={t('lab.example')} data-testid="lab-example-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WEB_EXAMPLES.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => apply(src)} className="gap-1.5" data-testid="lab-run"><Play className="w-3.5 h-3.5" /> {t('lab.run')}</Button>
        <Button size="sm" variant="outline" onClick={() => pickExample(exId)} className="gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> {t('lab.reset')}</Button>
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5"><Download className="w-3.5 h-3.5" /> {t('lab.download')}</Button>
        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <Switch checked={auto} onCheckedChange={setAuto} aria-label={t('lab.autoRun')} />
          <span className="hidden sm:inline">{t('lab.autoRun')}</span>
        </label>
      </div>
      <SplitPanes
        a={editorPane}
        b={previewPane}
        labelA={t('lab.ed.code')}
        labelB={t('lab.preview')}
        testA="code"
        testB="preview"
      />
      <p className="text-xs text-muted-foreground">{t('lab.pg.hint')}</p>
    </div>
  )
}

// ───────
// ÁREA 2 — PROGRAMAÇÃO (JavaScript puro com consola capturada)
// ───────
export function ProgBench() {
  const { t } = useI18n()
  const [exId, setExId] = useState<string>('fatorial')
  const [src, setSrc] = useState<string>(PROG_EXAMPLES[0].f.js)
  const [doc, setDoc] = useState<string>(() => buildConsoleDoc(PROG_EXAMPLES[0].f.js))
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
    const ex = PROG_EXAMPLES.find((e) => e.id === id) || PROG_EXAMPLES[0]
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

  const editorPane = (
    <EditorPane
      title={
        <span className="inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
          <Braces className="w-3.5 h-3.5" /> JavaScript
        </span>
      }
      head={
        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <Switch checked={dark} onCheckedChange={setDark} aria-label="dark editor" />
          <span className="hidden sm:inline">dark</span>
        </label>
      }
      view={edRef} label={t('lab.pg.quick')} wrap={wrap} setWrap={setWrap} fontSize={fontSize} setFontSize={setFontSize}
      heightClass="h-[22rem] lg:h-[28rem]"
    >
      <SuspenseEditor>
        <CodeMirrorEditor value={src} lang="js" dark={dark} wrap={wrap} fontSize={fontSize}
          onChange={onEdit}
          onCreateEditor={(v) => { edRef.current = v }}
          onRun={() => apply(src)}
          onSave={download}
          className="h-full overflow-auto" />
      </SuspenseEditor>
    </EditorPane>
  )

  const consolePane = (
    <div className="carsai-panel overflow-hidden flex flex-col h-full">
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
  )

  return (
    <div className="space-y-3" data-testid="lab-programacao">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-52" aria-label={t('lab.example')} data-testid="lab-prog-example">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PROG_EXAMPLES.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => apply(src)} className="gap-1.5" data-testid="lab-prog-run"><Play className="w-3.5 h-3.5" /> {t('lab.run')}</Button>
        <Button size="sm" variant="outline" onClick={() => pickExample(exId)} className="gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> {t('lab.reset')}</Button>
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5"><Download className="w-3.5 h-3.5" /> {t('lab.prog.download')}</Button>
        <label className="ml-auto flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
          <Switch checked={auto} onCheckedChange={setAuto} aria-label={t('lab.autoRun')} />
          <span className="hidden sm:inline">{t('lab.autoRun')}</span>
        </label>
      </div>
      <SplitPanes
        a={editorPane}
        b={consolePane}
        labelA={t('lab.ed.code')}
        labelB={t('lab.prog.console')}
        testA="code"
        testB="console"
      />
      <p className="text-xs text-muted-foreground">{t('lab.prog.hint')}</p>
    </div>
  )
}
