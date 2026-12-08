// Screenshots for the design review: node tools/shoot.mjs <url> <outdir> [--boot] [--full]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
const boot = process.argv.includes('--boot');
const full = process.argv.includes('--full');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: name === 'mobile', hasTouch: name === 'mobile' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  if (!boot) await page.addInitScript(() => sessionStorage.setItem('dq-booted', '1'));
  await page.goto(url, { waitUntil: 'networkidle' });
  if (boot) {
    await page.screenshot({ path: `${out}/${name}-boot-0.png` });
    await page.waitForTimeout(760);
    await page.screenshot({ path: `${out}/${name}-boot-1.png` });
  }
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${out}/${name}-fold.png` });
  if (full) {
    for (let y = 0; y < 20000; y += 600) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(40); }
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  }
  if (full) await page.screenshot({ path: `${out}/${name}-full.png`, fullPage: true });
  if (errors.length) console.log(name, 'ERRORS', errors);
  await ctx.close();
}
await browser.close();
console.log('ok');
