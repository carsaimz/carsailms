import { chromium } from 'playwright';
const browser = await chromium.launch();
// desktop escuro: fechar diálogo → abrir dropdown de idiomas
const page = await browser.newPage({ viewport: { width: 1280, height: 700 } });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.includes('Continuar no navegador'));
  if (b) b.click();
});
await page.evaluate(() => { document.documentElement.classList.add('dark'); });
await page.waitForTimeout(800);
const lang = page.locator('header button:has(svg.lucide-globe), header button[aria-label*="idioma" i], header button[aria-label*="language" i]').first();
if (await lang.count()) { await lang.click().catch(() => {}); await page.waitForTimeout(900); }
await page.screenshot({ path: '/tmp/render/final-lang.png' });
// mobile: fechar diálogo → abrir menu lateral
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await mob.waitForTimeout(2500);
await mob.evaluate(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.includes('Continuar no navegador'));
  if (b) b.click();
});
await mob.waitForTimeout(800);
const burger = mob.locator('header button').last();
if (await burger.count()) { await burger.click().catch(() => {}); await mob.waitForTimeout(1100); }
await mob.screenshot({ path: '/tmp/render/final-menu.png' });
await browser.close();
console.log('final shots ok');
