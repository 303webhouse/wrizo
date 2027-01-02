// FLUX'S TWO WORD ROWS BECOME ICONS (Nick, Dec 4: "icons before words ... every icon-only item names itself in a small pop-up on hover and on keyboard focus, and to a screen reader"; Fable, 8:32 pm: Flux's Board views were words where
// Machina and Arbor draw icons, and Flux's Shelf rows read "File" and "Trash" where the others draw icons).
//   VIEWS   [Flux Board] Live, Sequence, Spine, Trace and Stack are each an icon with no word drawn, reachable by a pointer, named to a screen reader
//   NAME    ...the view's name comes out under its icon while a pointer or the keyboard's focus rests on it, taking no press and moving nothing; the Stack too
//   PRESS   ...a press still switches the view, the Stack included
//   SHELF   [Flux Shelf] a row's two acts are icons, named to a screen reader; a name pops up on hover and on keyboard focus; File still opens the Add to sheet
//   OTHERS  [Machina Shelf] its rows are as they were
// Frames: view-strip and shelf-row, Flux, both page tones. Run (from apps/desktop): node scripts/harness/flux-icons-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
// SUPERSEDED (FIX, Dec 25: the menu review's piece E, one list - Nick's yes; the brief: "The ⋯ on every row"): the Shelf row's File and Trash icons are lines of its ⋯ in the list. Each old line is kept
// verbatim (//>) with its successor.
import { rowMenu, pick, shutMenu } from './one-list/doors.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'flux-icons');
fs.mkdirSync(FRAMES, { recursive: true });

let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };

const VIEW = '.reorg-top .show-as button';
// PARKED (Fable, Dec 24, L115: the Web is a view, between Trace and Stack): //> const NAMES = ['Live', 'Sequence', 'Spine', 'Trace', 'Stack'];
const NAMES = ['Live', 'Sequence', 'Spine', 'Trace', 'Web', 'Stack'];
const READ = (sel) => `(() => [...document.querySelectorAll('${sel}')].map((b) => { const r = b.getBoundingClientRect(); const svg = b.querySelector('svg'); const sr = svg && getComputedStyle(svg).display !== 'none' ? svg.getBoundingClientRect() : null; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { name: b.getAttribute('aria-label') || '', words: (b.innerText || '').trim(), icon: !!sr && sr.width >= 10 && sr.height >= 10, title: b.getAttribute('title'), on: b.getAttribute('aria-pressed') === 'true',
    x: Math.round(r.left), w: Math.round(r.width), cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), bottom: Math.round(r.bottom), seen: !!hit && (hit === b || b.contains(hit)) }; }))()`;
// the small pop-up that is not the rail's own
const TIP = `(() => { const t = [...document.querySelectorAll('.wz-rail-tip')].find((e) => !e.hasAttribute('data-rail-tip')); if (!t) return null; const r = t.getBoundingClientRect(); const s = getComputedStyle(t);
  return { text: t.textContent.trim(), left: r.left, right: r.right, top: r.top, mid: r.left + r.width / 2, vw: window.innerWidth, press: s.pointerEvents, shown: s.visibility !== 'hidden' && s.display !== 'none' && r.width > 10 }; })()`;
const places = (s) => J((s || []).map((b) => [b.x, b.w]));
const iconed = (list, names) => Array.isArray(list) && list.length === names.length && list.every((b, i) => b.icon && !b.words && b.seen && b.name === names[i]);
const named = (tip, b, text) => !!tip && tip.shown && tip.text === text && tip.top >= b.bottom - 1 && Math.abs(tip.mid - b.cx) <= 3 && tip.left >= 0 && tip.right <= tip.vw && tip.press === 'none';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const move = async (x, y) => { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' }); await sleep(400); };
  const click = async (x, y) => { await move(x, y); for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, pointerType: 'mouse' }); await sleep(800); };
  const press = async (key, code, vk) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await sleep(500); };
  const shot = async (name) => fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoCreateProject", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const mill = W.wrizoCreateProject('The Mill');
    W.wrizoCreateJournalPage({ id: 'fi-board', text: 'Chapters', pageType: 'board', projectId: mill.id, origin: 'project', source: 'page', createdAt: '2026-04-02T00:00:00.000Z',
      boxes: [{ id: 'b1', kind: 'text', x: 0.05, y: 0.06, w: 0.2, h: 0.105, z: 1, text: 'First', seq: 1 }, { id: 'b2', kind: 'text', x: 0.4, y: 0.2, w: 0.2, h: 0.105, z: 1, text: 'Second', seq: 2 }] });
    W.wrizoCreateJournalPage({ id: 'fi-loose', text: 'A loose page about the river', createdAt: '2026-04-03T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);

  const open = async (theme, id, sel, tone) => {
    await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`);
    await app.reload();
    await app.waitFor(`!!document.querySelector('${sel}')`, { label: `${id} (${theme})`, timeout: 20000 }).catch(() => {});
    // [Dec 5] the tone is set the app's own way: writing data-page alone left the Board's drawing layer (it reads the saved tone) on the light ground
    if (tone) await ev(`window.wrizoThemePrefs.set({ page: '${tone}' }); null`);
    await sleep(1200);
    await move(683, 600);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    ok(`THEME the ${id} page wears ${theme}`, worn === theme, worn);
    if (tone) { const toned = await ev("[document.documentElement.getAttribute('data-page'), window.wrizoThemePrefs.get().page]"); ok(`TONE the ${id} page is in the ${tone} page tone its frame is named for`, toned[0] === tone && toned[1] === tone, toned); }
  };

  // ---- the Board's views ----
  await open('flux', 'fi-board', VIEW, 'dark');
  const rest = await ev(READ(VIEW));
  await shot('view-strip-dark');
  //> ok('VIEWS [Flux] Live, Sequence, Spine, Trace and Stack are icons with no word drawn, reachable and named', iconed(rest, NAMES), rest);
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> ok('VIEWS [Flux] Live, Sequence, Spine, Trace, Web and Stack are icons with no word drawn, reachable and named', iconed(rest, NAMES), rest);
  // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
  //> ok('VIEWS [successor] [Flux] the views are words, Cards, Storyboard and More, each seen and reached (More holds the rest)', J(rest.map((b) => b.words)) === J(['Cards', 'Storyboard', 'More']) && rest.every((b) => b.seen), rest);
  ok('VIEWS [successor] [Flux] the views are words, Board, Storyboard and More, each seen and reached (More holds the rest)', J(rest.map((b) => b.words)) === J(['Board', 'Storyboard', 'More']) && rest.every((b) => b.seen), rest);
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> ok('VIEWS mutant: a word still drawn turns it red', !iconed(rest.map((b, i) => (i === 2 ? { ...b, words: 'SPINE' } : b)), NAMES), rest);
  // SUCCESSOR (FIX, Jan 1: L137 calls the Cards view Board). The old line:
  //> ok('VIEWS mutant: a word gone turns it red', J(rest.map((b, i) => (i === 1 ? '' : b.words))) !== J(['Cards', 'Storyboard', 'More']), rest);
  ok('VIEWS mutant: a word gone turns it red', J(rest.map((b, i) => (i === 1 ? '' : b.words))) !== J(['Board', 'Storyboard', 'More']), rest);
  const hovers = [];
  for (let i = 0; i < rest.length; i += 1) {
    await move(rest[i].cx, rest[i].cy);
    const tip = await ev(TIP); const now = await ev(READ(VIEW));
    if (i === 2) await shot('view-strip-hover-dark');
    hovers.push({ name: rest[i].name, tip: tip && tip.text, ok: named(tip, rest[i], rest[i].name) && places(now) === places(rest) && !rest[i].title });
    await move(683, 600);
  }
  //> ok('NAME [Flux] each view\'s name comes out under its icon on hover, takes no press, moves nothing; no second native pop-up', hovers.length === 5 && hovers.every((h) => h.ok), hovers);   // PARKED (Fable, Dec 24, L115: six views now, the Web among them)
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> ok('NAME [Flux] each view\'s name comes out under its icon on hover, takes no press, moves nothing; no second native pop-up', hovers.length === 6 && hovers.every((h) => h.ok), hovers);
  ok('NAME [successor] [Flux] the names are the words, so no pop-up comes and nothing moves', hovers.length === 3 && hovers.every((h) => h.tip === null) && places(await ev(READ(VIEW))) === places(rest), hovers);
  ok('NAME [Flux] the pop-up leaves with the pointer', (await ev(TIP)) === null, await ev(TIP));
  await ev(`document.querySelector('${VIEW}').focus(); null`);
  const keyed = [];
  for (let i = 1; i < rest.length; i += 1) {
    await press('Tab', 'Tab', 9);
    const held = await ev("(() => { const a = document.activeElement; return a && a.closest('.show-as') ? a.getAttribute('aria-label') : null; })()");
    const tip = await ev(TIP);
    keyed.push({ held, tip: tip && tip.text, ok: held === rest[i].name && named(tip, rest[i], held) });
  }
  //> ok('NAME [Flux] with the keyboard\'s focus on a view its name is in the pop-up, the Stack too', keyed.length === 4 && keyed.every((k) => k.ok), keyed);   // PARKED (Fable, Dec 24, L115: six views now, the Web among them)
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> ok('NAME [Flux] with the keyboard\'s focus on a view its name is in the pop-up, the Stack too', keyed.length === 5 && keyed.every((k) => k.ok), keyed);
  ok('NAME [successor] [Flux] the keyboard\'s focus on a word brings no pop-up either', keyed.length === 2 && keyed.every((k) => k.tip === null), keyed);
  await ev('document.activeElement && document.activeElement.blur(); null');
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More): the Stack and the Spine are pressed under More, verbatim:
  //> await click(rest[4].cx, rest[4].cy);
  const at = (sel) => ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: b.getAttribute('aria-pressed') === 'true' }; })()`);
  const openMore = async () => { if (await ev("!!document.querySelector('[data-board-more-menu]')")) return; const m = await at('.reorg-top [data-board-more]'); if (m) await click(m.x, m.y); await sleep(500); };
  const viaMore = async (sel) => { await openMore(); const b = await at(sel); if (b) await click(b.x, b.y); await sleep(900); return b; };
  await viaMore('[data-flux3-stack-tab]');
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> const stacked = await ev(READ(VIEW));
  await openMore(); console.log('MORE ' + JSON.stringify(await ev("[...document.querySelectorAll('[data-board-more-menu] button')].map((b) => [b.getAttribute('data-view'), b.getAttribute('aria-label'), b.textContent.trim(), b.hasAttribute('data-flux3-stack-tab')])"))); const stacked = await at('[data-flux3-stack-tab]');
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> await click(rest[2].cx, rest[2].cy);
  await viaMore('[data-board-more-menu] [data-view="outline"]');
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> const spined = await ev(READ(VIEW));
  const spined = await ev("document.querySelector('[data-board-projection]')?.getAttribute('data-board-projection') ?? null");
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> ok('PRESS [Flux] a press on the Stack turns it on, and a press on Spine switches to it', !!stacked[4] && stacked[4].on && !!spined[2] && spined[2].on && !spined[4].on, { stacked: stacked.filter((b) => b.on).map((b) => b.name), spined: spined.filter((b) => b.on).map((b) => b.name) });
  ok('PRESS [successor] [Flux] under More a press on the Stack turns it on, and a press on the Outline switches to it', !!stacked && stacked.on && spined === 'outline', { stacked, spined });
  // SUCCESSOR (VISUAL-B, Dec 26; L120's table and piece H: a Board's views are words in the top row, the rest under More), verbatim:
  //> await click(rest[0].cx, rest[0].cy);
  await click(rest[0].cx, rest[0].cy); await sleep(600);
  await open('flux', 'fi-board', VIEW, 'light');
  await shot('view-strip-light');

  // ---- the Shelf's rows ----
  //> const ACTS = '.wz-reorg-unfiled-row[data-entry-id="fi-loose"] :is([data-unfiled-file], [data-unfiled-trash])';
  //> const shelf = async (theme, tone) => {
  //>   await open(theme, 'fi-board', '[data-reorg-rail] [data-category="reorg-unfiled"]', tone);
  //>   await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-unfiled\"]').click(); null");
  //>   await app.waitFor(`!!document.querySelector('${ACTS}')`, { label: `the Shelf (${theme})`, timeout: 10000 }).catch(() => {});
  //>   await sleep(900);
  //>   const list = await ev(READ(ACTS));
  //>   if (list.length) await move(list[0].cx - 60, list[0].cy);
  //>   await sleep(300);
  //>   return ev(READ(ACTS));
  //> };
  //> const rows = await shelf('flux', 'dark');
  //> await shot('shelf-row-dark');
  //> const WANT = rows.map((b) => b.name);
  //> ok('SHELF [Flux] a row\'s two acts are icons with no word drawn, reachable, named with the page\'s title', rows.length === 2 && iconed(rows, WANT) && WANT.every((n) => n.includes('A loose page')), rows);
  //> const tips = [];
  //> for (let i = 0; i < rows.length; i += 1) {
  //>   await move(rows[i].cx, rows[i].cy);
  //>   const tip = await ev(TIP);
  //>   if (i === 0) await shot('shelf-row-hover-dark');
  //>   tips.push({ tip: tip && tip.text, ok: named(tip, rows[i], ['File', 'Trash'][i]) && !rows[i].title });
  //>   await move(683, 600);
  //> }
  //> ok('SHELF [Flux] on hover the name comes out under each icon: File, Trash', tips.length === 2 && tips.every((t) => t.ok) && (await ev(TIP)) === null, tips);
  //> await ev(`document.querySelector('${ACTS}').focus(); null`);
  //> await press('Tab', 'Tab', 9);
  //> await press('Tab', 'Tab', 9);
  //> await ev(`document.querySelector('${ACTS}').focus(); null`);
  //> await press('Tab', 'Tab', 9);
  //> const heldTrash = await ev("document.activeElement && document.activeElement.hasAttribute('data-unfiled-trash')");
  //> const keyTip = await ev(TIP);
  //> ok('SHELF [Flux] with the keyboard\'s focus on an act its name is in the pop-up', heldTrash === true && !!keyTip && keyTip.text === 'Trash', { heldTrash, keyTip });
  //> await ev('document.activeElement && document.activeElement.blur(); null');
  //> await click(rows[0].cx, rows[0].cy);
  //> const sheet = await ev("(() => !!document.querySelector('[role=\"dialog\"]'))()");
  //> ok('SHELF [Flux] a press on File opens the Add to sheet, and no pop-up is left behind', sheet === true && (await ev(TIP)) === null, { sheet });
  //> await press('Escape', 'Escape', 27);
  //> const light = await shelf('flux', 'light');
  //> await shot('shelf-row-light');
  //> ok('SHELF [Flux, light page] the same two icons', light.length === 2 && iconed(light, WANT), light);

  //> const machina = await shelf('machina');
  //> // SUPERSEDED (Fable, Dec 5, 12:53 am: "Machina's and Arbor's Shelf icons: yes, the same pop-up there"). The line as it stood, verbatim:
  //> // ok('OTHERS [Machina] its Shelf rows are as they were: two icons, each with its own native name', machina.length === 2 && machina.every((b) => b.icon && !b.words && !!b.title), machina);
  //> ok('OTHERS [successor] [Machina] its Shelf rows are two icons, named, with no second native pop-up (shelf-popup-dec5.mjs reads the one they have)', machina.length === 2 && machina.every((b) => b.icon && !b.words && !!b.name && !b.title), machina);
  const shelf = async (theme, tone) => {
    await open(theme, 'fi-board', '[data-reorg-rail] [data-category="reorg-unfiled"]', tone);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-unfiled\"]').click(); null");
    await app.waitFor("!!document.querySelector('[data-onelist] [data-entry-id=\"fi-loose\"]')", { label: `the Shelf (${theme})`, timeout: 10000 }).catch(() => {});
    await sleep(900);
    await rowMenu(app, 'fi-loose');
    const words = await ev("[...document.querySelectorAll('.wz-ctx .wz-ctx-item')].map((b) => b.textContent.trim())");
    return words;
  };
  const rows = await shelf('flux', 'dark');
  await shot('shelf-row-dark');
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('SHELF [successor] [Flux] a Shelf row\'s ⋯ holds Add to a Project… and Trash', rows.includes('Add to a Project…') && rows.includes('Trash'), rows);
  ok('SHELF [successor] [Flux] a Shelf row\'s ⋯ holds Add to a Project… and Trash', rows.includes('Add to Project…') && rows.includes('Trash'), rows);
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> await pick(app, '/^Add to a Project…$/'); await sleep(500);
  await pick(app, '/^Add to Project…$/'); await sleep(500);
  // SUPERSEDED (Fable, Dec 26: the one window that adds, moves and copies, reorg/PageActDialog.tsx, in place of the old Add to sheet), verbatim:
  //> const sheet = await ev("(() => !!document.querySelector('[role=\"dialog\"]'))()");
  //> ok('SHELF [successor] [Flux] Add to a Project… opens the Add to sheet', sheet === true, { sheet });
  const sheet = await ev("(() => !!document.querySelector('[data-page-act-dialog=\"add\"]'))()");
  ok('SHELF [successor 2] [Flux] Add to a Project… opens the one window', sheet === true, { sheet });
  await press('Escape', 'Escape', 27);
  const light = await shelf('flux', 'light');
  await shot('shelf-row-light');
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('SHELF [successor] [Flux, light page] the same two lines', light.includes('Add to a Project…') && light.includes('Trash'), light);
  ok('SHELF [successor] [Flux, light page] the same two lines', light.includes('Add to Project…') && light.includes('Trash'), light);
  await shutMenu(app);
  const machina = await shelf('machina');
  // SUCCESSOR (Fable, Jan 1, 2027: no "a" in the app's menus; Nick, 12:05 am). The old line, verbatim:
  //> ok('OTHERS [successor] [Machina] the same list on its Shelf rows', machina.includes('Add to a Project…') && machina.includes('Trash'), machina);
  ok('OTHERS [successor] [Machina] the same list on its Shelf rows', machina.includes('Add to Project…') && machina.includes('Trash'), machina);
  await shutMenu(app);
});

console.log(`\nFLUX-ICONS-DEC4 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails ? 1 : 0);
