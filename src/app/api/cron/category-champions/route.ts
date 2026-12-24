// Carsai Academy — v2.51 (B-4): pódio mensal por categoria (top 3 do mês)
// v2.56 (Y-2): pódio ANUAL — ?mode=annual fecha o ANO ANTERIOR (Jan–Dez)
// com period_ym='YYYY' (ex.: '2026'), badge 'cat_champ_year' ao 1.º lugar e
// notificação própria. Cron de 1 de Janeiro ou botão manual do admin.
// Fecha o MÊS ANTERIOR: pontuação = aulas completadas ×10 + cursos
// concluídos (certificados emitidos) ×100, nos cursos de cada categoria.
// Grava os 3 primeiros de cada categoria em category_champions, concede a
// badge 'cat_champ' ao 1.º lugar e notifica os vencedores (dedupe por
// período/categoria). Corre no 1.º dia do mês (cron) ou manualmente pelo
// admin (botão "Fechar mês anterior" em Conquistas).
// Idempotente: pode ser chamado várias vezes para o mesmo mês sem duplicar
// (unique(period_ym, category_id, rank) + dedupe_key nas notificações).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  const hdr = req.headers.get('authorization') || ''
  if (hdr === `Bearer ${secret}`) return true
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

interface ChampScore { user_id: string; category_id: string; points: number; lessons_done: number; courses_done: number }

function prevPeriod(now = new Date()): { ym: string; start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const end = new Date(now.getFullYear(), now.getMonth(), 1) // exclusivo
  const ym = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`
  return { ym, start, end }
}

// v2.56 (Y-2): janela do ANO anterior — de 1 de Jan a 1 de Jan seguinte;
// period_ym fica só com o ano ('2026') — não colide com meses ('2026-09')
function prevYearPeriod(now = new Date()): { ym: string; start: Date; end: Date } {
  const start = new Date(now.getFullYear() - 1, 0, 1)
  const end = new Date(now.getFullYear(), 0, 1) // exclusivo
  return { ym: String(start.getFullYear()), start, end }
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const annual = new URL(req.url).searchParams.get('mode') === 'annual'
  const client = db()
  const { ym, start, end } = annual ? prevYearPeriod() : prevPeriod()
  const startIso = start.toISOString()
  const endIso = end.toISOString()
  const base = new URL(req.url).origin.replace(/\/$/, '')

  // já fechado? (re-execução segura)
  const { data: existing } = await client.from('category_champions').select('id').eq('period_ym', ym).limit(1)
  if ((existing || []).length) return NextResponse.json({ ok: true, period: ym, status: 'already_closed' })

  const [courses, lessons, progress, certs, categories, badge] = await Promise.all([
    client.from('courses').select('id, category_id'),
    client.from('lessons').select('id, course_id'),
    client.from('lesson_progress').select('user_id, lesson_id, is_completed, completed_at').eq('is_completed', true).gte('completed_at', startIso).lt('completed_at', endIso),
    client.from('certificates').select('user_id, course_id, issued_at').gte('issued_at', startIso).lt('issued_at', endIso),
    client.from('categories').select('id, name'),
    client.from('badges').select('id, name').eq('code', annual ? 'cat_champ_year' : 'cat_champ').maybeSingle(),
  ])

  const catOfCourse = new Map<string, string>()
  for (const c of ((courses.data || []) as { id: string; category_id: string | null }[])) {
    if (c.category_id) catOfCourse.set(String(c.id), String(c.category_id))
  }
  const lessonCourse = new Map<string, string>()
  for (const l of ((lessons.data || []) as { id: string; course_id: string }[])) lessonCourse.set(String(l.id), String(l.course_id))

  // (categoria, user) → pontos
  const score = new Map<string, ChampScore>()
  const keyOf = (cat: string, user: string) => `${cat}::${user}`
  for (const p of ((progress.data || []) as { user_id: string; lesson_id: string }[])) {
    const cid = lessonCourse.get(String(p.lesson_id))
    if (!cid) continue
    const cat = catOfCourse.get(cid)
    if (!cat) continue
    const k = keyOf(cat, String(p.user_id))
    const cur = score.get(k) || { user_id: String(p.user_id), category_id: cat, points: 0, lessons_done: 0, courses_done: 0 }
    cur.lessons_done++; cur.points += 10
    score.set(k, cur)
  }
  for (const c of ((certs.data || []) as { user_id: string; course_id: string }[])) {
    const cat = catOfCourse.get(String(c.course_id))
    if (!cat) continue
    const k = keyOf(cat, String(c.user_id))
    const cur = score.get(k) || { user_id: String(c.user_id), category_id: cat, points: 0, lessons_done: 0, courses_done: 0 }
    cur.courses_done++; cur.points += 100
    score.set(k, cur)
  }

  // top 3 por categoria
  const byCat = new Map<string, ChampScore[]>()
  for (const v of score.values()) {
    if (!byCat.has(v.category_id)) byCat.set(v.category_id, [])
    byCat.get(v.category_id)!.push(v)
  }

  const catName = (id: string) => String(((categories.data || []) as { id: string; name: string }[]).find((c) => String(c.id) === id)?.name || '')
  let inserted = 0, badgesGranted = 0
  const medalOf = (rank: number) => (rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉')

  for (const [catId, list] of byCat) {
    list.sort((a, b) => b.points - a.points || a.user_id.localeCompare(b.user_id))
    const top = list.slice(0, 3)
    if (!top.length) continue
    const rows = top.map((v, i) => ({
      period_ym: ym, category_id: catId, user_id: v.user_id, rank: i + 1,
      points: v.points, lessons_done: v.lessons_done, courses_done: v.courses_done,
    }))
    const { data: ins } = await client.from('category_champions').insert(rows).select('id, user_id, rank')
    if (!Array.isArray(ins) || !ins.length) continue // já tinha pódio desta categoria
    inserted += ins.length
    for (const row of ins as { user_id: string; rank: number }[]) {
      // notificação com dedupe (chamadas concorrentes não duplicam)
      await client.from('notifications').upsert(
        {
          user_id: row.user_id,
          title: `${medalOf(row.rank)} ${annual ? 'Pódio anual' : 'Pódio mensal'}: ${catName(catId)}`,
          message: annual
            ? `Ficaste em ${row.rank}.º lugar do pódio ANUAL de "${catName(catId)}" no ano ${ym} — parabéns!`
            : `Ficaste em ${row.rank}.º lugar do pódio de "${catName(catId)}" no mês ${ym} — parabéns!`,
          link: 'student/achievements',
          type: 'gamification',
          dedupe_key: `champ_${annual ? 'year' : 'month'}_${row.user_id}_${ym}_${catId}`,
        },
        { onConflict: 'dedupe_key', ignoreDuplicates: true },
      )
      // badge ao campeão (1.º lugar)
      if (row.rank === 1 && badge?.data?.id) {
        const { data: ub } = await client.from('user_badges').upsert(
          { user_id: row.user_id, badge_id: (badge.data as { id: string }).id },
          { onConflict: 'user_id,badge_id', ignoreDuplicates: true },
        ).select('id')
        if (Array.isArray(ub) && ub.length) badgesGranted++
      }
    }
  }

  return NextResponse.json({ ok: true, mode: annual ? 'annual' : 'monthly', period: ym, categories: byCat.size, champions: inserted, badges_granted: badgesGranted, status: 'closed' })
}

export async function GET(req: NextRequest) {
  return POST(req)
}
