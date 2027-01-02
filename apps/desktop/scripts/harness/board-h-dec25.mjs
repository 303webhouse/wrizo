// A BOARD (VISUAL-B; the menu build brief, piece H, and Fable's notes of Dec 25, 1:15 am, 1:58 am and 2:02 am). Machina.
//   H1  the tools stand on the left edge: Card, Line, Draw, Picture, A Page, a Preset; 46 square with a tip, 72 by 66 wearing their words when Rail Names is on; the icons 20
//   H2  a plain Board's views are words: Cards, Storyboard, More; More keeps Start Pages and Filter Cards, no kind box; its word is white when it is open
//   H3  a word stands only where the Board holds something for it: Family, Timeline, Map stand first; a Map's own strip is not doubled, the right edge stays
//   H4  Connect Page is off the top row, with no hole left; it is on the Board's right-click and under Bring In, and both open its list
//   H5  a press on the Card square makes a Card with her cursor in it; dragged, the Card lands where she lets go
//   H6  Line joins a chosen Card to the next one pressed, or two pressed after it; the line stays, thin
//   H7  Write This at the foot of an opened Card opens a Page to write on
//   H8  Filter Cards opens the filter; no funnel stands before she asks
//   H9  Draw takes up the pen; A Page opens the picker; Preset opens the presets; Picture has its file field
//   H10 a new Board opens with one Card and her cursor in it
//   H11 Line goes down by Esc; A Page shows her Pages by name and Esc shuts it
//   H12 Arbor and Flux: the same words, each once; Arbor's six tools green, Bring In blue, Feedback green; no word of Flux's own for Storyboard
//   H13 in Flux, a view chosen in the row leaves the Stack
//   H14 sent from a Page to draw, the Board comes with the pen and no Card over it
//   H15 in the Storyboard and the Outline a Card and a Preset are still added: those squares stand beside the view, clear of the rail and of her Cards
//   H16 with the pen in hand and a stroke drawn, the ink's Undo lies under nothing
//   C0  every page and control was reached
// Run: node scripts/harness/board-h-dec25.mjs (from apps/desktop; a box turn, or Actions)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_REORG: '1', WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (process.env.HARNESS_PARKED === '1') { console.log('BOARD-H-DEC25 PARKED: PASS (0 records)'); process.exit(0); }
const DESKTOP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const r = createRequire(path.join(DESKTOP, 'package.json')), { build } = createRequire(r.resolve('vite'))('esbuild');
const made = await build({ stdin: { contents: "export { hold, roll } from './studio/land/land';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const L = await import('data:text/javascript;base64,' + Buffer.from(made.outputFiles[0].text).toString('base64'));
const { withHarness } = await import('../runtime-verify.mjs');

const J = JSON.stringify, sleep = (ms) => new Promise((res) => setTimeout(res, ms)), AT = '2026-04-01T00:00:00.000Z';
const NAMES = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'H7', 'H8', 'H9', 'H10', 'H11', 'H12', 'H13', 'H14', 'H15', 'H16', 'C0'];
const checks = [], unreached = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');

const card = (id, text, x, y, extra = {}) => ({ id, kind: 'text', x, y, w: 0.18, h: 0.1, z: 1, text, updatedAt: AT, sizedByHand: true, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const meta = (extra) => ({ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, ...extra });
const PLAIN = [card('boat', 'The Ninth Boat', 0.08, 0.06), card('ledger', 'The Ledger', 0.34, 0.06), card('warden', 'The Warden', 0.6, 0.06), card('quay', 'The Quay', 0.2, 0.24)];
const PERSON = def('person', 'Person', [{ id: 'parent', name: 'Parent', type: 'link', to: 'person' }]);
const FAMILY = [PERSON, card('ma', 'Maren', 0.1, 0.06, { cardKind: 'person' }), card('jo', 'Jory', 0.4, 0.06, { cardKind: 'person', fields: { parent: { e: 'bh-family', b: 'ma' } } })];
const EVENTS = [def('event', 'Event', [{ id: 'when', name: 'When', type: 'text' }]), card('flood', 'The flood', 0.1, 0.06, { cardKind: 'event', fields: { when: '398' } })];
const MAP = [meta({ boardKind: 'map', land: { held: L.hold(L.roll('coast', 7)), at: AT } }), card('varn', 'Varn', 0.5, 0.2)];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, label, timeout = 9000) => { try { await app.waitFor(e, { label: label ?? e.slice(0, 60), timeout }); return true; } catch { unreached.push(label ?? e.slice(0, 80)); return false; } };
  const frame = async (name) => { if (!FRAMES) return; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const centre = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null; })()`);
  const at = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(350); };
  const press = async (sel, label) => { const c = await centre(sel); if (!c) { unreached.push(label ?? sel); return false; } await at(c.x, c.y); return true; };
  const right = async (x, y) => { await app.mouseMove(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1, pointerType: 'mouse' }); await sleep(450); };
  const twice = async (x, y) => { await app.mouseMove(x, y); for (let i = 1; i <= 2; i += 1) { for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: i, pointerType: 'mouse' }); await sleep(80); } await sleep(900); };
  const open = async (id) => { await ev("location.hash = '#/'; null"); await sleep(500); await ev(`location.hash = '#/page/${id}'; null`); /* from the desk, so nothing of the last Board stays open */ await soft(`!!document.querySelector('.board-canvas [data-box-id], [data-timeline-event]') && location.hash === '#/page/${id}'`, `the Board ${id}`); await sleep(1300); };
  const stored = async (id) => { await sleep(2400); await ev('window.wrizoFlushNow(); null'); await sleep(100); return ev(`window.wrizoStoredBoxes(${J(id)}).filter((b) => !b.deletedAt)`); };
  const words = () => ev("[...document.querySelectorAll('.wz-view-words:not(.wz-view-menu) > .show-as-btn')].map((b) => b.textContent.trim())");
  const esc = async () => { await app.key('Escape'); await sleep(300); };

  await app.emulateDpr(1, 1600, 900); await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1'); null");
  await app.reload();
  await soft("typeof window.wrizoCreateJournalPage === 'function'", 'the seams', 30000);
  await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('The Ninth Boat', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'bh-page', text: 'Low Water', projectId: set.id, source: 'page', origin: 'project', createdAt: ${J(AT)} });
    for (const [id, text, boxes] of ${J([['bh-plain', 'Ideas', [...PLAIN, { id: 'l0', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 2, connA: 'boat', connB: 'quay', updatedAt: AT }]], ['bh-family', 'Family', FAMILY], ['bh-events', 'Years', EVENTS], ['bh-map', 'The Coast', MAP]])}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', projectId: set.id, source: 'page', origin: 'project', createdAt: ${J(AT)}, boxes });
    window.wrizoFlushNow(); return true; })()`);
  await sleep(500);
  await open('bh-plain');
  if (!(await soft("!!document.querySelector('[data-board-strip]')", 'the strip', 6000))) { for (const name of NAMES) ok(`${name} no strip on this build`, false, await ev('location.hash')); return; }

  const sizes = () => ev(`[...document.querySelectorAll('[data-board-strip] [data-board-edge]')].map((b) => { const r = b.getBoundingClientRect(), s = b.querySelector('svg').getBoundingClientRect(); return { id: b.getAttribute('data-board-edge'), w: Math.round(r.width), h: Math.round(r.height), icon: Math.round(s.width), word: b.querySelector('span')?.textContent ?? '' }; })`);
  const bare = await sizes();
  const card0 = await centre('[data-board-edge="card"]'); if (card0) await app.mouseMove(card0.x, card0.y); await sleep(500);
  const tip = await ev("document.querySelector('.wz-rail-tip')?.textContent ?? ''");
  await ev("window.wrizoPrefs.set('railNames', { on: true }); null"); await sleep(800);
  const named = await sizes();
  await frame('board-h-names');
  await ev("window.wrizoPrefs.set('railNames', { on: false }); null"); await sleep(600);
  ok('H1 six tools on the left edge, 46 square with a tip, 72 by 66 with their words when Rail Names is on, icons 20',
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> J(bare.map((s) => s.id)) === J(['card', 'line', 'draw', 'picture', 'page', 'preset']) && bare.every((s) => s.w === 46 && s.h === 46 && s.icon === 20 && !s.word) && tip === 'Card' && named.every((s) => s.w === 72 && s.h === 66 && s.word), { bare, tip, named });
    J(bare.map((s) => s.id)) === J(['card', 'line', 'draw', 'picture', 'page', 'preset']) && bare.every((s) => s.w === 46 && s.h === 46 && s.icon === 20 && !s.word) && tip === 'Note' && named.every((s) => s.w === 72 && s.h === 66 && s.word), { bare, tip, named });

  const w2 = await words();
  await press('[data-board-more]', 'More');
  const inMore = await ev("[...(document.querySelector('[data-board-more-menu]')?.querySelectorAll('button') ?? [])].map((b) => b.textContent.trim())");
  const moreInk = await ev("(() => { const b = document.querySelector('[data-board-more]'); const d = document.createElement('i'); d.style.color = 'var(--text-hi)'; document.body.appendChild(d); const hi = getComputedStyle(d).color; d.remove(); return [getComputedStyle(b).color, hi]; })()");
  const chip = await ev("document.querySelectorAll('.wz-kind-chip').length");
  await frame('board-h-more'); await esc();
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
  //> ok('H2 a plain Board reads Cards, Storyboard, More; More keeps Start Pages and Filter Cards and no kind box, its word white', J(w2) === J(['Cards', 'Storyboard', 'More']) && inMore.includes('Start Pages') && inMore.includes('Filter Cards') && chip === 0 && moreInk[0] === moreInk[1], { w2, inMore, chip, moreInk });
  // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
  //> ok('H2 a plain Board reads Cards, Storyboard, More; More keeps Start Pages and Filter Cards and no kind box, its word white', J(w2) === J(['Cards', 'Storyboard', 'More']) && inMore.includes('Start Pages') && inMore.includes('Filter Notes') && chip === 0 && moreInk[0] === moreInk[1], { w2, inMore, chip, moreInk });
  ok('H2 a plain Board reads Board, Storyboard, More; More keeps Start Pages and Filter Cards and no kind box, its word white', J(w2) === J(['Board', 'Storyboard', 'More']) && inMore.includes('Start Pages') && inMore.includes('Filter Notes') && chip === 0 && moreInk[0] === moreInk[1], { w2, inMore, chip, moreInk });

  // H8 the filter, from More
  const before = await ev("!!document.querySelector('[data-filter-funnel]')");
  // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note, and a lane a row). The old line:
  //> await press('[data-board-more]', 'More again'); await press('[data-board-filter-door]', 'Filter Cards');
  await press('[data-board-more]', 'More again'); await press('[data-board-filter-door]', 'Filter Notes');
  const after = await ev("document.querySelector('.board-filter')?.getAttribute('data-open') ?? ''");
  ok('H8 Filter Cards opens the filter, and no funnel stands before she asks', !before && after === 'true', { before, after });
  await esc();

  // H4 Connect Page
  const hole = await ev(`(() => { const name = document.querySelector('[data-reorg-top="board"] [data-top-name="board"]'); if (!name) return null; let n = name.nextElementSibling; while (n && !n.getBoundingClientRect().width) n = n.nextElementSibling;
    const shown = [...document.querySelectorAll('[data-top-connect]')].filter((b) => getComputedStyle(b).visibility !== 'hidden' && b.getBoundingClientRect().width > 0).length; const last = name.querySelector('button, input') ?? name;
    return { shown, gap: n ? Math.round(n.getBoundingClientRect().left - last.getBoundingClientRect().right) : null, row: [...name.parentElement.children].map((c) => [c.className, Math.round(c.getBoundingClientRect().left), Math.round(c.getBoundingClientRect().width)]) }; })()`);
  const spot = await ev("(() => { const r = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: r.left + r.width * 0.75, y: r.top + r.height * 0.7 }; })()");
  await right(spot.x, spot.y);
  const rc = await ev("[...(document.querySelector('.wz-ctx')?.querySelectorAll('.wz-ctx-item') ?? [])].map((b) => b.textContent.trim())");
  await ev("[...document.querySelectorAll('.wz-ctx-item')].find((b) => b.textContent.trim() === 'Connect Page')?.click(); null"); await sleep(500);
  const listA = await ev("!!document.querySelector('[data-top-connect-list]')"); await esc();
  await press('[data-board-edge="bring"]', 'Bring In');
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: Import on a Board is a list, components/board/ImportHere.tsx: a press on one of her Pages there joins it to the Board; the row that opened a second window is gone). The old line, verbatim:
  //> await soft("!!document.querySelector('[data-bring-connect]')", 'the Bring In row');
  //> await press('[data-bring-connect]', 'Connect Page under Bring In');
  //> const listB = await ev("!!document.querySelector('[data-top-connect-list]')"); await esc(); await esc();
  const listB = await soft("!!document.querySelector('[data-import-here=\"page\"] .wz-imp-list')", 'her Pages under Import');
  await press('[data-board-edge="bring"]', 'Bring In, to shut'); await sleep(500);   // the lit square shuts its menu
  // SUCCESSOR (Fable, Dec 31; Nick, 5:41 pm: Import on a Board is a list, components/board/ImportHere.tsx: a press on one of her Pages there joins it to the Board; the row that opened a second window is gone). The old line, verbatim:
  //> ok('H4 Connect Page is off the top row, with no hole, on the right-click and under Bring In, and both open its list', !!hole && hole.shown === 0 && hole.gap !== null && hole.gap <= 16 && rc.includes('Connect Page') && listA && listB, { hole, rc, listA, listB });
  ok('H4 Connect Page is off the top row, with no hole, on the right-click, which opens its list, and Import has her Pages themselves', !!hole && hole.shown === 0 && hole.gap !== null && hole.gap <= 16 && rc.includes('Connect Page') && listA && listB, { hole, rc, listA, listB });

  // H5 a Card from the strip
  await open('bh-plain');
  const n0 = (await stored('bh-plain')).filter((b) => b.kind === 'text').length;
  await press('[data-board-edge="card"]', 'the Card square'); await sleep(700);
  const writing = await ev("document.activeElement?.classList?.contains('board-popup-editor') ?? false");
  await app.type('A new one'); await sleep(300); await press('.board-popup-close', 'close the Card');
  const drop = await ev(`(() => { const sq = document.querySelector('[data-board-edge="card"]'), wrap = document.querySelector('.board-canvas-wrap'), r = wrap.getBoundingClientRect(), x = r.left + r.width * 0.55, y = r.top + r.height * 0.6, dt = new DataTransfer();
    sq.dispatchEvent(new DragEvent('dragstart', { dataTransfer: dt, bubbles: true })); wrap.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true, clientX: x, clientY: y })); wrap.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true, clientX: x, clientY: y })); return { x, y, types: [...dt.types] }; })()`);
  await sleep(900);
  await app.type('Dropped here'); await sleep(300); await press('.board-popup-close', 'close the dropped Card');
  const after5 = await stored('bh-plain');
  const dropped = await ev(`(() => { const e = [...document.querySelectorAll('.board-canvas [data-box-id]')].find((b) => b.textContent.includes('Dropped here')); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) }; })()`);
  ok('H5 the Card square makes a Card with her cursor in it, and dragged it lands where she lets go', writing && after5.filter((b) => b.kind === 'text').length === n0 + 2 && !!dropped && Math.abs(dropped.x - drop.x) < 6 && Math.abs(dropped.y - drop.y) < 6, { writing, n0, dropped, drop });

  // H6 lines
  await open('bh-plain');
  const lines0 = (await stored('bh-plain')).filter((b) => b.kind === 'connection' && b.connA).length;
  await press('[data-box-id="ledger"]', 'choose a Card'); await press('[data-board-edge="line"]', 'Line'); await press('[data-box-id="quay"]', 'the second Card');
  await esc(); await esc();   /* Esc lets the chosen Card go: a click on the bare Board would make a Card */
  await press('[data-board-edge="line"]', 'Line again'); await press('[data-box-id="warden"]', 'the first of two'); await press('[data-box-id="quay"]', 'the second of two'); await esc();
  const lines = (await stored('bh-plain')).filter((b) => b.kind === 'connection' && b.connA);
  const thin = await ev("[...document.querySelectorAll('.wz-arrow .wz-arrow-line')].map((p) => [getComputedStyle(p).strokeWidth, getComputedStyle(p).opacity])");
  ok('H6 Line joins a chosen Card to the next pressed, or two pressed after it; the lines stay, thin', lines.length === lines0 + 2 && lines.some((l) => l.connA === 'ledger' && l.connB === 'quay') && lines.some((l) => l.connA === 'warden' && l.connB === 'quay') && thin.length === 3, { lines: lines.map((l) => [l.connA, l.connB]), thin });
  await frame('board-h-lines');

  // H9 the other squares
  await press('[data-board-edge="draw"]', 'Draw'); const pen = await ev("document.querySelector('[data-board-edge=\"draw\"]')?.getAttribute('aria-pressed')");
  await press('[data-board-edge="draw"]', 'Draw again'); await esc();
  await open('bh-plain');
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await press('[data-board-edge="page"]', 'A Page'); const picker = await ev("!!document.querySelector('[data-place-page]')"); const rows = await ev("[...document.querySelectorAll('[data-place-page] .board-dest-row')].map((b) => b.textContent.trim())"); await esc();
  await press('[data-board-edge="page"]', 'Page'); const picker = await ev("!!document.querySelector('[data-place-page]')"); const rows = await ev("[...document.querySelectorAll('[data-place-page] .board-dest-row')].map((b) => b.textContent.trim())"); await esc();
  const shutByEsc = !(await ev("!!document.querySelector('[data-place-page]')"));
  await open('bh-plain'); await press('[data-board-edge="line"]', 'Line, then Esc'); const armed = await ev("document.querySelector('[data-board-edge=\"line\"]')?.getAttribute('aria-pressed')"); await esc();
  const down = await ev("document.querySelector('[data-board-edge=\"line\"]')?.getAttribute('aria-pressed')");
  await open('bh-plain');
  // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
  //> await press('[data-board-edge="preset"]', 'Preset'); const wizard = await soft("!!document.querySelector('.deck-wizard-dialog')", 'the presets'); await esc();
  await press('[data-board-edge="preset"]', 'Preset'); const wizard = await soft("!!document.querySelector('[data-new-window][data-view=board]')", 'the presets'); await esc();
  const file = await ev("!!document.querySelector('input[type=\"file\"][accept=\"image/*\"]')");
  ok('H9 Draw takes the pen; A Page opens the picker; Preset opens the presets; Picture has its file field', pen === 'true' && picker && wizard && file, { pen, picker, wizard, file });
  // SUCCESSOR (Fable, Dec 30: a row in the small windows says beside a Page's name where it lives, Dec 27), verbatim:
  //> ok('H11 Line goes down by Esc; A Page shows her Pages by name and Esc shuts it', armed === 'true' && down === 'false' && shutByEsc && J(rows) === J(['The Ninth Boat']), { armed, down, shutByEsc, rows });
  // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
  //> ok('H11 [successor] Line goes down by Esc; A Page shows her Pages by name, each with its Project beside it, and Esc shuts it', armed === 'true' && down === 'false' && shutByEsc && rows.length === 1 && rows[0].startsWith('The Ninth Boat'), { armed, down, shutByEsc, rows });
  ok('H11 [successor] Line goes down by Esc; A Page shows her Pages by name, each with its Project beside it, and Esc shuts it', armed === 'true' && down === 'false' && shutByEsc && rows.length === 1 && rows[0].includes('The Ninth Boat'), { armed, down, shutByEsc, rows });

  // H7 Write This
  await open('bh-plain');
  const q = await centre('[data-box-id="ledger"]'); if (q) await twice(q.x, q.y);
  // SUCCESSOR (FIX, Jan 1: L137 keeps Write This under the note's ⋯ menu, as Expand). The old line:
  //> await soft("!!document.querySelector('[data-card-write]')", 'Write This'); await frame('board-h-card');
  await soft("!!document.querySelector('[data-note-more]')", 'the note\'s menu'); await frame('board-h-card');
  await press('[data-note-more]', 'the note\'s menu'); await sleep(400);
  await press('[data-card-write]', 'Write This'); await sleep(1200);
  const went = await ev('location.hash');
  // SUCCESSOR (FIX, Jan 1: the same). The old line:
  //> ok('H7 Write This at the foot of an opened Card opens a Page to write on', /#\/page\/new\b/.test(went) && went.includes('gc=ledger'), went);
  // SUCCESSOR (FIX, Jan 1): the Card opened here has words, so L137's Expand makes them the Page at once (only a note with none opens a blank one). The old line:
  //> ok('H7 Expand, in the menu of an empty dealt note, opens a Page to write on', /#\/page\/new\b/.test(went) && went.includes('gc=ledger'), went);
  const made = await ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); const id = location.hash.replace(/^#.page./, '').split('?')[0]; return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === id)?.text ?? null; })()");
  ok('H7 Expand, in a note\'s menu, makes its words a Page and opens it', !/page.new/.test(went) && /The Ledger/.test(made || ''), { went, made });

  // H3 words for what a Board holds
  await open('bh-family'); const fam = await words();
  await open('bh-events'); const evs = await words();
  await open('bh-map'); const mp = await words();
  const mapEdges = await ev("({ strip: !!document.querySelector('[data-board-strip]'), bring: !!document.querySelector('[data-board-edge=\"bring\"]') })");
  await frame('board-h-map');
  // SUPERSEDED (Fable, Dec 26: a Board's Timeline is a view of its own, her events along a line, so its canvas is Cards again; reorg/timeline/), verbatim:
  //> ok('H3 Family, Timeline and Map stand first where the Board holds them; a Map keeps its own strip and our right edge', fam[0] === 'Family' && evs[0] === 'Timeline' && !evs.includes('Cards') && mp[0] === 'Map' && !mp.includes('Cards') && !mapEdges.strip && mapEdges.bring, { fam, evs, mp, mapEdges });
  // SUCCESSOR (FIX, Jan 1: L137 names the view Board). The old line:
  //> ok('H3 [successor] Family, Timeline and Map stand first where the Board holds them, and beside the line her Cards; a Map keeps its own strip and our right edge', fam[0] === 'Family' && evs[0] === 'Timeline' && evs[1] === 'Cards' && mp[0] === 'Map' && !mp.includes('Cards') && !mapEdges.strip && mapEdges.bring, { fam, evs, mp, mapEdges });
  ok('H3 [successor] Family, Timeline and Map stand first where the Board holds them, and beside the line her Board; a Map keeps its own strip and our right edge', fam[0] === 'Family' && evs[0] === 'Timeline' && evs[1] === 'Board' && mp[0] === 'Map' && !mp.includes('Board') && !mapEdges.strip && mapEdges.bring, { fam, evs, mp, mapEdges });

  // H10 a new Board
  await ev(`window.wrizoCreateJournalPage({ id: 'bh-new', text: 'New One', pageType: 'board', source: 'page', origin: 'loose', createdAt: new Date().toISOString(), boxes: [] }); window.wrizoFlushNow(); location.hash = '#/page/bh-new'; null`);
  await soft("!!document.querySelector('.board-canvas [data-box-id]')", 'a Card on the new Board'); await sleep(700);
  const born = await ev("({ window: !!document.querySelector('.board-popup-editor'), chosen: document.querySelector('.board-canvas [data-box-id]')?.getAttribute('data-selected'), cards: document.querySelectorAll('.board-canvas [data-box-id]').length })");
  await frame('board-h-new');
  ok('H10 a new Board opens with one blank Card standing on it, chosen, and no window over it', !born.window && born.chosen === 'true' && born.cards === 1, born);
  const looks = {};
  for (const theme of ['plateau', 'flux']) {
    await ev(`window.wrizoTheme.set(${J(theme)}); null`);
    await sleep(1500);
    await open('bh-family');
    const front = await words();
    await press('[data-board-more]', `More in ${theme}`);
    const inside = await ev("[...(document.querySelector('[data-board-more-menu]')?.querySelectorAll('button') ?? [])].map((b) => b.textContent.trim())");
    await esc();
    const paint = await ev("[...document.querySelectorAll('[data-board-strip] [data-board-edge], .wz-edge-right [data-board-edge]')].map((b) => [b.getAttribute('data-board-edge'), getComputedStyle(b).backgroundColor])");
    looks[theme] = { front, inside, paint };
    await frame(`board-h-${theme}`);
  }
  const each = (x) => new Set(x).size === x.length;
  const p = looks.plateau, f = looks.flux, green = 'rgb(86, 99, 46)';
  ok('H12 Arbor and Flux: the same words, each once; Arbor’s six green, Bring In blue, Feedback green', !!p && !!f && each([...p.front, ...p.inside]) && each([...f.front, ...f.inside]) && f.front.includes('Storyboard') && J(p.front) === J(f.front)
    && p.paint.length >= 7 && p.paint.every(([id, c]) => (id === 'bring' ? c === 'rgb(127, 160, 188)' : c === green)), looks);
  await open('bh-family');   // still in Flux
  await press('[data-board-more]', 'More for the Stack'); await press('[data-flux3-stack-tab]', 'the Stack'); await sleep(900);
  const inStack = () => ev("!!document.querySelector('[data-flux3-stack]')");
  const stacked = await inStack();
  await press('.wz-view-words:not(.wz-view-menu) [data-view="open"]', 'Cards, the view she is in'); await sleep(900);
  const left = await inStack();
  ok('H13 in Flux a view chosen in the row leaves the Stack', stacked && !left, { stacked, left });
  await ev("window.wrizoTheme.set('machina'); null"); await sleep(1200);
  await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/bh-page'; null"); await sleep(1500);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await ev("window.wrizoOpenMenuAt('ink'); null"); await soft("!!document.querySelector('.wz-ink-door')", 'Draw on a Board'); await sleep(500);
  await ev("window.wrizoOpenMenuAt('ink'); null"); await soft("!!document.querySelector('.wz-ink-door')", 'Draw on Board'); await sleep(500);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await press('.wz-ink-door', 'Draw on a Board'); await sleep(2000);
  await press('.wz-ink-door', 'Draw on Board'); await sleep(2000);
  const drawn = await ev("({ hash: location.hash, popup: !!document.querySelector('.board-popup-backdrop'), pen: document.querySelector('[data-board-edge=\"draw\"]')?.getAttribute('aria-pressed') ?? null })");
  ok('H14 sent from a Page to draw, the Board comes with the pen and no Card over it', drawn.hash !== '#/page/bh-page' && !drawn.popup && drawn.pen === 'true', drawn);
  const beside = [];
  for (const view of ['storyboard', 'outline']) {
    await open('bh-plain');
    if (view === 'storyboard') await press('.wz-view-words:not(.wz-view-menu) [data-view="storyboard"]', 'Storyboard');
    else { await press('[data-board-more]', 'More for Outline'); await press('[data-board-more-menu] [data-view="outline"]', 'Outline'); }
    await sleep(900);
    const had = (await stored('bh-plain')).filter((b) => b.kind === 'text').length;
    const seat = await ev("(() => { const s = [...document.querySelectorAll('[data-board-strip] [data-board-edge]')], rail = document.querySelector('[data-reorg-rail]')?.getBoundingClientRect(), cards = [...document.querySelectorAll('[data-sb-card], [data-outline-row]')].map((c) => c.getBoundingClientRect()); const hit = (r) => { const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h; }; return { ids: s.map((b) => b.getAttribute('data-board-edge')), reached: s.every((b) => b.contains(hit(b.getBoundingClientRect()))), clearOfRail: !rail || s.every((b) => b.getBoundingClientRect().left >= rail.right - 1), clearOfCards: s.every((b) => { const r = b.getBoundingClientRect(); return !cards.some((c) => r.left < c.right - 1 && r.right > c.left + 1 && r.top < c.bottom - 1 && r.bottom > c.top + 1); }), cards: cards.length }; })()");
    await press('[data-board-edge="card"]', `Card in the ${view}`); await sleep(700);
    // SUCCESSOR (POLISH, Dec 25: a Card added from the Storyboard opens to be written in, so it is put away before the next square).
    await esc(); await sleep(500);
    const now = (await stored('bh-plain')).filter((b) => b.kind === 'text').length;
    await esc();   // a Card added here opens to be written in (Fable, Dec 25, 11:09): shut it before the next press
    // SUCCESSOR (VISUAL-B, Dec 26; presets-b/board-every, Fable, Dec 25, 7:49 am: a Board's Presets is New's own Every Preset; the picker's dialog is left for a preset's own questions), verbatim:
    //> await press('[data-board-edge="preset"]', `Preset in the ${view}`); const wizard = await soft("!!document.querySelector('.deck-wizard-dialog')", `the presets in the ${view}`); await esc();
    await press('[data-board-edge="preset"]', `Preset in the ${view}`); const wizard = await soft("!!document.querySelector('[data-new-window][data-view=board]')", `the presets in the ${view}`); await esc();
    await frame(`board-h-${view}-strip`);
    await press('.wz-view-words:not(.wz-view-menu) [data-view="open"]', 'back to Cards'); await sleep(600);   // the view is remembered: the next Board opens on its canvas again
    beside.push({ view, had, now, wizard, ...seat });
  }
  ok('H15 in the Storyboard and the Outline a Card and a Preset are still added, from squares clear of the rail and of her Cards', beside.length === 2 && beside.every((b) => J(b.ids) === J(['card', 'page', 'preset']) && b.now === b.had + 1 && b.wizard && b.reached && b.clearOfRail && b.clearOfCards && b.cards > 0), beside);
  await open('bh-plain'); await press('[data-board-edge="draw"]', 'the pen'); await sleep(900);
  const ground = await ev("(() => { const r = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); return { x: r.left + r.width * 0.45, y: r.top + r.height * 0.75 }; })()");
  await app.mouseMove(ground.x, ground.y); await app.mouseDown(ground.x, ground.y); for (let i = 1; i <= 8; i += 1) { await app.mouseMove(ground.x + 20 * i, ground.y + 4 * i); await sleep(30); } await app.mouseUp(ground.x + 160, ground.y + 32); await sleep(900);
  const undo = await ev("(() => { const e = document.querySelector('.wz-board-ink-sheet > .ink-undo'); if (!e) return null; const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { clear: !!h && (h === e || e.contains(h)), over: h ? String(h.className).slice(0, 40) : null, r: [Math.round(r.left), Math.round(r.top), Math.round(r.width)] }; })()");
  ok('H16 with the pen in hand and a stroke drawn, the ink\'s Undo lies under nothing', !!undo && undo.clear, undo);
  await frame('board-h-ink');
  ok('C0 every page and control was reached', unreached.length === 0, unreached);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
const passed = checks.filter((c) => c.pass).length, all = checks.length === NAMES.length;
console.log(passed === checks.length && all ? `\nBOARD-H-DEC25 VERIFY: PASS (${checks.length} checks)` : `\nBOARD-H-DEC25 VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
