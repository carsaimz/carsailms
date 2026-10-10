#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.111.0 — patch 3/3: charts (switcher ×3) + tools ×3 + shared (SectionTitle
em cima / BackToTop / CourseCard) + onda do rodapé. Âncoras com contagem exacta."""
import pathlib

R = pathlib.Path('/home/z/my-project')
OK, SKIP = [], []

def load(rel): return (R / rel).read_text(encoding='utf-8')
def save(rel, src): (R / rel).write_text(src, encoding='utf-8')

def rep(src, old, new, tag, expect=1):
    n = src.count(old)
    if n == 0:
        if new in src: SKIP.append(tag); return src
        raise SystemExit(f'ANCHOR MISSING [{tag}]: {old[:100]!r}')
    if n != expect: raise SystemExit(f'ANCHOR AMBIGUOUS [{tag}]: {n} != {expect}')
    OK.append(tag)
    return src.replace(old, new)

# ═══ 1. control.tsx — selector de tipo de gráfico ═══════════════
rel = 'src/components/views/control.tsx'
src = load(rel)

src = rep(src, '  BarChart, Bar, PieChart, Pie, Cell,',
          '  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,', 'control recharts +Line')

# ícones SVG do selector + componente (antes de AnalyticsPage)
PICKER = '''// ─── v2.111: SELECTOR DE TIPO DE GRÁFICO (dono: «mudar entre tipos: linha,
// pizza, barras») — SVG inline (os nomes LineChart/AreaChart/PieChart já
// pertencem ao recharts neste ficheiro) + persistência por gráfico.
type ChartKind = 'area' | 'line' | 'bar' | 'pie'

const KindAreaIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M4 16l4-6 4 3 5-8v11z" fill="currentColor" fillOpacity="0.15" /><path d="M4 16l4-6 4 3 5-8" />
  </svg>
)
const KindLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M4 16l4-6 4 3 5-8" />
  </svg>
)
const KindBarIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M7 20v-8M12 20V6M17 20v-5" />
  </svg>
)
const KindPieIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="9" /><path d="M12 3v9l6.5 6.2" />
  </svg>
)

const KIND_ICONS: Record<ChartKind, React.ComponentType<{ className?: string }>> = {
  area: KindAreaIcon, line: KindLineIcon, bar: KindBarIcon, pie: KindPieIcon,
}

function ChartKindPicker({ value, onChange, kinds, testid }: {
  value: ChartKind; onChange: (k: ChartKind) => void; kinds: ChartKind[]; testid?: string
}) {
  const { t } = useI18n()
  return (
    <div className="inline-flex rounded-xl border bg-secondary/40 p-1 gap-0.5" data-testid={testid}>
      {kinds.map((k) => {
        const Icon = KIND_ICONS[k]
        return (
          <button key={k} type="button" onClick={() => onChange(k)}
            aria-label={t(`an.chart_${k}`)} title={t(`an.chart_${k}`)}
            className={'w-8 h-8 rounded-lg flex items-center justify-center transition-colors ' + (value === k ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground')}
            data-testid={`chart-kind-${k}`}>
            <Icon className="w-4 h-4" />
          </button>
        )
      })}
    </div>
  )
}

export function AnalyticsPage() {'''
src = rep(src, 'export function AnalyticsPage() {', PICKER, 'control picker + icons')

# estados ×3 (junto ao err — antes dos returns condicionais)
src = rep(src, "  const [err, setErr] = useState('')",
          "  const [err, setErr] = useState('')\n"
          "  // v2.111: tipo de gráfico escolhível (área/linha/barras/pizza)\n"
          "  const [actKind, setActKind] = useState<ChartKind>('area')\n"
          "  const [revKind, setRevKind] = useState<ChartKind>('bar')\n"
          "  const [roleKind, setRoleKind] = useState<ChartKind>('pie')", 'control states ×3')

# cabeçalhos: h3 → flex com picker
src = rep(src, "          <h3 className=\"font-semibold mb-4\">{t(actAll ? 'an.activityAll' : 'an.activity')}</h3>",
          "          <div className=\"flex items-center justify-between gap-3 flex-wrap mb-4\">\n"
          "            <h3 className=\"font-semibold\">{t(actAll ? 'an.activityAll' : 'an.activity')}</h3>\n"
          "            <ChartKindPicker value={actKind} onChange={setActKind} kinds={['area', 'line', 'bar']} testid=\"chart-kind-activity\" />\n"
          "          </div>", 'control header actividade')
src = rep(src, "            <h3 className=\"font-semibold mb-4\">{t(data.revenue_window === '12m' && !revEmpty ? 'an.revenue12' : 'an.revenueByMonth')}</h3>",
          "            <div className=\"flex items-center justify-between gap-3 flex-wrap mb-4\">\n"
          "              <h3 className=\"font-semibold\">{t(data.revenue_window === '12m' && !revEmpty ? 'an.revenue12' : 'an.revenueByMonth')}</h3>\n"
          "              <ChartKindPicker value={revKind} onChange={setRevKind} kinds={['bar', 'line', 'area', 'pie']} testid=\"chart-kind-revenue\" />\n"
          "            </div>", 'control header receita')
src = rep(src, "            <h3 className=\"font-semibold mb-4\">{t('an.usersByRole')}</h3>",
          "            <div className=\"flex items-center justify-between gap-3 flex-wrap mb-4\">\n"
          "              <h3 className=\"font-semibold\">{t('an.usersByRole')}</h3>\n"
          "              <ChartKindPicker value={roleKind} onChange={setRoleKind} kinds={['pie', 'bar']} testid=\"chart-kind-roles\" />\n"
          "            </div>", 'control header perfis')

# corpo ACTIVIDADE — troca só o elemento interno (AreaChart ↔ Line/Bar)
i = src.find('<AreaChart data={data.series}')
if i < 0 and "<LineChart data={data.series}" in src: SKIP.append('control corpo actividade')
elif i < 0: raise SystemExit('control: AreaChart series ausente')
else:
    j = src.find('</AreaChart>', i)
    if j < 0: raise SystemExit('control: fecho AreaChart ausente')
    j += len('</AreaChart>')
    inner = src[i:j]
    AXES = """<CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={seriesLen > 15 ? 4 : 0} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />"""
    AXES_S = AXES.replace('\\n                ', '\\n                  ')
    NEW = ("{actKind === 'area' ? (\n"
           "                <AreaChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>\n"
           "                  <defs>\n"
           "                    <linearGradient id=\"gUsers\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n"
           "                      <stop offset=\"0%\" stopColor=\"#f97316\" stopOpacity={0.35} />\n"
           "                      <stop offset=\"100%\" stopColor=\"#f97316\" stopOpacity={0.02} />\n"
           "                    </linearGradient>\n"
           "                    <linearGradient id=\"gEnr\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n"
           "                      <stop offset=\"0%\" stopColor=\"#8b5cf6\" stopOpacity={0.35} />\n"
           "                      <stop offset=\"100%\" stopColor=\"#8b5cf6\" stopOpacity={0.02} />\n"
           "                    </linearGradient>\n"
           "                    <linearGradient id=\"gLess\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n"
           "                      <stop offset=\"0%\" stopColor=\"#10b981\" stopOpacity={0.35} />\n"
           "                      <stop offset=\"100%\" stopColor=\"#10b981\" stopOpacity={0.02} />\n"
           "                    </linearGradient>\n"
           "                  </defs>\n"
           "                  " + AXES + "\n"
           "                  <Area type=\"monotone\" dataKey=\"users\" name={t('an.usersSeries')} stroke=\"#f97316\" fill=\"url(#gUsers)\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                  <Area type=\"monotone\" dataKey=\"enrollments\" name={t('an.enrollSeries')} stroke=\"#8b5cf6\" fill=\"url(#gEnr)\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                  <Area type=\"monotone\" dataKey=\"lessons\" name={t('an.lessonsSeries')} stroke=\"#10b981\" fill=\"url(#gLess)\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                </AreaChart>\n"
           "              ) : actKind === 'line' ? (\n"
           "                <LineChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>\n"
           "                  " + AXES + "\n"
           "                  <Line type=\"monotone\" dataKey=\"users\" name={t('an.usersSeries')} stroke=\"#f97316\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                  <Line type=\"monotone\" dataKey=\"enrollments\" name={t('an.enrollSeries')} stroke=\"#8b5cf6\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                  <Line type=\"monotone\" dataKey=\"lessons\" name={t('an.lessonsSeries')} stroke=\"#10b981\" strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />\n"
           "                </LineChart>\n"
           "              ) : (\n"
           "                <BarChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>\n"
           "                  " + AXES + "\n"
           "                  <Bar dataKey=\"users\" name={t('an.usersSeries')} fill=\"#f97316\" radius={[3, 3, 0, 0]} isAnimationActive={false} />\n"
           "                  <Bar dataKey=\"enrollments\" name={t('an.enrollSeries')} fill=\"#8b5cf6\" radius={[3, 3, 0, 0]} isAnimationActive={false} />\n"
           "                  <Bar dataKey=\"lessons\" name={t('an.lessonsSeries')} fill=\"#10b981\" radius={[3, 3, 0, 0]} isAnimationActive={false} />\n"
           "                </BarChart>\n"
           "              )}")
    src = src[:i] + NEW + src[j:]
    OK.append('control corpo actividade ×3')

# corpo RECEITA — inner BarChart ↔ Line/Area/Pie
i = src.find('<BarChart data={data.revenue_by_month}')
if i < 0 and '<LineChart data={data.revenue_by_month}' in src: SKIP.append('control corpo receita')
elif i < 0: raise SystemExit('control: BarChart receita ausente')
else:
    j = src.find('</BarChart>', i)
    if j < 0: raise SystemExit('control: fecho BarChart ausente')
    j += len('</BarChart>')
    REV_AXES = """<CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />"""
    NEW = ("{revKind === 'bar' ? (\n"
           "                  <BarChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>\n"
           "                  " + REV_AXES + "\n"
           "                    <Bar dataKey=\"amount\" name={t('an.totalRevenue')} fill=\"#e11d48\" radius={[6, 6, 0, 0]} isAnimationActive={false} minPointSize={3} />\n"
           "                  </BarChart>\n"
           "                ) : revKind === 'line' ? (\n"
           "                  <LineChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>\n"
           "                  " + REV_AXES + "\n"
           "                    <Line type=\"monotone\" dataKey=\"amount\" name={t('an.totalRevenue')} stroke=\"#e11d48\" strokeWidth={2} isAnimationActive={false} dot={{ r: 3 }} />\n"
           "                  </LineChart>\n"
           "                ) : revKind === 'area' ? (\n"
           "                  <AreaChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>\n"
           "                    <defs>\n"
           "                      <linearGradient id=\"gRev\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n"
           "                        <stop offset=\"0%\" stopColor=\"#e11d48\" stopOpacity={0.35} />\n"
           "                        <stop offset=\"100%\" stopColor=\"#e11d48\" stopOpacity={0.02} />\n"
           "                      </linearGradient>\n"
           "                    </defs>\n"
           "                  " + REV_AXES + "\n"
           "                    <Area type=\"monotone\" dataKey=\"amount\" name={t('an.totalRevenue')} stroke=\"#e11d48\" fill=\"url(#gRev)\" strokeWidth={2} isAnimationActive={false} />\n"
           "                  </AreaChart>\n"
           "                ) : (\n"
           "                  <PieChart>\n"
           "                    <Pie data={data.revenue_by_month.map((m) => ({ name: m.month, value: m.amount }))} dataKey=\"value\" nameKey=\"name\" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0} isAnimationActive={false}>\n"
           "                      {(data.revenue_by_month || []).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}\n"
           "                    </Pie>\n"
           "                    <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />\n"
           "                    <Legend />\n"
           "                  </PieChart>\n"
           "                )}")
    src = src[:i] + NEW + src[j:]
    OK.append('control corpo receita ×4')

# corpo PERFIS — inner PieChart ↔ Bar
i = src.find('<PieChart>\n                  <Pie data={roles}')
if i < 0 and '<BarChart data={roles}' in src: SKIP.append('control corpo perfis')
elif i < 0: raise SystemExit('control: PieChart roles ausente')
else:
    j = src.find('</PieChart>', i)
    if j < 0: raise SystemExit('control: fecho PieChart ausente')
    j += len('</PieChart>')
    NEW = ("{roleKind === 'pie' ? (\n"
           "                  <PieChart>\n"
           "                    <Pie data={roles} dataKey=\"value\" nameKey=\"name\" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0} isAnimationActive={false}>\n"
           "                      {roles.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}\n"
           "                    </Pie>\n"
           "                    <Tooltip />\n"
           "                    <Legend />\n"
           "                  </PieChart>\n"
           "                ) : (\n"
           "                  <BarChart data={roles} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>\n"
           "                    <CartesianGrid strokeDasharray=\"3 3\" stroke=\"currentColor\" className=\"text-border\" />\n"
           "                    <XAxis dataKey=\"name\" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={0} />\n"
           "                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />\n"
           "                    <Tooltip />\n"
           "                    <Bar dataKey=\"value\" name={t('an.usersByRole')} fill=\"#f97316\" radius={[6, 6, 0, 0]} isAnimationActive={false} minPointSize={3} />\n"
           "                  </BarChart>\n"
           "                )}")
    src = src[:i] + NEW + src[j:]
    OK.append('control corpo perfis ×2')
save(rel, src)
print('control.tsx OK —', len(OK), 'patches')

# ═══ 2. tools.tsx — 3 ferramentas novas + ícone em cima ═════════
rel = 'src/components/views/tools.tsx'
src = load(rel)

src = rep(src, "  ArrowLeftRight, GraduationCap, ListChecks, Wrench, Check,\n} from 'lucide-react'",
          "  ArrowLeftRight, GraduationCap, ListChecks, Wrench, Check,\n"
          "  KeyRound, Type, Ruler, Copy, RefreshCw,\n} from 'lucide-react'", 'tools lucide +5')
src = rep(src, "import { Progress } from '@/components/ui/progress'",
          "import { Progress } from '@/components/ui/progress'\n"
          "import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'\n"
          "import { Slider } from '@/components/ui/slider'", 'tools ui imports')
src = rep(src, "import { SectionTitle, Empty } from '@/components/lms/shared'",
          "import { SectionTitle, Empty } from '@/components/lms/shared'", 'tools shared (sanidade)')
src = rep(src, "type ToolId = 'pomodoro' | 'flashcards' | 'notes' | 'verify' | 'currency' | 'grades' | 'checklist'",
          "type ToolId = 'pomodoro' | 'flashcards' | 'notes' | 'verify' | 'currency' | 'grades' | 'checklist'\n"
          "  | 'password' | 'wordcount' | 'units'", 'tools union +3')
src = rep(src, "  { id: 'checklist', icon: ListChecks, nameKey: 'tl.checklist', descKey: 'tl.checklistDesc', accent: 'text-teal-600 bg-teal-500/10' },\n]",
          "  { id: 'checklist', icon: ListChecks, nameKey: 'tl.checklist', descKey: 'tl.checklistDesc', accent: 'text-teal-600 bg-teal-500/10' },\n"
          "  // v2.111: +3 ferramentas (dono: «adicione mais ferramentas»)\n"
          "  { id: 'password', icon: KeyRound, nameKey: 'tl.pw', descKey: 'tl.pwDesc', accent: 'text-cyan-600 bg-cyan-500/10' },\n"
          "  { id: 'wordcount', icon: Type, nameKey: 'tl.word', descKey: 'tl.wordDesc', accent: 'text-fuchsia-600 bg-fuchsia-500/10' },\n"
          "  { id: 'units', icon: Ruler, nameKey: 'tl.units', descKey: 'tl.unitsDesc', accent: 'text-blue-600 bg-blue-500/10' },\n]", 'tools catálogo +3')
src = rep(src, "  checklist: ChecklistTool,\n}",
          "  checklist: ChecklistTool,\n"
          "  password: PasswordTool,\n"
          "  wordcount: WordCountTool,\n"
          "  units: UnitsTool,\n}", 'tools views +3')

NEW_TOOLS = '''// ─── v2.111: Gerador de palavras-passe ──────────────────────────
function PasswordTool() {
  const { t } = useI18n()
  const [len, setLen] = useState(16)
  const [upper, setUpper] = useState(true)
  const [digits, setDigits] = useState(true)
  const [symbols, setSymbols] = useState(true)
  const [pw, setPw] = useState('')
  const [copied, setCopied] = useState(false)
  const gen = useCallback(() => {
    let pool = 'abcdefghijkmnopqrstuvwxyz'
    if (upper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    if (digits) pool += '23456789'
    if (symbols) pool += '!@#$%&*?-_=+'
    const arr = new Uint32Array(Math.max(6, len))
    crypto.getRandomValues(arr)
    setPw(Array.from(arr, (n) => pool[n % pool.length]).join(''))
  }, [len, upper, digits, symbols])
  useEffect(() => { gen() }, [gen])
  const sets = 1 + (upper ? 1 : 0) + (digits ? 1 : 0) + (symbols ? 1 : 0)
  const strength = len >= 16 && sets >= 3 ? 'strong' : len >= 10 && sets >= 2 ? 'medium' : 'weak'
  const copy = async () => {
    try { await navigator.clipboard.writeText(pw); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* ignore */ }
  }
  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-secondary/30 p-4 flex items-center gap-3 flex-wrap">
        <p className="font-mono text-sm sm:text-base break-all flex-1 min-w-0" data-testid="pw-output">{pw}</p>
        <div className="flex gap-1.5 shrink-0">
          <Button size="icon" variant="outline" onClick={copy} aria-label={t('tl.pwCopy')} data-testid="pw-copy">
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </Button>
          <Button size="icon" variant="outline" onClick={gen} aria-label={t('tl.pwRegen')} data-testid="pw-regen">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between text-sm">
          <Label>{t('tl.pwLength')}</Label>
          <span className="font-semibold tabular-nums" data-testid="pw-length">{len}</span>
        </div>
        <Slider className="mt-2" min={6} max={40} step={1} value={[len]} onValueChange={(v) => setLen(v[0] ?? len)} data-testid="pw-slider" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {([['tl.pwUpper', upper, setUpper], ['tl.pwDigits', digits, setDigits], ['tl.pwSymbols', symbols, setSymbols]] as const).map(([key, val, set]) => (
          <label key={key} className="flex items-center gap-2 text-sm rounded-xl border p-3 cursor-pointer hover:bg-secondary/40 transition-colors">
            <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} className="accent-orange-600" />
            {t(key)}
          </label>
        ))}
      </div>
      <p className="text-sm text-center">
        <span className="text-muted-foreground">{t('tl.pwStrength')}: </span>
        <span className={'font-semibold ' + (strength === 'strong' ? 'text-emerald-600' : strength === 'medium' ? 'text-amber-600' : 'text-rose-600')} data-testid="pw-strength">
          {t(strength === 'strong' ? 'tl.pwStrong' : strength === 'medium' ? 'tl.pwMedium' : 'tl.pwWeak')}
        </span>
      </p>
    </div>
  )
}

// ─── v2.111: Contador de texto ──────────────────────────────────
function WordCountTool() {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\\s+/).length : 0
  const chars = text.length
  const sentences = (text.match(/[.!?…]+(\\s|$)/g) || []).length
  const paras = text.split(/\\n{2,}/).filter((s) => s.trim()).length
  const mins = words > 0 ? Math.max(1, Math.round(words / 200)) : 0
  const stats = [
    { label: t('tl.wordWords'), v: words, id: 'wc-words' },
    { label: t('tl.wordChars'), v: chars, id: 'wc-chars' },
    { label: t('tl.wordSentences'), v: sentences, id: 'wc-sentences' },
    { label: t('tl.wordParas'), v: paras, id: 'wc-paras' },
  ]
  return (
    <div className="space-y-4">
      <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('tl.wordPh')} data-testid="wc-input" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.id} className="rounded-xl border p-3 text-center">
            <p className="text-2xl font-bold tabular-nums" data-testid={s.id}>{s.v}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      {words > 0 && <p className="text-sm text-muted-foreground text-center">{t('tl.wordRead').replace('{min}', String(mins))}</p>}
    </div>
  )
}

// ─── v2.111: Conversor de unidades ──────────────────────────────
const UNIT_CATS: Record<string, { labelKey: string; units: Record<string, number> }> = {
  len: { labelKey: 'tl.unitsLen', units: { km: 1000, m: 1, cm: 0.01, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 } },
  weight: { labelKey: 'tl.unitsWeight', units: { t: 1000, kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495231 } },
  vol: { labelKey: 'tl.unitsVol', units: { l: 1, ml: 0.001, m3: 1000, gal: 3.785411784, cup: 0.24 } },
}
function convertTemp(v: number, from: string, to: string): number {
  const c = from === 'C' ? v : from === 'F' ? (v - 32) / 1.8 : v - 273.15
  return to === 'C' ? c : to === 'F' ? c * 1.8 + 32 : c + 273.15
}
function UnitsTool() {
  const { t } = useI18n()
  const [cat, setCat] = useState('len')
  const [val, setVal] = useState('1')
  const [from, setFrom] = useState('km')
  const [to, setTo] = useState('mi')
  const isTemp = cat === 'temp'
  const units = isTemp ? { C: 1, F: 1, K: 1 } : UNIT_CATS[cat].units
  const keys = Object.keys(units)
  const num = Number(val.replace(',', '.')) || 0
  const out = isTemp ? convertTemp(num, from, to) : (num * (units[from] ?? 1)) / (units[to] ?? 1)
  const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 4 })
  const pickCat = (c: string) => {
    setCat(c)
    const k = Object.keys(c === 'temp' ? { C: 1, F: 1, K: 1 } : UNIT_CATS[c].units)
    setFrom(k[0]); setTo(k[1] || k[0])
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {[...Object.keys(UNIT_CATS), 'temp'].map((c) => (
          <button key={c} onClick={() => pickCat(c)}
            className={'px-3 py-1.5 rounded-full text-sm border transition-colors ' + (cat === c ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary')}
            data-testid={`units-cat-${c}`}>
            {t(UNIT_CATS[c]?.labelKey || 'tl.unitsTemp')}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <Label>{t('tl.unitsValue')}</Label>
          <Input type="number" className="mt-1.5" value={val} onChange={(e) => setVal(e.target.value)} data-testid="units-value" />
        </div>
        <div>
          <Label>{t('tl.unitsFrom')}</Label>
          <Select value={from} onValueChange={setFrom}>
            <SelectTrigger className="mt-1.5 w-full" data-testid="units-from"><SelectValue /></SelectTrigger>
            <SelectContent>{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t('tl.unitsTo')}</Label>
          <Select value={to} onValueChange={setTo}>
            <SelectTrigger className="mt-1.5 w-full" data-testid="units-to"><SelectValue /></SelectTrigger>
            <SelectContent>{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-center text-xl sm:text-2xl font-bold text-primary tabular-nums break-words" data-testid="units-result">
        {fmt(num)} {from} = {fmt(out)} {to}
      </p>
    </div>
  )
}

// ─── Catálogo de ferramentas ─────────────────────────────────────'''
src = rep(src, '// ─── Catálogo de ferramentas ─────────────────────────────────────', NEW_TOOLS, 'tools componentes ×3')

# ícone EM CIMA do título (abrir ferramenta) + catalogo com wiggle
src = rep(src, """        {tool && (
          <div className="flex items-center gap-3 mb-5">
            <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{t(tool.nameKey)}</h1>
              <p className="text-sm text-muted-foreground">{t(tool.descKey)}</p>
            </div>
          </div>
        )}""",
"""        {tool && (
          /* v2.111: ÍCONE EM CIMA do título (dono: «ícone deve ficar em cima do título») */
          <div className="flex flex-col items-center text-center gap-2.5 mb-6">
            <div className={cn('carsai-breathe w-12 h-12 rounded-2xl flex items-center justify-center', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{t(tool.nameKey)}</h1>
              <p className="text-sm text-muted-foreground max-w-md">{t(tool.descKey)}</p>
            </div>
          </div>
        )}""", 'tools header em cima')
src = rep(src, "<p className=\"text-sm text-muted-foreground -mt-4 mb-6\">{t('tl.sub')}</p>",
          "<p className=\"text-sm text-muted-foreground mt-1 mb-6\">{t('tl.sub')}</p>", 'tools sub margem')
src = rep(src, """            <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center mb-3', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </div>
            <p className="font-semibold group-hover:text-primary transition-colors">{t(tool.nameKey)}</p>""",
"""            <div className={cn('carsai-wiggle-hover w-11 h-11 rounded-2xl flex items-center justify-center mb-3', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </div>
            <p className="font-semibold group-hover:text-primary transition-colors min-w-0 break-words">{t(tool.nameKey)}</p>""", 'tools cartão wiggle')
save(rel, src)
print('tools.tsx OK —', len(OK), 'acumulado')

# ═══ 3. shared.tsx — SectionTitle em cima + BackToTop + CourseCard ═══
rel = 'src/components/lms/shared.tsx'
src = load(rel)
src = rep(src, "import React from 'react'", "import React, { useEffect, useState } from 'react'", 'shared react hooks')
src = rep(src, ", Lightbulb } from 'lucide-react'", ", Lightbulb, ArrowUp } from 'lucide-react'", 'shared +ArrowUp')
src = rep(src, """/** Título de secção com ícone (páginas públicas) */
export function SectionTitle({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <h2 className="text-xl font-semibold flex items-center gap-2.5">
      <span className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
      {title}
    </h2>
  )
}""",
"""/** Título de secção com ícone (páginas públicas)
 *  v2.111: ÍCONE EM CIMA do título (dono: «onde tem ícone e título, o ícone deve
 *  ficar em cima do título e não ao lado») — centrado, com respiração suave. */
export function SectionTitle({ icon: Icon, title }: { icon: React.ComponentType<{ className?: string }>; title: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-2.5 mb-2">
      <span className="carsai-breathe w-11 h-11 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center"><Icon className="w-5 h-5" /></span>
      <h2 className="text-xl font-semibold">{title}</h2>
    </div>
  )
}

/** v2.111: botão flutuante «voltar ao topo» (páginas públicas) */
export function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setShow(window.scrollY > 600))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll) }
  }, [])
  if (!show) return null
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Topo" data-testid="back-to-top"
      className="carsai-pop fixed bottom-5 left-5 z-40 w-11 h-11 rounded-2xl border bg-background/90 shadow-lg backdrop-blur flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  )
}""", 'shared SectionTitle + BackToTop')
src = rep(src, '        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">',
          '        <div className="flex items-center flex-wrap gap-2 text-xs text-muted-foreground mb-2 min-w-0">', 'coursecard categoria wrap')
src = rep(src, '<span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">{course.category_name}</span>',
          '<span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium max-w-full truncate">{course.category_name}</span>', 'coursecard badge truncate')
src = rep(src, '        <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground">',
          '        <div className="flex items-center flex-wrap gap-3 mt-3 text-xs text-muted-foreground min-w-0">', 'coursecard meta wrap')
save(rel, src)
print('shared.tsx OK —', len(OK), 'acumulado')

# ═══ 4. header-footer.tsx — ONDA no topo do rodapé ══════════════
rel = 'src/components/layout/header-footer.tsx'
src = load(rel)
wave_t = 't120,0 ' * 23
src = rep(src, """    <footer className="mt-auto border-t bg-stone-950 text-stone-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">""",
f"""    <footer className="relative mt-auto bg-stone-950 text-stone-300">
      {{/* v2.111: ONDA no topo do rodapé (dono: «wave no footer») — recorte do fundo
          da página + camada laranja a ondular devagar (só transform, GPU) */}}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 md:h-14 overflow-hidden" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 56" preserveAspectRatio="none">
          <path fill="var(--background)" d="M0,0h1440v14c-180,26-360,34-540,24S540,10,360,20,90,44,0,28Z" />
        </svg>
        <svg className="carsai-wave-x absolute -bottom-1 left-0 h-8 md:h-10 w-[200%] text-orange-500/10" viewBox="0 0 2880 40" preserveAspectRatio="none" fill="currentColor">
          <path d="M0,24 q60,-16 120,0 {wave_t}V40 H0 Z" />
        </svg>
      </div>
      <div className="relative max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">""", 'footer onda')
save(rel, src)

print()
print('TOTAL OK:', len(OK))
for t in OK: print('  +', t)
print('SKIP:', len(SKIP))
for t in SKIP: print('  =', t)
