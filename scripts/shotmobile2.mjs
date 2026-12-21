import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
await page.goto('http://localhost:3111/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
await page.waitForTimeout(1000);
await page.evaluate(() => {
  document.querySelectorAll('[data-boot-overlay],#boot-overlay,.boot-overlay').forEach(e => e.remove());
  document.querySelectorAll('div').forEach(d => {
    const s = getComputedStyle(d);
    if ((s.position === 'fixed' || s.position === 'absolute') && parseInt(s.zIndex) > 200 && d.textContent.includes('A carregar')) d.remove();
  });
});
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/render/home-mobile2.png', fullPage: false });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('overflow px:', overflow);
await browser.close();
