// Screenshots do novo front-end «SELO & ARCO» — validação visual
import { chromium } from 'playwright'
import { mkdirSync } from 'fs'

const OUT = '/tmp/shots'
mkdirSync(OUT, { recursive: true })
const BASE = 'http://localhost:3000'

const shots = [
  { name: 'home-light', url: '/', mode: 'light', fullPage: true },
  { name: 'home-dark', url: '/', mode: 'dark', fullPage: false },
  { name: 'courses', url: '/courses', mode: 'light', fullPage: false },
  { name: 'course-detail', url: '/courses', mode: 'light', fullPage: false }, // fallback; slug abaixo se existir
  { name: 'auth', url: '/auth', mode: 'light', fullPage: false },
  { name: 'premium', url: '/premium', mode: 'light', fullPage: true },
  { name: 'ranking', url: '/ranking', mode: 'light', fullPage: false },
  { name: 'faq', url: '/faq', mode: 'light', fullPage: false },
  { name: 'about', url: '/about', mode: 'light', fullPage: false },
  { name: 'home-mobile', url: '/', mode: 'light', fullPage: false, vp: { width: 390, height: 844 } },
]

const browser = await chromium.launch()
for (const s of shots) {
  const ctx = await browser.newContext({ viewport: s.vp || { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await page.addInitScript((mode) => {
    localStorage.setItem('carsai_theme_mode', mode)
  }, s.mode)
  try {
    await page.goto(BASE + s.url, { waitUntil: 'networkidle', timeout: 45000 })
    await page.waitForTimeout(1200)
    // scroll progressivo para disparar reveals de scroll antes do capture
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7)
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 140))
      }
      window.scrollTo(0, 0)
      await new Promise((r) => setTimeout(r, 400))
    })
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: !!s.fullPage })
    console.log('OK', s.name)
  } catch (e) {
    console.log('FAIL', s.name, String(e).slice(0, 120))
  }
  await ctx.close()
}
await browser.close()
