/**
 * Hero scene: the Chapter 1 player walking down Weston Road (real map rows + title-screen skyline).
 * Everything is drawn on a native-resolution canvas and scaled by an integer in CSS.
 * Fixed 60 Hz simulation, positions rounded to whole game pixels, walk cycle at the game's 8 fps.
 */
const H = 200;               // native canvas height
const STREET_H = 112;        // Weston rows 0-6
const CELL_W = 16, CELL_H = 24;
const ROW_RIGHT = 3;         // sheet row: facing right
const WALK = [2, 3, 4, 5];   // sheet columns
const IDLE = 0, CHEER = 11;
const TICK = 1000 / 60;
const GRAVITY = 0.22, HOP = -3.4;

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
}

export async function initHero(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const ctx = canvas.getContext('2d')!;
  const base = root.dataset.base!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const [sky, far, near, w0, w1, sheet] = await Promise.all(
    ['title-sky', 'title-far', 'title-near', 'weston-0', 'weston-1', 'hero-sheet'].map((n) =>
      load(`${base}img/${n}.png`),
    ),
  );

  let scale = 2, W = 160;
  function layout() {
    const vw = root.clientWidth, vh = window.innerHeight;
    scale = Math.max(2, Math.min(4, Math.floor(Math.min(vw / 300, (vh - 260) / H))));
    W = Math.ceil(vw / scale);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
    root.style.setProperty('--scale', String(scale));
    ctx.imageSmoothingEnabled = false;
    draw();
  }

  // state
  let ticks = 0, scroll = 0, y = 0, vy = 0, airborne = false, cheerUntil = 0;
  let running = false, paused = false, visible = true;

  const mod = (a: number, n: number) => ((a % n) + n) % n;
  function tiled(img: HTMLImageElement, offset: number, top: number) {
    const x0 = -mod(Math.floor(offset), img.width);
    for (let x = x0; x < W; x += img.width) ctx.drawImage(img, x, top);
  }

  function draw() {
    const streetTop = H - STREET_H;
    ctx.clearRect(0, 0, W, H);
    tiled(sky, 0, streetTop - sky.height + 8);
    tiled(far, scroll / 8, streetTop + 4 - far.height);
    tiled(near, scroll / 4, streetTop + 4 - near.height);
    const neon = Math.floor(ticks / 30) % 2 ? w1 : w0;   // neon signs blink every 0.5 s
    tiled(neon, scroll, streetTop);

    // player: feet on the sidewalk (row 5), centred under the logo, clear of the dialogue-box tab
    const px = Math.floor(W / 2) - CELL_W / 2;
    const ground = H - 18;
    const lift = Math.round(y);
    // shadow on the ground, shrinks while he's in the air
    const sw = lift < -10 ? 6 : lift < 0 ? 8 : 10;
    ctx.fillStyle = 'rgba(20,16,28,0.45)';
    ctx.fillRect(px + (CELL_W - sw) / 2, ground - 1, sw, 2);

    let col: number;
    if (airborne || ticks < cheerUntil) col = CHEER;
    else if (running && !paused && !reduce.matches) col = WALK[Math.floor(ticks / 7.5) % 4];
    else col = IDLE;
    ctx.drawImage(sheet, col * CELL_W, ROW_RIGHT * CELL_H, CELL_W, CELL_H, px, ground - CELL_H + lift, CELL_W, CELL_H);
  }

  function step() {
    ticks++;
    scroll += 1;
    if (airborne) {
      y += vy;
      vy += GRAVITY;
      if (y >= 0) { y = 0; vy = 0; airborne = false; }
    }
  }

  let last = 0, acc = 0, raf = 0;
  function frame(t: number) {
    raf = 0;
    if (!last) last = t;
    acc = Math.min(acc + (t - last), 250);
    last = t;
    while (acc >= TICK) { step(); acc -= TICK; }
    draw();
    schedule();
  }
  function schedule() {
    const should = running && !paused && visible && !document.hidden && !reduce.matches;
    if (should && !raf) raf = requestAnimationFrame(frame);
    if (!should) { last = 0; acc = 0; }
  }

  /** Hop. Pressing again mid-air restarts the hop from the current height: never queued, never locked. */
  function jump() {
    if (reduce.matches || paused) {
      // no movement: show the cheer pose for a moment instead
      cheerUntil = ticks + 1;
      draw();
      setTimeout(() => { cheerUntil = 0; draw(); }, 500);
      return;
    }
    airborne = true;
    vy = HOP;
  }

  function setPaused(p: boolean) {
    paused = p;
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.textContent = p ? 'Play' : 'Pause';
    draw();
    schedule();
  }
  pauseBtn.addEventListener('click', () => setPaused(!paused));

  // input: tap the scene, or any key that isn't aimed at a control
  root.querySelector('.hero__scene')!.addEventListener('pointerdown', (e) => {
    if ((e as PointerEvent).button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a')) return; // the Pause button has its own job
    jump();
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.documentElement.classList.contains('booting')) return;
    const t = e.target as HTMLElement;
    // keys aimed at a control (Space on a button, typing in a field) keep their normal meaning
    if (t.closest('input, textarea, select, dialog, button, a, summary, [contenteditable]')) return;
    if (['Tab', 'Shift', 'Enter', 'Escape'].includes(e.key)) return;
    if (root.getBoundingClientRect().bottom < 0) return; // only when the hero is on screen
    jump();
  });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(canvas);
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener('change', () => { draw(); schedule(); });
  new ResizeObserver(() => layout()).observe(root);

  layout();
  running = true;
  root.classList.add('is-live');
  schedule();
}

/**
 * Boot screen: "PRESS START" blinks twice, then the screen opens in tile columns from the centre.
 * Total 1.06 s. Any key, click or tap skips straight to the page.
 */
export function initBoot() {
  const html = document.documentElement;
  if (!html.classList.contains('booting')) return;
  const boot = document.querySelector<HTMLElement>('.boot')!;
  const text = boot.querySelector<HTMLElement>('.boot__text')!;
  const cols = [...boot.querySelectorAll<HTMLElement>('.boot__cols span')];
  const timers: number[] = [];
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));

  function done() {
    timers.forEach(clearTimeout);
    html.classList.remove('booting');
    try { sessionStorage.setItem('dq-booted', '1'); } catch {}
    window.removeEventListener('keydown', done, true);
    window.removeEventListener('pointerdown', done, true);
  }
  window.addEventListener('keydown', done, true);
  window.addEventListener('pointerdown', done, true);

  // hard on/off blink, no fades
  at(200, () => text.classList.add('off'));
  at(330, () => text.classList.remove('off'));
  at(460, () => text.classList.add('off'));
  at(590, () => text.classList.remove('off'));
  at(700, () => boot.classList.add('opening'));
  // 12 columns open from the centre out, one pair every 60 ms
  const n = cols.length, mid = n / 2;
  for (let i = 0; i < mid; i++) {
    at(700 + i * 60, () => {
      cols[mid - 1 - i]?.classList.add('off');
      cols[mid + i]?.classList.add('off');
    });
  }
  at(700 + mid * 60, done);
}
