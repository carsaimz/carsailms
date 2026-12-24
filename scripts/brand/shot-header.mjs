import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 500 } });
await page.goto('https://carsailms.vercel.app/', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await page.waitForTimeout(3000);
await page.evaluate(() => {
  const x = [...document.querySelectorAll('button')].find(b => b.getAttribute('aria-label')?.includes('fechar') || b.textContent.trim() === '✕');
  if (x) x.click();
});
await page.waitForTimeout(800);
await page.screenshot({ path: '/tmp/render/header-light.png', clip: { x: 0, y: 0, width: 1280, height: 90 } });
await page.evaluate(() => { document.documentElement.classList.add('dark'); });
await page.waitForTimeout(800);
await page.screenshot({ path: '/tmp/render/header-dark.png', clip: { x: 0, y: 0, width: 1280, height: 90 } });
await browser.close();
console.log('header shots ok');
