// THE THEMES PANEL'S TONES AS PICTURES, for looking (Nick, Dec 4). `room` is the panel with a pop-up under the Room's clock (Flux has no Room row: its Page row's moon), `shade` is Machina's Customize with
// a pop-up under the second swatch (Machina only), `cast` is Machina's Settings pop-out. Arbor is shot by day and by night (`room-night`), the pin read as the app loads.
//   gh workflow run frames.yml --ref ci/actions-harness -f ref=<sha> -f themes=machina,plateau,flux -f widths=1366 -f tones=dark \
//      -f screens_file=apps/desktop/scripts/frames/visual-tone-icons.mjs -f screens=room,room-night,shade,cast
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
const mid = (app, selector) => app.evalJs(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; })()`);
const press = async (app, selector, wait = 900) => {
  const at = await mid(app, selector);
  if (!at) { console.log(`TONE-FRAMES missing ${selector}`); return false; }
  await mouse(app, 'mouseMoved', at.x, at.y); await mouse(app, 'mousePressed', at.x, at.y); await mouse(app, 'mouseReleased', at.x, at.y); await sleep(wait);
  return true;
};
const rest = async (app, selector) => { const at = await mid(app, selector); if (at) { await mouse(app, 'mouseMoved', at.x - 2, at.y); await mouse(app, 'mouseMoved', at.x, at.y); await sleep(600); } else console.log(`TONE-FRAMES missing ${selector}`); };

async function page(app, ctx, room) {
  await app.evalJs("localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); window.wrizoCreateJournalPage({ id: 'tf-a', text: 'The coat stayed on the seat.', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  await app.evalJs(`history.replaceState(null, '', '/?arbor2room=${room}#/page/tf-a'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector(\".wz-strip-item[data-category='theme']\") && !!document.querySelector('.mode-page') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 });
  await sleep(1500);
}
const say = async (app, name) => console.log(`TONE-FRAMES ${name} ${JSON.stringify(await app.evalJs("({ theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room'), pop: document.querySelector('[data-ink-pop]')?.textContent ?? null, tones: document.querySelectorAll('.wz-tone-seg button').length, swatches: document.querySelectorAll('.wz-cast-swatch').length })"))}`);
const themesPanel = async (app) => { await press(app, ".wz-strip-item[data-category='theme']", 1200); };
const panel = async (app, ctx, room, name) => {
  await page(app, ctx, room);
  await themesPanel(app);
  const room3 = '.wz-theme-picker-field [aria-label="Automatic"], .wz-theme-picker-field [aria-label="By the clock"]';
  await rest(app, (await app.evalJs(`!!document.querySelector(${JSON.stringify(room3)})`)) ? room3 : '.wz-theme-picker-field [aria-label="Dark"]');
  await say(app, name);
};

export default {
  room: (app, ctx) => panel(app, ctx, 'day', 'room'),
  'room-night': (app, ctx) => panel(app, ctx, 'night', 'room-night'),
  shade: async (app, ctx) => {
    await page(app, ctx, 'day');
    await themesPanel(app);
    if (!(await app.evalJs("!!document.querySelector('[data-tc-row=\"shade\"]')?.getBoundingClientRect().height"))) await press(app, '[data-tc-fold]');
    await rest(app, '[data-tc-row="shade"] button[data-pick="neutral"]');
    await say(app, 'shade');
  },
  cast: async (app, ctx) => {
    await page(app, ctx, 'day');
    await press(app, ".wz-strip-item[data-category='settings']", 1200);
    await rest(app, '[data-cast-option="cool"]');
    await say(app, 'cast');
  },
};
