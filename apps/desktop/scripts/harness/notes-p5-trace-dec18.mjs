// INK, Dec 18 (Fable, 12:52 am, item 2): TRACE OF P5 IN notes-popout-dec17. P5 read "1 new" once where "2 new" was seeded (the parked leg of run 50245363916) and passed on the next run on the same code. "Not a flake until it is traced." This file runs the P5 sequence over and over in one page and reads what each pass saw:
//   A  the sequence as P5 had it (a sleep after the panel is shut, a sleep after it is opened): counted, not asserted (it is the flake; run 50252480049 caught it, 2 and 5 of 12).
//   B  the sequence settled (wait for the panel to be gone before the stamp and the notes, wait for the panel to hold what the seam holds before the count is read) and the stamp a second in the past ("she last opened Notes a second ago"): every pass must read "2 new", and the count on screen must be the seam's own count.
// WHAT THE TRACE FOUND (run 50252480049): A reads "1 new" in 2 of 12 passes (default leg) and 5 of 12 (parked leg), the panel's count equal to the seam's own count each time, and a settle alone (B before this stamp) read "1 new" in 3 of 12. The panel is right. The stamp the check wrote (new Date()) and the first note's madeAt (new Date(), one CDP call later) fall in the same millisecond, and "new" is strictly later than the stamp (m > at). A check that stamps "now" and keeps a note a millisecond later cannot be counted on; the product's > is right (a person is not that fast). So the fix is the stamp, in the check only.
// What a settle is here: an observation, never a sleep (item141's law). Run on Actions:  node apps/desktop/scripts/harness/notes-p5-trace-dec18.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const EXPECTED = 4;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => app.evalJs(code);
const click = (app, sel) => js(app, `(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const there = (app, sel) => js(app, `!!document.querySelector(${JSON.stringify(sel)})`);
const text = (app, sel) => js(app, `(document.querySelector(${JSON.stringify(sel)})?.textContent || '').trim()`);
const key = async (app, k, code, vk, modifiers = 0) => {
  await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
  await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
};
const settle = async (app) => {
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
  await sleep(1400);
};
const PANEL = '.wz-cascade-panel[data-category="journal"]';
const rail = (app) => js(app, "(() => { const b = document.querySelector('[data-reorg-rail] [data-category=\"journal\"]'); if (b && !document.querySelector('" + PANEL + "')) b.click(); return !!b; })()").then(() => sleep(1000));
const shut = async (app) => { await js(app, "document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null"); await sleep(700); };
const rows = (app) => js(app, `[...document.querySelectorAll('${PANEL} [data-notes-row]')].map((r) => r.textContent)`);
const field = (app, words) => js(app, `(() => { const f = document.querySelector('${PANEL} [data-notes-search]'); if (!f) return false; f.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(f, ${JSON.stringify(words)}); f.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`).then(() => sleep(500));
const boxOpen = async (app) => { await app.waitFor("!!document.querySelector('[data-new-note] textarea')", { label: 'the box', timeout: 4000 }).catch(() => {}); await sleep(250); return there(app, '[data-new-note] textarea'); };
const boxShut = async (app) => { if (await there(app, '[data-new-note]')) { await click(app, '[data-new-note] [data-new-note-close]'); await sleep(300); } };
const picker = (app) => js(app, "(() => { const p = document.querySelector('.wz-tag-picker'); return p ? { rows: [...p.querySelectorAll('[data-tag-offer]')].map((r) => r.dataset.tagOffer + ':' + (r.querySelector('.wz-tag-count')?.textContent || '')), fresh: (p.querySelector('[data-tag-new]')?.textContent || '').replace(/\\s+/g, ' ').trim(), lit: [...p.querySelectorAll('[role=option]')].findIndex((r) => r.getAttribute('aria-selected') === 'true') } : null; })()");
const one = async (name, fn) => { try { await fn(); } catch (e) { ok(name, false, String((e && e.message) || e).slice(0, 400)); } };
const add = (app, words) => js(app, `window.wrizoNotes.add(${JSON.stringify(words)}); null`).then(() => sleep(300));

const PASSES = 12;
const PANELSEL = PANEL;
const seen = (app) => js(app, `(() => ({ header: (document.querySelector('${PANELSEL} [data-notes-new-count]')?.textContent || '').trim(), line: (document.querySelector('${PANELSEL} [data-notes-new-line]')?.textContent || '').trim(), panelRows: document.querySelectorAll('${PANELSEL} [data-notes-row]').length, stamp: localStorage.getItem('wrizo-notes-opened'), newer: window.wrizoNotes.list().filter((n) => (n.box.madeAt || n.box.updatedAt || '') > (localStorage.getItem('wrizo-notes-opened') || '9')).length, ties: window.wrizoNotes.list().filter((n) => (n.box.madeAt || n.box.updatedAt || '') === localStorage.getItem('wrizo-notes-opened')).length }))()`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-notes-journal-told','1'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await js(app, `(() => {
    const W = window;
    W.wrizoCreateDrawer('Salt Crown');
    W.wrizoCreateJournalPage({ id: 'po-a', text: 'Salt on his coat when he came in.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    W.wrizoFlushNow();
    return true;
  })()`);
  await js(app, "history.replaceState(null, '', '/?reorg=1#/page/po-a'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
  await settle(app);
  // her notes, as the app keeps them: three tags, one said twice
  await add(app, "Odren's coat: salt dried white. #odren #ch3");
  await add(app, 'The Warden was a diver once. #warden #odren');
  await add(app, 'Names for the Guild captains. #names');
  await add(app, 'Old Fen ringing, slow strokes. #old-fen');
  await js(app, "location.hash = '#/page/po-a'; null"); await sleep(1800);
  // A: as P5 had it
  const A = [];
  for (let i = 0; i < PASSES; i++) {
    await shut(app); await rail(app); await shut(app);
    const was = await there(app, PANEL);
    await js(app, "localStorage.setItem('wrizo-notes-opened', new Date().toISOString()); null");
    await add(app, `A${i}: a note after she last opened Notes.`);
    await add(app, `A${i}: and another.`);
    await rail(app);
    A.push({ i, was, ...(await seen(app)) });
  }
  const aBad = A.filter((r) => r.header !== '2 new');
  // A is the old sequence kept as evidence, not asserted: it reads "1 new" some passes (the stamp and a note in the same millisecond), which is the flake itself. What is asserted is its cause, below.
  ok(`A [as P5 had it, ${PASSES} passes]: the old sequence, counted (${aBad.length} of ${PASSES} read "1 new" on this run; informational)`, true, { bad: aBad.length });
  // B: settled
  const B = [];
  for (let i = 0; i < PASSES; i++) {
    await shut(app);
    await app.waitFor(`!document.querySelector('${PANEL}')`, { label: 'the panel gone', timeout: 8000 }).catch(() => {});
    await js(app, "localStorage.setItem('wrizo-notes-opened', new Date(Date.now() - 1000).toISOString()); null");
    await add(app, `B${i}: a note after she last opened Notes.`);
    await add(app, `B${i}: and another.`);
    await rail(app);
    await app.waitFor(`!!document.querySelector('${PANEL} [data-notes-new-count]')`, { label: 'the count', timeout: 8000 }).catch(() => {});
    B.push({ i, ...(await seen(app)) });
  }
  const bBad = B.filter((r) => r.header !== '2 new');
  ok(`B [settled, ${PASSES} passes]: every pass reads "2 new"`, bBad.length === 0, { bad: bBad.length, first: bBad.slice(0, 3) });
  ok('B: what the panel counts is what the seam counts, every pass', B.every((r) => r.header === `${r.newer} new`), B.filter((r) => r.header !== `${r.newer} new`).slice(0, 3));
  ok(`A: where A read "1 new", the stamp and a note's madeAt were the same millisecond (the cause), every time`, aBad.every((r) => r.ties >= 1), aBad.slice(0, 3));
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 900)}`}`); if (!c.pass) bad += 1; }
if (checks.length !== EXPECTED) { bad += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(bad ? `\nNOTES-P5-TRACE-DEC18 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nNOTES-P5-TRACE-DEC18 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
