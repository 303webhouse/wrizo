// THE PHONE'S ICONS, AFTER: pictures for Fable's look (Dec 4, 8:32 pm: "frames first"). A frames branch, never a tip: nothing here is a check and nothing ships.
// The data is made up here; nothing of anyone's is on a screen. Each surface at 390 x 844, by day and by night, at rest and with one pop-up shown by the Tab key.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

const SEED = `(() => { window.wrizoCreateJournalPage({ id: 'ic-board', text: 'Wall', createdAt: '2026-04-04T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [
    { id: 'c1', kind: 'text', x: .1, y: .08, w: .3, h: .12, z: 1, text: 'The flood' }, { id: 'c2', kind: 'text', x: .5, y: .2, w: .3, h: .12, z: 2, text: 'The ferry' }] });
  window.wrizoFlushNow(); return true; })()`;

const phone = async (app, hash, scheme) => {
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(SEED);
  await app.emulateMedia([{ name: 'prefers-color-scheme', value: scheme }]);
  await app.emulateDpr(1, 390, 844);
  await app.cdp('Page.navigate', { url: `${app.base}/m/index.html#${hash}` });
  await app.waitFor("!!document.querySelector('#mc-main')", { label: 'the companion', timeout: 20000 });
  await sleep(1500);
};
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const el = document.querySelector(${J(sel)}); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) throw new Error('not found: ' + sel);
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y); await sleep(700);
  await app.mouseMove(1, 1); await sleep(300);
};
const tabTo = async (app, sel) => {
  await app.evalJs('document.activeElement && document.activeElement.blur(); true');
  for (let i = 0; i < 40; i += 1) { if (await app.evalJs(`document.activeElement === document.querySelector(${J(sel)})`)) { await sleep(400); return; } await app.key('Tab'); await sleep(40); }
  throw new Error('Tab never reached ' + sel);
};
const draw = async (app) => {
  const c = await app.evalJs("(() => { const r = document.querySelector('canvas[data-sketch-page]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()");
  const mouse = (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
  await mouse('mousePressed', c.x + c.w * 0.2, c.y + c.h * 0.2, 1);
  for (let i = 1; i <= 8; i += 1) await mouse('mouseMoved', c.x + c.w * (0.2 + i * 0.07), c.y + c.h * (0.2 + i * 0.03), 1);
  await mouse('mouseReleased', c.x + c.w * 0.76, c.y + c.h * 0.44, 0);
  await app.mouseMove(1, 1); await sleep(700);
};

const screens = {};
for (const [when, scheme] of [['day', 'light'], ['night', 'dark']]) {
  const wall = async (app) => { await phone(app, '/board/ic-board/wall', scheme); };
  const sheet = async (app) => { await phone(app, '/desk', scheme); await press(app, '.mc-plus'); };
  const pad = async (app) => { await sheet(app); await press(app, '[data-sketch]'); await app.waitFor("!!document.querySelector('canvas[data-sketch-page]')", { label: 'the pad', timeout: 8000 }); await sleep(600); await draw(app); };
  screens[`board-${when}`] = wall;
  screens[`sheet-${when}`] = sheet;
  screens[`sketch-${when}`] = pad;
  for (const [name, open, sel] of [['tip-wall', wall, '[data-as="wall"]'], ['tip-list', wall, '[data-as="list"]'], ['tip-addcard', wall, '[data-add-card]'], ['tip-sketch', sheet, '[data-sketch]'], ['tip-photo', sheet, 'button[data-photo]'], ['tip-undo', pad, '[data-undo]']]) {
    screens[`${name}-${when}`] = async (app) => { await open(app); await tabTo(app, sel); };
  }
}

// the place list inside a Doc with no Board: its Back, at rest and with its pop-up (Fable, Dec 4, 10:41 pm)
const pick = async (app) => {
  await app.waitFor("typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs("(() => { const p = window.wrizoCreateProject('The Mill', 'fiction'); window.wrizoCreateJournalPage({ id: 'ic-page', text: 'Chapter One', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); window.wrizoFlushNow(); return true; })()");
  await phone(app, '/desk', 'light');
  await press(app, '.mc-plus');
  await press(app, '[data-change]');
  if (!(await app.evalJs("!!document.querySelector('.mc-pick-back')"))) await press(app, '[data-place-doc]');
};
screens['pick-day'] = pick;
screens['tip-back-day'] = async (app) => { await pick(app); await tabTo(app, '.mc-pick-back'); };

export default screens;
