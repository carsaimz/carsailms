import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:3111/', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: '/tmp/render/home-fullpage.png', fullPage: true });
await browser.close();
console.log('full saved');
