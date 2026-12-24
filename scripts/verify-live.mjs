import { chromium } from 'playwright';

const BASE = 'https://carsailms.vercel.app';
const out = '/tmp/render';
import { mkdirSync } from 'fs';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
// suprimir o diálogo promocional da app para as capturas de UI
await page.addInitScript(() => {
  try { localStorage.setItem('carsai:app-promo:skip', String(Date.now() + 7 * 86400000)); } catch {}
});

// 1) Home — hero completo
await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
// fechar diálogo promocional se existir
await page.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const x = btns.find(b => /fechar|close|✕/i.test(b.getAttribute('aria-label') || '') || b.textContent.trim() === '✕');
  if (x) x.click();
});
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/01-hero.png` });

// 2) tempo do reveal: scroll até secções e medir quanto tempo até visível
const revealSpeed = await page.evaluate(async () => {
  window.scrollTo(0, document.body.scrollHeight * 0.45);
  const t0 = performance.now();
  const el = document.querySelector('[data-reveal]:not([data-visible])');
  if (!el) return { ok: true, note: 'todos já visíveis', ms: Math.round(performance.now() - t0) };
  await new Promise((res) => {
    const io = new IntersectionObserver(() => { res(); }, { threshold: 0.12 });
    io.observe(el);
    setTimeout(res, 1500);
  });
  return { ok: true, ms: Math.round(performance.now() - t0) };
});
console.log('reveal check:', JSON.stringify(revealSpeed));
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/02-mid-page.png` });

// 3) revela-uma-vez: subir ao topo e verificar que continua visível
const onceCheck = await page.evaluate(async () => {
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 500));
  window.scrollTo(0, document.body.scrollHeight * 0.45);
  await new Promise((r) => setTimeout(r, 500));
  const hidden = [...document.querySelectorAll('[data-reveal]')].filter(e => !e.hasAttribute('data-visible'));
  return { total: document.querySelectorAll('[data-reveal]').length, aindaOcultos: hidden.length };
});
console.log('once check:', JSON.stringify(onceCheck));

// 4) menu (sidebar) aberto — header deve continuar visível
await page.evaluate(() => {
  const b = document.querySelector('[data-testid="public-menu-btn"]');
  if (b) b.click();
});
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/03-sidebar.png` });
// dropdown de idiomas dentro da sidebar
await page.evaluate(() => {
  const b = document.querySelector('[data-testid="public-lang-btn"]');
  if (b) b.click();
});
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/04-lang-dropdown.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
await page.evaluate(() => {
  const b = document.querySelector('[data-testid="public-menu-btn"]');
  // clicar overlay para fechar
  const ov = document.querySelector('.fixed.inset-0.z-40');
  if (ov) ov.click();
});
await page.waitForTimeout(400);

// 5) mobile: hero + sidebar
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.addInitScript(() => {
  try { localStorage.setItem('carsai:app-promo:skip', String(Date.now() + 7 * 86400000)); } catch {}
});
await mob.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await mob.waitForTimeout(2200);
await mob.evaluate(() => {
  const btns = [...document.querySelectorAll('button')];
  const x = btns.find(b => /fechar|close|✕/i.test(b.getAttribute('aria-label') || '') || b.textContent.trim() === '✕');
  if (x) x.click();
});
await mob.waitForTimeout(500);
await mob.screenshot({ path: `${out}/05-mobile-hero.png` });
await mob.evaluate(() => {
  const b = document.querySelector('[data-testid="public-menu-btn"]');
  if (b) b.click();
});
await mob.waitForTimeout(500);
await mob.screenshot({ path: `${out}/06-mobile-sidebar.png` });

await browser.close();
console.log('shots ok');
