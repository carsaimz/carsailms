import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:3111/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
await page.waitForTimeout(800);
await page.evaluate(() => {
  document.querySelectorAll('div').forEach(d => {
    const s = getComputedStyle(d);
    if ((s.position === 'fixed' || s.position === 'absolute') && parseInt(s.zIndex) > 200 && d.textContent.includes('A carregar')) d.remove();
  });
  document.documentElement.classList.add('dark');
});
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/render/home-dark.png' });
await browser.close();
console.log('dark saved');
