// Screenshots das áreas autenticadas — perfil MOCKADO via interceptação /api/auth
// (valida o shell «SELO & ARCO»: sidebar de tinta, selos, header de papel,
// cabeçalhos de página e empty-states; dados reais exigem Supabase production)
import { chromium } from 'playwright'
import { mkdirSync } from 'fs'

const OUT = '/tmp/shots'
mkdirSync(OUT, { recursive: true })
const BASE = 'http://localhost:3000'

function profile(role) {
  const map = {
    student: { id: 'u-stud1', full_name: 'Ernesto Nhaca', email: 'estudante@carsai.co.mz', role: 'student', status: 'active', username: 'ernesto', created_at: new Date().toISOString() },
    instructor: { id: 'u-inst1', full_name: 'Amina Castigo', email: 'amina@carsai.co.mz', role: 'instructor', status: 'active', verified: true, username: 'amina', created_at: new Date().toISOString() },
    admin: { id: 'u-admin', full_name: 'Carimo Saide', email: 'admin@carsai.co.mz', role: 'admin', status: 'active', verified: true, username: 'carimo', created_at: new Date().toISOString() },
  }
  return map[role]
}

const shots = [
  { name: 'area-student', role: 'student', url: '/student/dashboard', mode: 'light' },
  { name: 'area-student-dark', role: 'student', url: '/student/dashboard', mode: 'dark' },
  { name: 'area-instructor', role: 'instructor', url: '/instructor/dashboard', mode: 'light' },
  { name: 'area-admin', role: 'admin', url: '/admin/dashboard', mode: 'light' },
  { name: 'area-admin-users', role: 'admin', url: '/admin/users', mode: 'light' },
  { name: 'area-admin-dark', role: 'admin', url: '/admin/dashboard', mode: 'dark' },
]

const browser = await chromium.launch()
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.addInitScript((mode) => { localStorage.setItem('carsai_theme_mode', mode) }, s.mode)
  // perfil demo na cache offline-first do store (arranca logado de imediato)
  await page.addInitScript((p) => {
    localStorage.setItem('carsai:boot:v1:profile', JSON.stringify({ ts: Date.now(), v: p }))
  }, profile(s.role))
  // intercepta o revalidate do perfil (mantém sessão mockada)
  await page.route('**/api/auth', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ profile: profile(s.role) }) })
    } else {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
    }
  })
  // chamadas de dados sem sessão real: respondem vazio (empty states da nova UI)
  await page.route('**/api/data', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: [] }) })
  })
  try {
    await page.goto(BASE + s.url, { waitUntil: 'networkidle', timeout: 45000 })
    await page.waitForTimeout(1600)
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7)
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 120))
      }
      window.scrollTo(0, 0)
      await new Promise((r) => setTimeout(r, 400))
    })
    await page.waitForTimeout(700)
    await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: true })
    console.log('OK', s.name)
  } catch (e) {
    console.log('FAIL', s.name, String(e).slice(0, 140))
  }
  await ctx.close()
}
await browser.close()
