// ICONS BEFORE WORDS, SECOND PASS (the Card and Sheet pop-ups' bars, the right-click and row menus, dialogs): the pictures and the item list for MOBILE-B's report-only sweep (Fable, Dec 4, 7:42 pm). A frames branch, never a tip: nothing here is a check and nothing ships.
// Run on GitHub Actions only: gh workflow run frames.yml --ref mobile/frames-icons -f ref=mobile/frames-icons -f screens_file=apps/desktop/scripts/frames/icons-sweep.mjs ...
// Each screen opens one surface, prints one `INV {json}` line (every control in view: its words, whether it has a picture, whether it grows a word under the pointer), and is then photographed.
// The data is made up here; nothing of anyone's is on a screen.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;

const SEED = `(() => { const W = window;
  const p = W.wrizoCreateProject('The Mill', 'fiction');
  W.wrizoCreateJournalPage({ id: 'ic-page', text: 'Chapter One\\nThe rain had not stopped for three days.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 });
  W.wrizoCreateJournalPage({ id: 'ic-script', text: 'INT. MILL - NIGHT', createdAt: '2026-04-02T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'script' });
  W.wrizoCreateJournalPage({ id: 'ic-note', text: 'A note about the flood.', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'journal' });
  W.wrizoCreateJournalPage({ id: 'ic-board', text: 'Wall', createdAt: '2026-04-04T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board', boxes: [
    { id: 'c1', kind: 'text', x: .1, y: .08, w: .3, h: .12, z: 1, text: 'The flood' }, { id: 'c2', kind: 'text', x: .5, y: .2, w: .3, h: .12, z: 2, text: 'The ferry' }, { id: 's1', kind: 'ink', sheet: 'page', x: .08, y: .34, w: .18, h: .24, z: 3, strokes: [] }] });
  W.wrizoCreateJournalPage({ id: 'ic-two', text: 'Chapter Two\\nThe ferry did not come.', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 1 });
  W.wrizoFlushNow(); return true; })()`;

/** What is in view: each control, its shown words, whether it holds a picture, its spoken name, and the classes above it. */
const COLLECT = `(() => {
  const shown = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let out = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.nodeValue.trim(); if (!s) continue; const p = n.parentElement;
      if (!p.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue; const r = p.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; out.push(s); }
    return out.join(' ').slice(0, 60); };
  const seen = [];
  for (const el of document.querySelectorAll('button, [role="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="switch"], [role="radio"], [role="option"], summary, a[href], label, select')) {
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || el.closest('[aria-hidden="true"], [inert]')) continue;
    const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(Math.min(Math.max(x, 0), innerWidth - 1), Math.min(Math.max(y, 0), innerHeight - 1));
    if (!hit || !(el === hit || el.contains(hit) || hit.contains(el))) continue;
    const where = []; for (let a = el.parentElement; a && a !== document.body && where.length < 3; a = a.parentElement) { const c = typeof a.className === 'string' ? a.className.split(/\\s+/)[0] : ''; if (c && !where.includes(c)) where.push(c); }
    const pic = !!el.querySelector('svg, img, canvas, [class*="icon"], [class*="glyph"]');
    const data = [...el.attributes].filter((a) => a.name.startsWith('data-')).slice(0, 2).map((a) => a.name.slice(5) + (a.value ? '=' + a.value.slice(0, 24) : ''));
    seen.push({ t: el.tagName === 'SELECT' ? (el.selectedOptions[0]?.textContent.trim() || '') : shown(el), pic, name: (el.getAttribute('aria-label') || el.getAttribute('title') || '').slice(0, 60), cls: (typeof el.className === 'string' ? el.className : '').split(/\\s+/)[0], data, where: where.join(' < '), x, y });
  }
  return seen; })()`;

const shownAt = (x, y) => `(() => { let el = document.elementFromPoint(${x}, ${y}); el = el?.closest('button, [role="button"], [role="tab"], [role="menuitem"], a[href], label'); if (!el) return null;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let out = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.nodeValue.trim(); if (!s) continue; const p = n.parentElement; if (!p.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue; if (p.getBoundingClientRect().width < 3) continue; out.push(s); }
  return { t: out.join(' ').slice(0, 60), w: Math.round(el.getBoundingClientRect().width) }; })()`;

async function inventory(app, ctx, screen, { hover = true } = {}) {
  await app.mouseMove(2, 2); await sleep(500);
  const items = await app.evalJs(COLLECT);
  if (hover) {
    for (const it of items.filter((i) => i.pic).slice(0, 40)) {
      const before = await app.evalJs(shownAt(it.x, it.y));
      await app.mouseMove(it.x, it.y); await sleep(380);
      const after = await app.evalJs(shownAt(it.x, it.y));
      if (before && after && after.t !== before.t) it.grows = after.t;
    }
    await app.mouseMove(2, 2); await sleep(500);
  }
  console.log('INV ' + J({ screen, theme: ctx.theme, items: items.map(({ x, y, ...i }) => i) }));
}

const press = async (app, expr, label) => {
  const at = await app.evalJs(`(() => { const el = (${expr}); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) throw new Error('not found: ' + label);
  await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(50); await app.mouseUp(at.x, at.y); await sleep(900);
};
const q = (sel) => `document.querySelector(${J(sel)})`;

/** The desk, at one of the made-up things, the reorg on (the live default) and Arbor in its night room. */
async function desk(app, hash, { mode } = {}) {
  await app.evalJs("window.arbor2Clock && window.arbor2Clock('23:00'); true").catch(() => {});
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(SEED);
  await app.evalJs("localStorage.setItem('wrizo-tutor-disclosure-seen-version', '5'); true");
  if (mode) await app.evalJs(`localStorage.setItem('wrizo-mode-page-' + ${J(hash.split('/').pop())}, ${J(mode)}); true`);
  await app.evalJs(`history.replaceState(null, '', '/?reorg=1#' + ${J(hash)}); true`);
  await app.reload();
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
  await sleep(1800);
}

const openFront = async (app) => { if (!(await app.evalJs(`!!document.querySelector(".wz-sliver[data-open='true']")`))) await press(app, q('.wz-sliver-grip'), 'the Front grip'); };
const frontTab = (i) => `[...document.querySelectorAll('[id^="wz-sliver-tab-"]')].filter((e) => e.checkVisibility())[${i}]`;
const openBack = async (app) => { await press(app, q('.wz-tutor-grip'), 'the Back grip'); };
const backTab = (i) => `[...document.querySelectorAll('[role="tab"], .wz-drawer-tab')].filter((e) => e.checkVisibility({ checkOpacity: true }) && !e.closest('.wz-sliver, .desk-mode-strip, .board-mode-strip, .show-as') && e.getBoundingClientRect().left > innerWidth / 2)[${i}]`;
const railButton = (i) => `[...document.querySelectorAll('.desk-frame-strip [data-category], .desk-rail .desk-rail-item')].filter((e) => e.checkVisibility())[${i}]`;
const byWords = (words) => `[...document.querySelectorAll('button, [role="tab"], [role="menuitem"], a[href]')].find((e) => e.checkVisibility() && e.textContent.trim() === ${J(words)})`;


const mouse = (app, type, x, y, button, buttons, clickCount) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button, buttons, clickCount });
const centre = async (app, expr, label) => {
  const at = await app.evalJs(`(() => { const el = (${expr}); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  if (!at) throw new Error('not found: ' + label);
  return at;
};
const rightAt = async (app, p) => { await app.mouseMove(p.x, p.y); await mouse(app, 'mousePressed', p.x, p.y, 'right', 2, 1); await mouse(app, 'mouseReleased', p.x, p.y, 'right', 0, 1); await sleep(900); };
const double = async (app, p) => { await app.mouseMove(p.x, p.y); for (const n of [1, 2]) { await mouse(app, 'mousePressed', p.x, p.y, 'left', 1, n); await mouse(app, 'mouseReleased', p.x, p.y, 'left', 0, n); await sleep(60); } await sleep(1200); };
const box = (id) => `document.querySelector('.board-box[data-box-id="${id}"]')`;
const saying = (words) => `[...document.querySelectorAll('button, [role="menuitem"]')].find((e) => e.checkVisibility() && e.textContent.includes(${J(words)}))`;
const moreShown = "[...document.querySelectorAll('.wz-row-more, [aria-haspopup=\"menu\"]')].filter((e) => e.checkVisibility({ checkOpacity: false }) && e.textContent.includes('\u22ef'))[0]";
const board = (app) => desk(app, '/page/ic-board', {});
const draft = (app) => desk(app, '/page/ic-page', { mode: 'drafting' });
const emptyOfBoard = async (app) => app.evalJs("(() => { for (let y = innerHeight - 160; y > 160; y -= 60) for (let x = Math.round(innerWidth * 0.7); x > 300; x -= 80) { const e = document.elementFromPoint(x, y); if (e && e.closest('[class*=\"board-canvas\"], [class*=\"board-surface\"], .board-world') && !e.closest('.board-box, button')) return { x, y }; } return { x: Math.round(innerWidth * 0.6), y: Math.round(innerHeight * 0.7) }; })()");

const screens = {};
const add = (name, go, opts = { hover: false }) => {
  screens[name] = async (app, ctx) => {
    try { await go(app); } catch (e) { console.log('INV-ERR ' + name + ' ' + ctx.theme + ' ' + e.message); }
    await inventory(app, ctx, name, opts);
  };
};
add('card-pop', async (app) => { await board(app); await double(app, await centre(app, box('c1'), 'card c1')); const grip = await app.evalJs("!!document.querySelector('.board-popup-dock-grip') && !document.querySelector('.board-popup-dock')"); if (grip) await press(app, q('.board-popup-dock-grip'), 'the dock grip'); });
add('sheet-pop', async (app) => { await board(app); await double(app, await centre(app, box('s1'), 'sheet s1')); });
add('ctx-card', async (app) => { await board(app); await rightAt(app, await centre(app, box('c1'), 'card c1')); });
add('ctx-sheet', async (app) => { await board(app); await rightAt(app, await centre(app, box('s1'), 'sheet s1')); });
add('ctx-board', async (app) => { await board(app); await rightAt(app, await emptyOfBoard(app)); });
add('dlg-delete-board', async (app) => { await board(app); await rightAt(app, await emptyOfBoard(app)); await press(app, saying('Delete'), 'Delete Board'); });
add('dlg-existing', async (app) => { await board(app); await openFront(app); await press(app, frontTab(0), 'the Board tab'); await press(app, saying('Filed Pages'), 'Filed Pages'); });
add('dlg-deck', async (app) => { await board(app); await openFront(app); await press(app, frontTab(0), 'the Board tab'); await press(app, saying('From a Preset'), 'From a Preset'); });
add('ctx-text', async (app) => {
  await draft(app);
  const p = await app.evalJs("(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const i = n.nodeValue.indexOf('rain had'); if (i < 0 || !n.parentElement.closest('[contenteditable=\"true\"]')) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 8); n.parentElement.closest('[contenteditable=\"true\"]').focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; } return null; })()");
  if (!p) throw new Error('no words to select'); await sleep(300); await rightAt(app, p);
});
for (let i = 0; i < 8; i += 1) add('rail-more-' + i, async (app) => { await draft(app); await press(app, railButton(i), 'rail button ' + i); await press(app, moreShown, 'a row menu'); });
add('parts-more', async (app) => { await draft(app); await openFront(app); await press(app, frontTab(2), 'the Sections tab'); await rightAt(app, await centre(app, "document.querySelector('[data-part-li]')", 'a Section row')); });
add('sources-add', async (app) => { await draft(app); await openBack(app); await press(app, backTab(1), 'Sources'); await press(app, q('.wz-assets-add'), 'add a source'); });

export default screens;
