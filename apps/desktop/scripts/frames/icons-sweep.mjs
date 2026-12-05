// ICONS BEFORE WORDS: the pictures and the item list for MOBILE-B's report-only sweep (Fable, Dec 4, 7:42 pm). A frames branch, never a tip: nothing here is a check and nothing ships.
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
    { id: 'c1', kind: 'text', x: .1, y: .08, w: .3, h: .12, z: 1, text: 'The flood' }, { id: 'c2', kind: 'text', x: .5, y: .2, w: .3, h: .12, z: 2, text: 'The ferry' }] });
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
const frontTab = (i) => `[...document.querySelectorAll('.wz-sliver [role="tab"]')].filter((e) => e.checkVisibility())[${i}]`;
const openBack = async (app) => { await press(app, q('.wz-tutor-grip'), 'the Back grip'); };
const backTab = (i) => `[...document.querySelectorAll('[role="tab"], .wz-drawer-tab')].filter((e) => e.checkVisibility({ checkOpacity: true }) && !e.closest('.wz-sliver, .desk-mode-strip, .board-mode-strip, .show-as') && e.getBoundingClientRect().left > innerWidth / 2)[${i}]`;
const railButton = (i) => `[...document.querySelectorAll('.desk-frame-strip [data-category], .desk-rail .desk-rail-item')].filter((e) => e.checkVisibility())[${i}]`;
const byWords = (words) => `[...document.querySelectorAll('button, [role="tab"], [role="menuitem"], a[href]')].find((e) => e.checkVisibility() && e.textContent.trim() === ${J(words)})`;

const screens = {};
const KINDS = [['page', '/page/ic-page', 'drafting'], ['board', '/page/ic-board', null], ['script', '/page/ic-script', 'drafting']];
for (const [kind, hash, mode] of KINDS) {
  screens[`${kind}-shut`] = async (app, ctx) => { await desk(app, hash, { mode }); await inventory(app, ctx, `${kind}-shut`); };
  for (let i = 0; i < 3; i += 1) {
    screens[`${kind}-front-${i}`] = async (app, ctx) => { await desk(app, hash, { mode }); await openFront(app); await press(app, frontTab(i), `Front tab ${i}`); await inventory(app, ctx, `${kind}-front-${i}`, { hover: i < 2 }); };
    screens[`${kind}-back-${i}`] = async (app, ctx) => { await desk(app, hash, { mode }); await openBack(app); await press(app, backTab(i), `Back tab ${i}`); await inventory(app, ctx, `${kind}-back-${i}`, { hover: i < 2 }); };
  }
}
for (let i = 0; i < 8; i += 1) {
  screens[`rail-${i}`] = async (app, ctx) => { await desk(app, '/page/ic-page', { mode: 'drafting' }); await press(app, railButton(i), `rail button ${i}`); await inventory(app, ctx, `rail-${i}`, { hover: false }); };
}
screens['top-dots'] = async (app, ctx) => { await desk(app, '/page/ic-page', { mode: 'drafting' }); await press(app, q('.gh-corner-glyph'), 'the top ...'); await inventory(app, ctx, 'top-dots'); };
screens['page-folds'] = async (app, ctx) => { await desk(app, '/page/ic-page', { mode: 'drafting' }); await openFront(app); for (const f of ['paragraph', 'more']) await press(app, q('[data-text-fold="' + f + '"]'), f); await inventory(app, ctx, 'page-folds', { hover: false }); };
const studio = async (app, kind) => { await desk(app, kind === 'board' ? '/page/ic-board' : '/page/ic-page', { mode: kind === 'board' ? null : 'drafting' }); await openFront(app); await press(app, frontTab(1), 'the Ink tab'); await press(app, q('.wz-ink-studio'), 'Studio'); };
for (const kind of ['board', 'page']) {
  screens[kind + '-studio'] = async (app, ctx) => { await studio(app, kind); await inventory(app, ctx, kind + '-studio', { hover: false }); };
  for (let i = 0; i < 5; i += 1) screens[kind + '-studio-' + i] = async (app, ctx) => { await studio(app, kind); await press(app, "document.querySelectorAll('[data-ink-row]')[" + i + "]", 'Studio row ' + i); await inventory(app, ctx, kind + '-studio-' + i, { hover: false }); };
}
screens.publish = async (app, ctx) => { await desk(app, '/page/ic-page', { mode: 'drafting' }); await press(app, byWords('Publish'), 'Publish'); await inventory(app, ctx, 'publish'); };

// ---- the phone (390 x 844): the same account and theme, the companion's own page
const phone = async (app, hash) => {
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateProject === 'function'", { label: 'the seams', timeout: 20000 });
  await app.evalJs(SEED);
  await app.emulateDpr(1, 390, 844);
  await app.cdp('Page.navigate', { url: `${app.base}/m/index.html#${hash}` });
  await app.waitFor("!!document.querySelector('.mc-bar') || !!document.querySelector('.mc-body')", { label: 'the companion', timeout: 20000 });
  await sleep(1500);
};
const PHONE = { desk: '/desk', library: '/library/docs', projects: '/library/projects', doc: '/doc/ic-page/read', assets: '/doc/ic-page/assets', wall: '/board/ic-board/wall', card: '/card/ic-board/c1', write: '/write', sketch: '/sketch' };
for (const [name, hash] of Object.entries(PHONE)) screens[`phone-${name}`] = async (app, ctx) => { await phone(app, hash); await inventory(app, ctx, `phone-${name}`, { hover: false }); };
screens['phone-sheet'] = async (app, ctx) => { await phone(app, '/desk'); await press(app, q('.mc-plus'), 'the phone +'); await inventory(app, ctx, 'phone-sheet', { hover: false }); };

export default screens;
