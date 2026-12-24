// Carsai Academy — v2.176 (ET): ÁREA BASE DE DADOS do Laboratório.
// · No NAVEGADOR: miniSQL (src/lib/mini-sql.ts) — motor SQL LEVE escrito para
//   o laboratório, 0 download: CREATE/INSERT/SELECT/WHERE/ORDER BY/LIMIT/
//   UPDATE/DELETE/DROP sobre tabelas de demonstração (Moçambique).
// · Na APP: o SQLite REAL chega pelo terminal Alpine (`apk add sqlite`) —
//   descarregado dentro da app e guardado no dispositivo (regra do produto:
//   runtimes pesados nunca se descarregam no navegador).
'use client'
import React, { useRef, useState } from 'react'
import { Download, Database, Play, RotateCcw, HardDriveDownload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useI18n } from '@/lib/i18n'
import type { EditorView } from '@codemirror/view'
import { CodeMirrorEditor, EditorPane, SuspenseEditor, SplitPanes } from '@/components/lab/editor'
import { MiniSql, SQL_SEED, SQL_EX_BASICS, SQL_EX_WHERE, SQL_EX_CRUD, type SqlResult, type SqlValue } from '@/lib/mini-sql'
import { cn } from '@/lib/utils'

const SQL_EXAMPLES = [
  { id: 'basics', t: 'ex.sql.basics', f: SQL_EX_BASICS },
  { id: 'where', t: 'ex.sql.where', f: SQL_EX_WHERE },
  { id: 'crud', t: 'ex.sql.crud', f: SQL_EX_CRUD },
] as const

function SqlTable({ columns, rows }: { columns: string[]; rows: SqlValue[][] }) {
  return (
    <div className="max-h-52 overflow-auto rounded-lg border" tabIndex={0}>
      <table className="w-full text-xs font-mono border-collapse" data-testid="lab-db-table">
        <thead className="sticky top-0 bg-muted/80 backdrop-blur">
          <tr>
            {columns.map((c) => <th key={c} className="text-left px-2.5 py-1.5 border-b font-semibold whitespace-nowrap">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="px-2.5 py-2 text-muted-foreground">(0 linhas)</td></tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className="even:bg-muted/20">
              {r.map((v, j) => <td key={j} className="px-2.5 py-1 border-b border-border/40 break-all">{v === null ? <span className="text-muted-foreground italic">NULL</span> : String(v)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ResultsPanel({ results, hint }: { results: SqlResult[]; hint: string }) {
  const { t } = useI18n()
  return (
    <div className="carsai-panel overflow-hidden flex flex-col h-full" data-testid="lab-db-results">
      <div className="px-4 py-2 border-b bg-muted/30 text-xs font-medium text-muted-foreground flex items-center gap-2">
        <Database className="w-3.5 h-3.5" /> {t('lab.db.output')}
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3" aria-live="polite">
        {results.map((r, i) => (
          r.ok && r.kind === 'select'
            ? <SqlTable key={i} columns={r.columns} rows={r.rows} />
            : r.ok
              ? <p key={i} className="text-xs font-mono text-emerald-700 dark:text-emerald-300">✓ {r.message}</p>
              : <p key={i} className="text-xs font-mono text-rose-600" role="alert">⚠ {r.error}</p>
        ))}
      </div>
      <p className="px-4 py-2 text-[11px] text-muted-foreground border-t bg-muted/30">{hint}</p>
    </div>
  )
}

export function DbBench() {
  const { t } = useI18n()
  const engineRef = useRef<MiniSql | null>(null)
  if (!engineRef.current) {
    engineRef.current = new MiniSql()
    engineRef.current.run(SQL_SEED)
  }
  const [exId, setExId] = useState<string>('basics')
  const [sql, setSql] = useState<string>(SQL_EX_BASICS)
  const [results, setResults] = useState<SqlResult[]>(() => engineRef.current!.run(SQL_EX_BASICS))
  const [wrap, setWrap] = useState(true)
  const [fontSize, setFontSize] = useState(13)
  const edRef = useRef<EditorView | null>(null)

  const runSql = () => setResults(engineRef.current!.run(sql))
  const reset = () => {
    engineRef.current = new MiniSql()
    engineRef.current.run(SQL_SEED)
    setResults(engineRef.current.run(sql))
  }
  const pickExample = (id: string) => {
    const ex = SQL_EXAMPLES.find((e) => e.id === id) || SQL_EXAMPLES[0]
    setExId(id); setSql(ex.f)
    setResults(engineRef.current!.run(ex.f))
  }
  const download = () => {
    const blob = new Blob([sql], { type: 'text/plain' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'carsai-lab-consulta.sql'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const editorPane = (
    <EditorPane
      title={
        <Select value={exId} onValueChange={pickExample}>
          <SelectTrigger className="w-48 mb-1" aria-label={t('lab.example')} data-testid="lab-db-example">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SQL_EXAMPLES.map((e) => <SelectItem key={e.id} value={e.id}>{t(e.t)}</SelectItem>)}
          </SelectContent>
        </Select>
      }
      head={
        <span className="inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-muted-foreground">
          <Database className="w-3.5 h-3.5" /> SQL
        </span>
      }
      view={edRef} label={t('lab.pg.quick')} wrap={wrap} setWrap={setWrap} fontSize={fontSize} setFontSize={setFontSize}
      heightClass="h-[24rem] lg:h-[30rem]"
    >
      <SuspenseEditor>
        <CodeMirrorEditor value={sql} lang="sql" dark={false} wrap={wrap} fontSize={fontSize}
          onChange={setSql}
          onCreateEditor={(v) => { edRef.current = v }}
          onRun={runSql}
          onSave={download}
          className="h-full overflow-auto" />
      </SuspenseEditor>
    </EditorPane>
  )

  return (
    <div className="space-y-3" data-testid="lab-db">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={runSql} className="gap-1.5" data-testid="lab-db-run"><Play className="w-3.5 h-3.5" /> {t('lab.run')}</Button>
        <Button size="sm" variant="outline" onClick={reset} className="gap-1.5" data-testid="lab-db-reset"><RotateCcw className="w-3.5 h-3.5" /> {t('lab.db.reset')}</Button>
        <Button size="sm" variant="outline" onClick={download} className="gap-1.5"><Download className="w-3.5 h-3.5" /> {t('lab.db.download')}</Button>
      </div>
      <SplitPanes
        a={editorPane}
        b={<ResultsPanel results={results} hint={t('lab.db.hint')} />}
        labelA={t('lab.ed.code')}
        labelB={t('lab.db.output')}
        testA="code"
        testB="output"
      />
      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
        <HardDriveDownload className={cn('w-3 h-3 shrink-0')} aria-hidden /> {t('lab.db.appNote')}
      </p>
    </div>
  )
}
