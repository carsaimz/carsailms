// v2.88 — simulação da lógica de extensão de janela das analíticas (mesma matemática do route)
const utcDay = (d) => d.toISOString().slice(0, 10)

function build30(prof, enr, prog) {
  const sameDay = (iso, day) => !!iso && utcDay(new Date(iso)) === day
  const days = []
  for (let i = 29; i >= 0; i--) { const d = new Date(); d.setUTCHours(0,0,0,0); d.setUTCDate(d.getUTCDate() - i); days.push(utcDay(d)) }
  return days.map((day) => ({
    date: day.slice(8,10)+'/'+day.slice(5,7),
    users: prof.filter((u) => sameDay(u.created_at, day)).length,
    enrollments: enr.filter((e) => sameDay(e.created_at, day)).length,
    lessons: prog.filter((l) => l.is_completed && sameDay(l.completed_at || l.created_at, day)).length,
  }))
}

function extend(prof, enr, prog) {
  const series = build30(prof, enr, prog)
  const seriesEmpty = series.every((d) => !d.users && !d.enrollments && !d.lessons)
  let finalSeries = series, seriesWindow = '30d'
  if (seriesEmpty && (prof.length > 0 || enr.length > 0)) {
    const stamps = [...prof, ...enr].map((r) => (r.created_at ? new Date(String(r.created_at)).getTime() : NaN)).filter((n) => !isNaN(n))
    const start = new Date(stamps.length ? Math.min(...stamps) : Date.now())
    start.setUTCDate(1); start.setUTCHours(0,0,0,0)
    const span = Math.min(12, Math.max(1, Math.round((Date.now() - start.getTime()) / (30.5*86400000)) + 1))
    const inMonth = (iso, key) => !!iso && utcDay(new Date(iso)).slice(0,7) === key
    const mKeys = []
    for (let i = span-1; i >= 0; i--) { const d = new Date(); d.setUTCDate(1); d.setUTCHours(0,0,0,0); d.setUTCMonth(d.getUTCMonth() - i); mKeys.push(d.toISOString().slice(0,7)) }
    finalSeries = mKeys.map((k) => ({
      date: k.slice(5,7)+'/'+k.slice(2,4),
      users: prof.filter((u) => inMonth(u.created_at, k)).length,
      enrollments: enr.filter((e) => inMonth(e.created_at, k)).length,
      lessons: prog.filter((l) => l.is_completed && inMonth(l.completed_at || l.created_at, k)).length,
    }))
    seriesWindow = 'all'
  }
  return { finalSeries, seriesWindow }
}

const monthsAgo = (n, day = 10) => { const d = new Date(); d.setUTCDate(day); d.setUTCMonth(d.getUTCMonth() - n); return d.toISOString() }
const daysAgo = (n) => new Date(Date.now() - n*86400000).toISOString()

// CENÁRIO A — produção real simulada: 3 inscrições há 2-4 meses, nada nos últimos 30 dias
const A = extend(
  [{created_at: monthsAgo(4)}, {created_at: monthsAgo(3)}, {created_at: monthsAgo(2, 25)}],
  [{created_at: monthsAgo(3, 5)}, {created_at: monthsAgo(2, 25)}, {created_at: monthsAgo(2)}],
  []
)
console.log('A (histórico antigo):', A.seriesWindow, JSON.stringify(A.finalSeries))
if (A.seriesWindow !== 'all' || A.finalSeries.length < 2 || A.finalSeries.reduce((s,d)=>s+d.enrollments,0) !== 3) throw new Error('FALHOU A')

// CENÁRIO B — inscrições recentes (últimos 30 dias): mantém 30d, sem extensão
const B = extend([{created_at: daysAgo(3)}], [{created_at: daysAgo(2)}, {created_at: daysAgo(1)}], [])
console.log('B (recente):', B.seriesWindow, 'pontos=', B.finalSeries.length, 'enr30=', B.finalSeries.reduce((s,d)=>s+d.enrollments,0))
if (B.seriesWindow !== '30d' || B.finalSeries.length !== 30) throw new Error('FALHOU B')

// CENÁRIO C — plataforma vazia a 100% (0 users, 0 enr): mantém 30d (UI mostra nota)
const C = extend([], [], [])
console.log('C (vazio):', C.seriesWindow, 'pontos=', C.finalSeries.length)
if (C.seriesWindow !== '30d' || C.finalSeries.length !== 30) throw new Error('FALHOU C')

// CENÁRIO D — plataforma com >12 meses: span capped a 12 buckets
const D = extend([{created_at: monthsAgo(30)}], [{created_at: monthsAgo(20)}], [])
console.log('D (>12m):', D.seriesWindow, 'buckets=', D.finalSeries.length)
if (D.finalSeries.length !== 12) throw new Error('FALHOU D')

// CENÁRIO E — receita: 6m a zero + pagamento aprovado há 8 meses → estende 12m
const monthList = (span) => { const a=[]; for (let i=span-1;i>=0;i--){const d=new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()-i); a.push({key:d.toISOString().slice(0,7), label:d.toISOString().slice(5,7)+'/'+d.toISOString().slice(2,4)})} return a }
const buildRevenue = (span, approved) => monthList(span).map((m) => ({ month: m.label, amount: approved.filter((p) => p.created_at && utcDay(new Date(p.created_at)).slice(0,7) === m.key).reduce((s,p)=>s+Number(p.amount||0),0) }))
const approvedE = [{created_at: monthsAgo(8), amount: 1500}, {created_at: monthsAgo(7), amount: 250}]
let rev = buildRevenue(6, approvedE), revWindow = '6m'
if (approvedE.length && rev.every((m)=>!m.amount)) { rev = buildRevenue(12, approvedE); revWindow = '12m' }
console.log('E (receita):', revWindow, JSON.stringify(rev.map(m=>`${m.month}=${m.amount}`)))
if (revWindow !== '12m' || rev.reduce((s,m)=>s+m.amount,0) !== 1750) throw new Error('FALHOU E')

// CENÁRIO F — receita 6m a zero SEM pagamentos nenhum: mantém 6m (UI mostra nota com total 0)
let revF = buildRevenue(6, []), revFWin = '6m'
const approvedF = []
if (approvedF.length && revF.every((m)=>!m.amount)) { revFWin = '12m' }
console.log('F (receita vazia):', revFWin)
if (revFWin !== '6m') throw new Error('FALHOU F')

console.log('TODOS OS CENÁRIOS PASSARAM ✓')
