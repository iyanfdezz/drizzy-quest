// Interaction checks: node tools/behave.mjs <url>
import { chromium } from 'playwright';
const url = process.argv[2];
const b = await chromium.launch();
const out = [];
const ok = (name, cond) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);

// boot skip
{
  const p = await (await b.newContext()).newPage();
  await p.goto(url);
  ok('boot shows on first visit', await p.evaluate(() => document.documentElement.classList.contains('booting')));
  const t0 = Date.now();
  await p.keyboard.press('a');
  ok('any key skips boot', !(await p.evaluate(() => document.documentElement.classList.contains('booting'))));
  await p.waitForTimeout(1300);
  await p.reload();
  ok('boot not repeated in same session', !(await p.evaluate(() => document.documentElement.classList.contains('booting'))));
}
// reduced motion: no boot, still frame
{
  const ctx = await b.newContext({ reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.goto(url);
  ok('reduced motion: no boot', !(await p.evaluate(() => document.documentElement.classList.contains('booting'))));
  const a = await p.locator('.hero canvas').screenshot();
  await p.waitForTimeout(600);
  const c = await p.locator('.hero canvas').screenshot();
  ok('reduced motion: hero is static', Buffer.compare(a, c) === 0);
}
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => sessionStorage.setItem('dq-booted', '1'));
const p = await ctx.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(url, { waitUntil: 'networkidle' });
// jump changes the sprite position
await p.waitForTimeout(400);
// pause button
await p.click('[data-pause]');
await p.waitForTimeout(100);
const rest = await p.locator('.hero canvas').screenshot();
await p.locator('.hero__scene').dispatchEvent('pointerdown', { button: 0 });
await p.waitForTimeout(80);
const cheer = await p.locator('.hero canvas').screenshot();
ok('tap changes the sprite pose', Buffer.compare(rest, cheer) !== 0);
await p.waitForTimeout(700);
ok('pause toggles aria-pressed', (await p.getAttribute('[data-pause]', 'aria-pressed')) === 'true');
const s1 = await p.locator('.hero canvas').screenshot(); await p.waitForTimeout(400);
const s2 = await p.locator('.hero canvas').screenshot();
ok('paused scene stops', Buffer.compare(s1, s2) === 0);
// wardrobe
const slot = p.locator('.slot').first();
await slot.focus();
ok('focus fills the description', (await p.textContent('.desc__name')) === 'Heather Hoodie');
await slot.click();
ok('tap reveals (aria-pressed)', (await slot.getAttribute('aria-pressed')) === 'true');
await p.locator('.slot--final').focus();
ok('final slot stays ???', (await p.textContent('.desc__name')) === '???');
// lightbox
await p.locator('.shot').nth(1).click();
ok('lightbox opens', await p.locator('.lightbox').evaluate((d) => d.open));
const w1 = await p.locator('[data-img]').evaluate((i) => i.style.width);
ok(`lightbox integer scale (${w1})`, parseInt(w1) % 320 === 0);
await p.keyboard.press('ArrowRight');
ok('arrow key goes to next', (await p.textContent('[data-count]')).startsWith('3'));
await p.keyboard.press('Escape');
ok('Esc closes', !(await p.locator('.lightbox').evaluate((d) => d.open)));
ok('focus returns to thumbnail', await p.evaluate(() => document.activeElement?.classList.contains('shot')));
// copy
await p.click('[data-copy]');
ok('copy shows Copied', await p.waitForFunction(() => document.querySelector('[data-copy]')?.textContent === 'Copied', null, { timeout: 2000 }).then(() => true, () => false));
ok('clipboard has hash', /^[a-f0-9]{64}$/.test(await p.evaluate(() => navigator.clipboard.readText())));
ok('no page errors', errs.length === 0);
// overflow at 360
for (const w of [360, 390]) {
  const q = await (await b.newContext({ viewport: { width: w, height: 800 } })).newPage();
  await q.goto(url, { waitUntil: 'networkidle' });
  const sw = await q.evaluate(() => document.documentElement.scrollWidth);
  ok(`no horizontal scroll at ${w}px (${sw})`, sw <= w);
  const small = await q.evaluate(() => [...document.querySelectorAll('a, button, summary')].filter((e) => {
    const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    return r.width && cs.visibility !== 'hidden' && !e.closest('.sr-only, .skip, p, li:not(.foot__links li), dd') && (r.height < 44 || r.width < 44);
  }).map((e) => `${e.tagName}.${e.className}:${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
  ok(`touch targets >= 44px at ${w}px ${small.join(' ')}`, small.length === 0);
}
console.log(out.join('\n'));
await b.close();
