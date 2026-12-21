import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2200);
await page.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label')||'').toLowerCase().includes('fechar') || (b.getAttribute('aria-label')||'').toLowerCase().includes('close'));
  if (x) x.click();
});
await page.evaluate(() => window.scrollTo(0, 2600));
await page.waitForTimeout(1400);
await page.screenshot({ path: '/tmp/render/prod-why.png' });
await page.evaluate(() => window.scrollTo(0, 3400));
await page.waitForTimeout(1400);
await page.screenshot({ path: '/tmp/render/prod-ink.png' });
await browser.close();
console.log('done');
