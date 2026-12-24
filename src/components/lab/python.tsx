// Carsai Academy — v2.176 (ET): ÁREA PYTHON do Laboratório.
// · No NAVEGADOR: editor CodeMirror com autocompletar + snippets + 3 exemplos;
//   a execução REAL de Python é pesada (runtime de dezenas de MB) e segue a
//   regra do produto: descarrega-se DENTRO da app e fica guardada no dispositivo.
// · Na APP (Android, terminal real instalado): um clique corre «apk add python3»
//   (o apk descarrega o Python para o rootfs privado, que persiste) e o script
//   do editor é enviado ao stdin do shell num heredoc — Python verdadeiro,
//   saída em directo na consola do laboratório.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Download, Play, TerminalSquare, HardDriveDownload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useI18n } from '@/lib/i18n'
import type { EditorView } from '@codemirror/view'
import { CodeMirrorEditor, EditorPane, SuspenseEditor, SplitPanes } from '@/components/lab/editor'
import { PYTHON_EXAMPLES } from '@/components/lab/examples'
import { useAlpineSession, WebGateCard, InstallCard, scriptToStdin, sleep } from '@/components/lab/terminal'

const sleepMs = sleep

// Consola do Python real (apenas na app): instala o Python com apk e executa o
// script do editor via stdin (heredoc entre plicas — sem interpolação do shell).
function PythonRunner({ src }: { src: string }) {
  const { t } = useI18n()
  const session = useAlpineSession()
  const { native, status, running, text, error } = session
  const outRef = useRef<HTMLDivElement>(null)

  useEffect(() => { outRef.current?.scrollTo({ top: outRef.current.scrollHeight }) }, [text])

  if (!native) {
    return <WebGateCard title={t('lab.py.output')} note={t('lab.py.webNote')} testId="lab-python-web" />
  }
  if (!status?.installed) {
    return <InstallCard title={t('lab.py.output')} desc={t('lab.py.installDesc')} session={session} testId="lab-python-install" />
  }

  const apkAdd = async () => {
    if (!running) { await session.start(); await sleepMs(2000) }
    session.setText((p) => p + '\n~ $ apk add python3\n')
    session.writeRaw('apk add python3\n')
  }
  const run = async () => {
    if (!running) { await session.start(); await sleepMs(2000) }
    session.setText((p) => p + '\n~ $ python3 (script do editor)\n')
    session.writeRaw(scriptToStdin(src, 'python3 -'))
  }

  return (
    <div className="carsai-panel overflow-hidden flex flex-col h-full" data-testid="lab-python-runner">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b bg-stone-950 text-stone-300">
        <TerminalSquare className="w-4 h-4" aria-hidden />
        <span className="text-xs font-mono">python3 — Alpine real (proot)</span>
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => { void apkAdd() }} data-testid="lab-python-apk">
            <HardDriveDownload className="w-3.5 h-3.5" /> {t('lab.py.installPy')}
          </Button>
          <Button size="sm" className="h-7 text-xs gap-1.5" onClick={() => { void run() }} data-testid="lab-python-run">
            <Play className="w-3.5 h-3.5" /> {t('lab.py.runScript')}
          </Button>
          {running && <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => { void session.stop() }}><X className="w-3.5 h-3.5" /> {t('lab.rt.stop')}</Button>}
          <Button size="sm" variant="outline" className="h-7 text-xs border-white/20 bg-transparent text-stone-300 hover:bg-white/10 hover:text-white" onClick={() => session.setText('')}>{t('lab.term.clear')}</Button>
        </span>
      </div>
      <div
        ref={outRef}
        className="flex-1 min-h-0 bg-stone-950 text-emerald-100/90 font-mono text-[12.5px] leading-relaxed p-4 overflow-y-auto whitespace-pre-wrap break-words"
        role="log" aria-live="polite" aria-label={t('lab.py.output')}
      >
        <div className="whitespace-pre-wrap break-all">{text}</div>
      </div>
      <p className="px-3 py-2 text-[11px] text-muted-foreground border-t bg-muted/30">{running ? t('lab.py.runningHint') : t('lab.py.stoppedHint')}</p>
      {error && <p className="px-3 py-2 text-xs text-rose-600 font-mono border-t" role="alert">⚠ {error}</p>}
    </div>
  )
}

export function PythonBench() {
  const { t } = useI18n()
  const [exId, setExId] = useState<string>('soma')
  const [src, setSrc] = useState<string>(PYTHON_EXAMPLES[0].f)
  const [dark, setDark] = useState(false)
  const [wrap, setWrap] = useState(true)
  const [fontSize, setFontSize] = useState(13)
  const edRef = useRef<EditorView | null>(null)

  // tema actual do site → editor escuro/claro coerente
  useEffect(() => { setDark(document.documentElement.classList.contains('dark')) }, [])

  const pickExample = (id: string) => {
    const ex = PYTHON_EXAMPLES.find((e) => e.id === id) || PYTHON_EXAMPLES[0]
    setExId(id); setSrc(ex.f)
  }

  const download = () => {
    const blob = new Blob([src], { type: 'text/x-python' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'carsai-lab-script.py'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const editorPane = (
    <EditorPane
      title={
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-48 mb-1" aria-label={t('lab.example')} data-testid="lab-python-example">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PYTHON_EXAMPLES.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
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
        <CodeMirrorEditor value={src} lang="python" dark={dark} wrap={wrap} fontSize={fontSize}
          onChange={setSrc}
          onCreateEditor={(v) => { edRef.current = v }}
          onSave={download}
          className="h-full overflow-auto" />
      </SuspenseEditor>
    </EditorPane>
  )

  return (
    <div className="space-y-3" data-testid="lab-python">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5" data-testid="lab-python-download">
          <Download className="w-3.5 h-3.5" /> {t('lab.py.download')}
        </Button>
        <span className="text-xs text-muted-foreground">.py</span>
      </div>
      <SplitPanes
        a={editorPane}
        b={<PythonRunner src={src} />}
        labelA={t('lab.ed.code')}
        labelB={t('lab.py.output')}
        testA="code"
        testB="output"
      />
      <p className="text-xs text-muted-foreground">{t('lab.py.hint')}</p>
    </div>
  )
}
