import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label')?.includes('fechar') || b.textContent.trim() === '✕' || b.getAttribute('aria-label')?.toLowerCase().includes('close'));
  if (x) x.click();
});
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/render/prod-hero.png' });
await page.evaluate(() => window.scrollTo(0, 760));
await page.waitForTimeout(1400);
await page.screenshot({ path: '/tmp/render/prod-stats.png' });
await page.evaluate(() => window.scrollTo(0, 1500));
await page.waitForTimeout(1400);
await page.screenshot({ path: '/tmp/render/prod-featured.png' });
await browser.close();
console.log('prod shots saved');
