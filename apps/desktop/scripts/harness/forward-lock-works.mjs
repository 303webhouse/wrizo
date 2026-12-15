// FORWARD LOCK STILL WORKS (FIX; Nick, Dec 15, 1:40 pm: "if that mode still works after all the changes we've made to the typing surface"; Fable's order of Dec 15, 1:45 pm, FIX 1).
// What it is (store/forwardLock.ts, components/ForwardOnlyEditor.tsx): in Free Write, ON (the default) a Backspace strikes the letter through and it stays on the page; OFF a Backspace erases it.
// Where a writer turns it on today: two switches, one value. (1) the Front menu in Free Write, under the Typeface: "Forward lock". (2) the Front menu's three dots in Free Write: Typewriter > "Forward Lock" On / Off.
// Every page here is Free Write on a real Page at 1366 x 768, with no address switch: what a writer gets. Real keys; the words are read back from what the app saved.
//
// In each of Arbor, Machina and Flux:
//   L1  with nothing ever chosen, the switch in the Front menu is on screen, uncovered, and reads on
//   L2  on: a Backspace strikes the letter (it stays drawn, struck) and leaves the saved words one letter shorter
//   L3  on: a second Backspace strikes the next letter; both stay drawn
//   L4  on: Delete takes nothing
//   L5  switched off in the Front menu: a Backspace erases the letter, and nothing new is struck
//   L6  off is remembered over a reload
//   L7  switched on again from the three dots: the Front menu's switch agrees
//   L8  on again: a Backspace strikes
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/forward-lock-works.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const q = (s) => JSON.stringify(s);

const ED = '.forward-only-editor';
const SW = '.wz-sliver-forwardlock';
const savedOf = (id) => `((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).find((e) => e.id === ${q(id)}) || {}).text`;
const STRUCK = `[...document.querySelectorAll('${ED} .fo-struck')].map((s) => s.textContent).join('')`;

async function saved(app, id) {
  await sleep(1400);
  await app.evalJs('window.wrizoFlushNow && window.wrizoFlushNow(); null');
  await sleep(250);
  return app.evalJs(savedOf(id));
}
async function openPage(app, id) {
  await app.evalJs(`localStorage.setItem(${q(`wrizo-mode-page-${id}`)}, 'journal'); location.hash = '#/drawers'; null`);
  await sleep(700);
  await app.evalJs(`location.hash = '#/page/${id}'; null`);
  await app.reload();
  await app.waitFor(`!!document.querySelector('${ED}')`, { label: `the page ${id}`, timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await sleep(1500);
}
async function onThePage(app) {
  await app.evalJs(`(() => { const e = document.querySelector('${ED}'); if (!e) return false; e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  await sleep(350);
}
async function openMenu(app) {
  if (!(await app.evalJs("!!document.querySelector('.wz-sliver[data-open=\"true\"]')"))) {
    await app.evalJs("(() => { const b = document.querySelector('.wz-sliver-grip'); if (b) b.click(); return !!b; })()");
  }
  await app.waitFor("!!document.querySelector('.wz-sliver[data-open=\"true\"]')", { label: 'the Front menu', timeout: 8000 }).catch(() => {});
  await sleep(700);
}
// the switch as a writer meets it: in the open menu, scrolled to, and nothing lying over its middle
const readSwitch = (app) => app.evalJs(`(() => {
  const b = document.querySelector('.wz-sliver[data-open="true"] ${SW}');
  if (!b) return { found: false, menu: !!document.querySelector('.wz-sliver[data-open="true"]') };
  b.scrollIntoView({ block: 'center' });
  const r = b.getBoundingClientRect();
  const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { found: true, pressed: b.getAttribute('aria-pressed'), w: Math.round(r.width), h: Math.round(r.height), clear: !!at && b.contains(at), over: at && !b.contains(at) ? String(at.className).slice(0, 120) : '' };
})()`);

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* */ }
  await app.evalJs(`(() => {
    for (const t of ['plateau', 'machina', 'flux']) window.wrizoCreateJournalPage({ id: 'fl-' + t, text: 'Seed words.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    window.wrizoFlushNow();
    return true;
  })()`);

  for (const theme of ['plateau', 'machina', 'flux']) {
    const id = `fl-${theme}`;
    await app.evalJs(`localStorage.removeItem('wrizo-forward-lock'); window.wrizoTheme.set(${q(theme)}); null`);
    await openPage(app, id);
    await openMenu(app);
    const l1 = await readSwitch(app);
    ok(`L1 [${theme}] with nothing ever chosen, Forward Lock's switch in the Front menu is on screen, uncovered, and on`, l1.found && l1.clear && l1.pressed === 'true', l1);

    await openPage(app, id);
    await onThePage(app);
    await app.typeKeys(' kite');
    await sleep(400);
    await app.key('Backspace');
    const l2 = { saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L2 [${theme}] on: a Backspace strikes the letter (it stays drawn, struck) and the saved words lose it`, l2.saved === 'Seed words. kit' && l2.struck === 'e', l2);

    await app.key('Backspace');
    const l3 = { saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L3 [${theme}] on: a second Backspace strikes the next letter; both stay drawn`, l3.saved === 'Seed words. ki' && l3.struck.replace(/\s/g, '') === 'te', l3);

    await app.key('Delete');
    const l4 = { saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L4 [${theme}] on: Delete takes nothing`, l4.saved === l3.saved && l4.struck === l3.struck, l4);

    await openPage(app, id);
    await openMenu(app);
    await readSwitch(app);
    await app.evalJs(`(() => { const b = document.querySelector('.wz-sliver[data-open="true"] ${SW}'); if (b) b.click(); return !!b; })()`);
    await sleep(500);
    const off = await readSwitch(app);
    await onThePage(app);
    await app.typeKeys(' xyz');
    await sleep(400);
    await app.key('Backspace');
    const l5 = { sw: off.pressed, saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L5 [${theme}] switched off in the Front menu: a Backspace erases the letter, and nothing is struck`, l5.sw === 'false' && l5.saved === 'Seed words. ki xy' && l5.struck === '', l5);

    await openPage(app, id);
    await onThePage(app);
    await app.key('Backspace');
    const l6 = { kept: await app.evalJs("localStorage.getItem('wrizo-forward-lock')"), saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L6 [${theme}] off is remembered over a reload`, l6.kept === '0' && l6.saved === 'Seed words. ki x' && l6.struck === '', l6);

    await openPage(app, id);
    await openMenu(app);
    const dots = await app.evalJs("(() => { const b = document.querySelector('.wz-sliver[data-open=\"true\"] .wz-sliver-instruments-btn'); if (!b) return false; b.click(); return true; })()");
    await sleep(600);
    const picked = await app.evalJs(`(() => {
      const row = [...document.querySelectorAll('.wz-sliver-instruments-panel .mode-crow')].find((r) => (r.querySelector('span') || {}).textContent === 'Forward Lock');
      const b = row && [...row.querySelectorAll('button')].find((x) => x.textContent === 'On');
      if (!b) return { row: !!row, rows: [...document.querySelectorAll('.wz-sliver-instruments-panel .mode-crow')].map((r) => r.textContent) };
      b.click(); return { clicked: true };
    })()`);
    await sleep(500);
    const l7 = { dots, picked, sw: (await readSwitch(app)).pressed, kept: await app.evalJs("localStorage.getItem('wrizo-forward-lock')") };
    ok(`L7 [${theme}] switched on again from the three dots (Typewriter > Forward Lock > On): the Front menu's switch agrees`, dots === true && picked.clicked === true && l7.sw === 'true' && l7.kept === '1', l7);

    await openPage(app, id);
    await onThePage(app);
    await app.typeKeys(' zed');
    await sleep(400);
    await app.key('Backspace');
    const l8 = { saved: await saved(app, id), struck: await app.evalJs(STRUCK) };
    ok(`L8 [${theme}] on again: a Backspace strikes`, l8.saved === 'Seed words. ki x ze' && l8.struck === 'd', l8);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nFORWARD-LOCK-WORKS VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nFORWARD-LOCK-WORKS VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
