import { chromium } from 'playwright';
const browser = await chromium.launch();
// dark mode desktop
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label')?.includes('fechar') || b.textContent.trim() === '✕' || b.getAttribute('aria-label')?.toLowerCase().includes('close'));
  if (x) x.click();
});
await page.evaluate(() => { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); });
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/render/prod-dark.png' });
// dark + dropdown de idiomas aberto (bug do header desaparecer)
const langBtn = page.locator('button:has(svg.lucide-globe), button[aria-label*="idioma" i], button[aria-label*="language" i]').first();
if (await langBtn.count()) {
  await langBtn.click().catch(() => {});
  await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/render/prod-dark-lang.png' });
}
// mobile: header + menu lateral aberto
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await mob.waitForTimeout(2500);
await mob.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label')?.includes('fechar') || b.textContent.trim() === '✕');
  if (x) x.click();
});
await mob.waitForTimeout(800);
await mob.screenshot({ path: '/tmp/render/prod-mobile.png' });
const burger = mob.locator('button[aria-label*="menu" i], header button').first();
if (await burger.count()) {
  await burger.click().catch(() => {});
  await mob.waitForTimeout(1000);
  await mob.screenshot({ path: '/tmp/render/prod-mobile-menu.png' });
}
// página de download (logo + nome na página de apps)
const dl = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await dl.goto('https://carsailms.vercel.app/download-app', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await dl.waitForTimeout(2000);
await dl.screenshot({ path: '/tmp/render/prod-download.png' });
await browser.close();
console.log('extra shots saved');
