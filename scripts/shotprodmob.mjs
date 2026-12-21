import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(2500);
await page.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label')||'').toLowerCase().includes('fechar') || (b.getAttribute('aria-label')||'').toLowerCase().includes('close'));
  if (x) x.click();
});
await page.waitForTimeout(900);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('prod mobile overflow px:', overflow);
await page.screenshot({ path: '/tmp/render/prod-mobile.png' });
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/render/prod-mobile2.png' });
await browser.close();
console.log('done');
