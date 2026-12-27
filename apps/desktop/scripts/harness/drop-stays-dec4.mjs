// AN OUTSIDE DROP NEVER LEAVES WRIZO (Fable, Dec 4, 12:53 am: "an outside link or file dropped anywhere in Wrizo must never make the browser leave the app. Show it leaving
// today, then stop it on every screen. No data in it."; src/store/dropGuard.ts).
//
// WHAT THIS BROWSER CANNOT SHOW, found out first (a one-off probe, Dec 4): driven by the DevTools protocol it never opens a dropped link or file, not even on a blank page with
// no listener at all. So "she did not leave" would pass with no guard, and is not what is asked here. What is asked is the thing that stops a browser opening it:
//   HELD-<where>-<what>  over a spot that takes no words, the dragover ends cancelled with dropEffect "none" and no drop follows; over a field, a file's drop happens and
//                        ends cancelled (so does a link on a Page's words, by the wall). Either way nothing is left for the browser to do with it. (Also: the same document,
//                        at the same address.)
//   LAND   words dropped into the Import field still land there (a field's own drop is not taken from her).
//   WALL   a link dropped on the Page's words is still refused: the words are unchanged.
//   OWN    a drag of Wrizo's own is not looked at: over a spot that takes nothing, its dragover is left uncancelled.
// Each drag is the browser's own (CDP Input.dispatchDragEvent, no event made in the page), at a spot first shown to be what a pointer would reach there. The
// readings are taken by a listener added after the app's, so they are how the event ENDS.
//
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/drop-stays-dec4.mjs
import { fileURLToPath } from 'node:url';

Object.assign(process.env, { WS_PLACE: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });   // the live defaults
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const FILE = fileURLToPath(new URL('../../index.html', import.meta.url));   // a file every checkout has; nothing is written for this check
let origin = '';
let importAt = '';   // the Import page of a Binder (its paste field)

async function seed(app) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 });
  await app.evalJs(`(() => { const W = window;
    W.wrizoCreateJournalPage({ id: 'dp-1', text: 'The rain had not stopped.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoCreateJournalPage({ id: 'db-1', text: 'Plot', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose', pageType: 'board',
      boxes: [{ id: 'db-k1', kind: 'text', x: 0.05, y: 0.05, w: 0.24, h: 0.12, z: 1, text: 'The mill floods' }] });
    window.__dropBinder = W.wrizoCreateProject('The Mill').id;
    W.wrizoFlushNow(); return true; })()`);
  importAt = `#/project/${await app.evalJs('window.__dropBinder')}/import`;
  await sleep(400);
  origin = await app.evalJs('location.origin');
}

/** Back to a screen of Wrizo, from anywhere (a drop that left is followed by a full load). */
async function at(app, hash, ready) {
  await app.emulateDpr(1, 1366, 768);
  await app.goto(hash);
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: `Wrizo (${hash})`, timeout: 30000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await app.waitFor(`!!document.querySelector(${q(ready)})`, { label: `${ready} on ${hash}`, timeout: 20000 }).catch(() => {});
  await sleep(900);
}

/** The middle of the first drawn match, and whether a pointer there reaches it; `inField`: whether what is reached takes typed words. */
const spot = (app, sel) => app.evalJs(`(() => { const el = [...document.querySelectorAll(${q(sel)})].find((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  if (!el) return { reached: false, why: 'not drawn' };
  const r = el.getBoundingClientRect(); const x = Math.round(Math.max(r.left, 0) + Math.min(r.width, innerWidth - Math.max(r.left, 0)) / 2), y = Math.round(Math.max(r.top, 0) + Math.min(r.height, innerHeight - Math.max(r.top, 0)) / 2);
  const hit = document.elementFromPoint(x, y);
  return { x, y, reached: !!hit && (el === hit || el.contains(hit)), inField: !!hit && (hit.isContentEditable || !!hit.closest('textarea, input')), hit: hit ? hit.tagName + '.' + String(hit.className).split(' ')[0] : null }; })()`);

const link = () => ({ items: [{ mimeType: 'text/uri-list', data: `${origin}/dropped-outside` }, { mimeType: 'text/plain', data: `${origin}/dropped-outside` }], dragOperationsMask: 19 });
const address = () => ({ items: [{ mimeType: 'text/plain', data: `${origin}/dropped-outside` }], dragOperationsMask: 19 });
const file = () => ({ items: [], files: [FILE], dragOperationsMask: 19 });

async function drag(app, p, data) {
  for (const type of ['dragEnter', 'dragOver', 'dragOver', 'drop']) await app.cdp('Input.dispatchDragEvent', { type, x: p.x, y: p.y, data });
}

// PARKED, NOT DELETED (Fable, Dec 24: from L111 the Page itself takes a dropped file and answers it with one line, store/figurePlace.ts, and stops the event there; the window's own listener never hears it). The line as it stood, verbatim:
//> const LISTEN = "if (!window.__dropLog) { window.__dropLog = []; for (const t of ['dragover', 'drop']) addEventListener(t, (e) => window.__dropLog.push([t, e.defaultPrevented, e.dataTransfer?.dropEffect ?? null, [...(e.dataTransfer?.types ?? [])].join(' ')])); } window.__dropLog.length = 0; null";
// Live successor: a drop is caught on its way down and read once it has ended, so it is seen wherever a part of Wrizo stopped it. The dragover is read as before.
const LISTEN = "if (!window.__dropLog) { window.__dropLog = []; const row = (e) => [e.type, e.defaultPrevented, e.dataTransfer?.dropEffect ?? null, [...(e.dataTransfer?.types ?? [])].join(' ')]; addEventListener('dragover', (e) => window.__dropLog.push(row(e))); addEventListener('drop', (e) => { const was = row(e); setTimeout(() => window.__dropLog.push([was[0], e.defaultPrevented, was[2], was[3]]), 0); }, true); } window.__dropLog.length = 0; null";

/** Drop it, and say how the browser's own events ended there. */
async function held(app, name, where, p, data) {
  if (!p?.reached) { ok(name, false, { where, spot: p }); return; }
  await app.evalJs(LISTEN);
  const before = await app.evalJs("window.__stayMark = 'here'; location.href");
  await drag(app, p, data);
  await sleep(900);
  const after = await app.evalJs("({ href: location.href, mark: window.__stayMark ?? null, log: window.__dropLog ?? [] })").catch((e) => ({ href: String(e && e.message), mark: null, log: [] }));
  const overs = after.log.filter((l) => l[0] === 'dragover'), drops = after.log.filter((l) => l[0] === 'drop'), last = overs[overs.length - 1];
  const refused = !!last && last[1] === true && last[2] === 'none' && drops.length === 0;
  const cancelled = p.inField && drops.length === 1 && drops[0][1] === true;
  ok(name, after.mark === 'here' && after.href === before && (p.inField ? cancelled : refused), { where, inField: p.inField, lastDragover: last ?? null, drops, sameDocument: after.mark === 'here', hit: p.hit });
}

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  await seed(app);

  const SCREENS = [
    ['HOME', '#/', '.wz-arrival', '.wz-arrival', ['link', 'file', 'address']],
    ['RAIL', '#/page/dp-1', '.forward-only-editor', '[data-reorg-rail], .desk-rail, .desk-frame-strip', ['link', 'file', 'address']],
    ['PAGE', '#/page/dp-1', '.forward-only-editor', '.forward-only-editor', ['link', 'file']],
    ['BOARD', '#/page/db-1', '.board-canvas', '.board-canvas', ['link', 'file', 'address']],
    // PARKED 2026-12-17 (INK, Notes slice 2: /journal is the Notes home in the redesign, a list of notes with no canvas). The line as it stood, verbatim; live successor below:
    //>    ['JOURNAL', '#/journal', '.board-canvas', '.board-canvas', ['link', 'file']],
    ['JOURNAL', '#/journal', '[data-notes-home]', '[data-notes-home]', ['link', 'file']],
    // SUPERSEDED (EXPORT, Dec 27: Import is a window over the place she is in, so the first field on the screen may be that place's, under it; the field meant is the window's own). As it stood:
    //> ['IMPORT', importAt, 'textarea', 'textarea', ['file']],
    ['IMPORT', importAt, '[data-import-window] .import-textarea', '[data-import-window] .import-textarea', ['file']],
  ];
  const KINDS = { link, file, address };
  for (const [name, hash, ready, sel, kinds] of SCREENS) {
    for (const kind of kinds) {
      await at(app, hash, ready);
      // PARKED 2026-12-04 (Fable, Dec 4, 11:12 am: a Board's canvas takes a dropped picture, and says so to any other file). For HELD-BOARD-file the line below, as it stood, expected the guard to refuse it:
      // //   await held(app, `HELD-${name}-${kind} an outside ${kind === 'address' ? 'address as plain words' : kind} dropped there is left nothing to open it`, hash, await spot(app, sel), KINDS[kind]());
      // Live successor: the same line, told that over the Board's canvas a file's drop happens and ends cancelled (the Board's own handler), as it does over a field.
      const p = await spot(app, sel);
      // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
      //> if (name === 'BOARD' && kind === 'file') p.inField = true;
      // PARKED 2026-12-17 (INK, Notes slice 2: the Notes home has no canvas to take a file). The line as it stood, verbatim; live successor below:
      //> if ((name === 'BOARD' || name === 'JOURNAL') && kind === 'file') p.inField = true;   // /journal is the Notes Board: its canvas takes the drop, as any Board's does
      // PARKED 2026-12-24 (MOBILE-B; Fable, Dec 24, 1:06 am: a Board takes a dropped link as a Card, and says why it won't take words). The line as it stood, verbatim; live successor below:
      //> if (name === 'BOARD' && kind === 'file') p.inField = true;   // the Notes home takes no drop, so a file dropped there is refused like any other spot that takes none
      if (name === 'BOARD') p.inField = true;   // over the Board's canvas a drop of any of the three happens and ends cancelled (the Board's own handler)
      await held(app, `HELD-${name}-${kind} an outside ${kind === 'address' ? 'address as plain words' : kind} dropped there is left nothing to open it`, hash, p, KINDS[kind]());
    }
  }

  // the phone's companion (/m/), its own bundle
  for (const [kind, make] of [['link', link], ['file', file]]) {
    await app.emulateDpr(1, 390, 800);
    await app.cdp('Page.navigate', { url: `${origin}/m/index.html` });
    await app.waitFor("!!document.querySelector('#root > *')", { label: 'the companion', timeout: 30000 }).catch(() => {});
    await sleep(1200);
    await held(app, `HELD-PHONE-${kind} an outside ${kind} dropped on the phone's companion is left nothing to open it`, '/m/', await spot(app, '#root'), make());
  }

  // a field keeps its own drop
  await at(app, importAt, 'textarea');
  const field = await spot(app, 'textarea');
  await app.evalJs("window.__stayMark = 'here'; null");
  if (field.reached) await drag(app, field, { items: [{ mimeType: 'text/plain', data: 'the river at the second stair' }], dragOperationsMask: 19 });
  await sleep(900);
  const landed = await app.evalJs("({ value: document.querySelector('textarea')?.value ?? null, mark: window.__stayMark ?? null })");
  ok('LAND words dropped into the Import field still land there', field.reached && field.inField && landed.mark === 'here' && String(landed.value).includes('the river at the second stair'), { field, landed });
  // (EXPORT, Dec 27: Import is one window over the place she is in, so it is closed before going on)
  await app.evalJs("document.querySelector('[data-import-window] [data-file-close]')?.click(); null");

  await at(app, '#/page/dp-1', '.forward-only-editor');
  const words = await spot(app, '.forward-only-editor');
  const was = await app.evalJs("document.querySelector('.forward-only-editor')?.textContent ?? null");
  if (words.reached) await drag(app, words, link());
  await sleep(900);
  const now = await app.evalJs("document.querySelector('.forward-only-editor')?.textContent ?? null");
  ok("WALL a link dropped on the Page's words is still refused: the words are unchanged", words.reached && words.inField && typeof was === 'string' && was.includes('The rain') && now === was, { words, was, now });

  // Wrizo's own drags carry their own kinds: over something that takes nothing, the guard leaves them as they were
  await at(app, '#/page/dp-1', '.forward-only-editor');
  const bare = await spot(app, '[data-reorg-rail], .desk-rail, .desk-frame-strip');
  await app.evalJs(LISTEN);
  if (bare.reached) await drag(app, bare, { items: [{ mimeType: 'application/x-wz-own-check', data: '1' }], dragOperationsMask: 19 });
  await sleep(900);
  const own = await app.evalJs("window.__dropLog.filter((l) => l[0] === 'dragover').pop() ?? null");
  ok("OWN a drag of Wrizo's own kind is left alone over a spot that takes nothing", bare.reached && !bare.inField && !!own && own[1] === false && own[3].includes('application/x-wz-own-check'), { bare, own });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 1200)}`);
const EXPECTED = 19;   // 14 screen drops, 2 on the phone, LAND, WALL, OWN
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nDROP-STAYS VERIFY: PASS (${checks.length} checks)` : `\nDROP-STAYS VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
