// Carsai Academy — v2.176 (ET): LABORATÓRIO — 6 ÁREAS, nas áreas de estudante E de
// formador (rotas student/lab + instructor/lab dentro das shells; /lab continua
// público e deep-linkable). Organização por áreas (pedido do produto: «mais
// organizado e bem dividido»), agora com PYTHON e BASE DE DADOS:
//   1. DESENVOLVIMENTO WEB — editor CodeMirror (HTML/CSS/JS) com pré-visualização
//      ao vivo num iframe sandbox e 5 exemplos prontos. CodeMirror entra num
//      CHUNK PRÓPRIO via React.lazy: o bundle principal não cresce um byte.
//   2. PROGRAMAÇÃO — JavaScript puro com saída capturada numa consola.
//   3. PYTHON — editor CodeMirror (autocompletar + snippets); a execução real
//      acontece dentro da app: apk add python3 no terminal Alpine real
//      (descarregado no dispositivo, guardado no rootfs privado).
//   4. BASE DE DADOS — miniSQL (motor leve do próprio laboratório, 0 download);
//      na app, SQLite real via `apk add sqlite` no terminal Alpine.
//   5. TERMINAL & LINUX — simulado (busybox 100% JS) + real (proot, plugin nativo).
//   6. FERRAMENTAS — catálogo no padrão da página /tools, 13 utilitários.
// v2.176: o editor passou a ser COMPACTO (uma só barra de ferramentas; no móvel
// editor e saída alternam por separadores em vez de se empilharem).
// Acessibilidade: aria-labels, teclado completo, prefers-reduced-motion.
'use client'
import React, { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { TerminalSquare, FlaskConical, Wrench, Braces, Code, Database, FileCode2, ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { PlaygroundBench, ProgBench } from '@/components/lab/benches'
import { TerminalSection } from '@/components/lab/terminal'
import { PythonBench } from '@/components/lab/python'
import { DbBench } from '@/components/lab/db'
import { ToolsBench } from '@/components/lab/tools'

// ───────
// ÁREAS — grelha inicial + vista por área (pedido do produto: «bem dividido»)
// ───────
type LabArea = 'web' | 'prog' | 'python' | 'db' | 'term' | 'tools'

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
    id: 'python', icon: FileCode2, name: 'lab.area.python.name', desc: 'lab.area.python.desc',
    chip: { borderColor: 'rgba(52,211,153,.4)', background: 'rgba(52,211,153,.12)', color: '#6ee7b7' },
  },
  {
    id: 'db', icon: Database, name: 'lab.area.db.name', desc: 'lab.area.db.desc',
    chip: { borderColor: 'rgba(167,139,250,.4)', background: 'rgba(167,139,250,.12)', color: '#c4b5fd' },
  },
  {
    id: 'term', icon: TerminalSquare, name: 'lab.area.term.name', desc: 'lab.area.term.desc',
    chip: { borderColor: 'rgba(148,163,184,.45)', background: 'rgba(148,163,184,.14)', color: '#cbd5e1' },
  },
  {
    id: 'tools', icon: Wrench, name: 'lab.area.tools.name', desc: 'lab.area.tools.desc',
    chip: { borderColor: 'rgba(251,146,60,.4)', background: 'rgba(251,146,60,.12)', color: '#fdba74' },
  },
]

function AreasGrid({ onOpen }: { onOpen: (a: LabArea) => void }) {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t('lab.areas.sub')}</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-testid="lab-areas">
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
      {area === 'python' && <PythonBench />}
      {area === 'db' && <DbBench />}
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
  // o laboratório abre na GRELHA DE ÁREAS e desce para a área escolhida
  // (Web / Programação / Python / Base de Dados / Terminal / Ferramentas).
  // Dentro das áreas autenticadas (student/lab, instructor/lab) a sidebar
  // permanece visível.
  const [area, setArea] = useState<LabArea | null>(null)
  return (
    <div className="min-h-[70vh]">
      <section className="relative overflow-hidden border-b bg-stone-950 text-white">
        <div className="carsai-blueprint" aria-hidden />
        <div className="carsai-halo" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-12">
          <span className="carsai-eyebrow" style={{ color: 'oklch(0.85 0.13 65)' }}>Carsai Academy</span>
          <h1 className="carsai-h1-hero carsai-display mt-2 font-bold" data-testid="lab-title">
            {t('lab.title')} <FlaskConical className="inline h-8 w-8 text-orange-400" aria-hidden />
          </h1>
          <p className="mt-3 max-w-2xl leading-relaxed text-stone-300">{t('lab.sub')}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <span className="carsai-chip" style={{ borderColor: 'rgba(251,146,60,.4)', background: 'rgba(251,146,60,.12)', color: '#fdba74' }}>CodeMirror 6</span>
            <span className="carsai-chip" style={{ borderColor: 'rgba(74,222,128,.4)', background: 'rgba(74,222,128,.12)', color: '#86efac' }}>Python · SQL</span>
            <span className="carsai-chip" style={{ borderColor: 'rgba(56,189,248,.4)', background: 'rgba(56,189,248,.12)', color: '#7dd3fc' }}>Alpine Linux</span>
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

// exports reutilizados por quem precise dos exemplos corridos
export { WEB_EXAMPLES as LabWebExamples } from '@/components/lab/examples'
