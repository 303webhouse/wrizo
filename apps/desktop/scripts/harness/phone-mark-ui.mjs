// MOBILE-B (Dec 2) - SEND TO DESK, THE QUIET MARK ON THE DESK'S ASSETS TAB, IN THE REAL DESK. RED FIRST: written before the tab carried a mark.
// Fable, Dec 2, 2:15 am: the mark is built with a per-device key (store/phoneMark.ts); the pure rule is mobile-phone-mark-unit.mjs. Here: the tab itself, in Arbor, Flux and Machina at 1366x768.
//   PM1  a Part of a Doc is open; a card from the phone (its id begins n-) arrives on a Board filed in the Doc: the right drawer's Assets tab carries the mark, with the drawer SHUT
//   PM2  PAGE IS PRIMARY: the painted page's rect is the same before and after the mark appears (it is drawn on the tab and moves nothing)
//   PM3  she opens the drawer on the Assets tab: the mark goes, and what she has seen is one key on this device (wz.phoneSeen) holding the Doc
//   PM4  shut again, the mark stays gone; a newer phone card arrives and the mark comes back; a card of her own (no n- id) brings nothing
//   PM5  the mark is the tab's own attribute and a dot, never a word: the tab's text is the theme's Assets word and nothing more
// Seeding goes through the app's seams (never raw storage). Needs a box turn (or Actions). Run: node scripts/harness/phone-mark-ui.mjs   (from apps/desktop, dist-web built)
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const mouse = (app, type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
const click = async (app, x, y) => { await app.mouseMove(x, y); await mouse(app, 'mousePressed', x, y); await mouse(app, 'mouseReleased', x, y); };
const J = (v) => JSON.stringify(v);
const THEMES = [{ id: 'plateau', name: 'Arbor' }, { id: 'flux', name: 'Flux' }, { id: 'machina', name: 'Machina' }];
const TAB = '#wz-tutor-tab-links';
const markOn = (app) => app.evalJs(`document.querySelector(${J(TAB)})?.getAttribute('data-mark') === 'true'`);
const pageRect = (app) => app.evalJs("(() => { const el = document.querySelector('.desk-frame-stage--prose .mode-page'); if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((x) => Math.round(x * 10) / 10).join(','); })()");
const tutorOpen = (app) => app.evalJs("document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true'");
const pressTutorTab = async (app) => {
  const p = await app.evalJs("(() => { const b = document.querySelector('.wz-tutor-grip'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (!p) return false; await click(app, p.x, p.y); await sleep(700); return true;
};
const card = (id, text, at) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.1, z: 1, text, updatedAt: at });

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 14000 });
  await app.waitFor("typeof window.wrizoParts === 'object' && typeof window.wrizoCreateBinder === 'function' && typeof window.wrizoPatchEntry === 'function' && typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 15000 });
  const ev = (x) => app.evalJs(x);
  // one Doc per skin: a set with one Part, and a Board filed in it
  const docs = {};
  for (const th of THEMES) {
    const doc = await ev(`window.wrizoCreateBinder(${J('Doc ' + th.name)}, 'book').id`);
    const part = await ev(`window.wrizoParts.newPart(${J(doc)})`);
    await ev(`window.wrizoPatchEntry(${J(part)}, { text: ${J('The rope was already there. '.repeat(8))} })`);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'wall-' + th.id, text: 'Wall ' + th.name, pageType: 'board', boxes: [], origin: 'loose', source: 'page' })})`);
    await ev(`window.wrizoPatchEntry(${J('wall-' + th.id)}, { projectId: ${J(doc)} })`);
    await ev(`localStorage.setItem('wrizo-mode-page-${part}', 'drafting')`);
    docs[th.id] = { doc, part };
  }
  await ev('window.wrizoFlushNow()'); await sleep(400);
  ok('fixture: one Doc per skin (a set, one Part, a Board filed in it), seeded through the seams', Object.values(docs).every((d) => d.doc && d.part));

  for (const th of THEMES) {
    const { doc, part } = docs[th.id];
    await ev("location.hash = '#/'"); await sleep(300);
    await ev(`localStorage.setItem('wrizo-theme', ${J(th.id)})`);
    await app.reload();
    await app.waitFor("typeof window.wrizoPatchEntry === 'function'", { label: `${th.name}: the seams` });
    await ev(`location.hash = '#/page/${part}'`);
    const there = await waitSoft(app, "!!document.querySelector('.forward-only-editor') && !!document.querySelector('.desk-frame-stage--prose .mode-page') && !!document.querySelector('#wz-tutor-tab-links')", { label: `${th.name}: the page`, timeout: 12000 });
    await sleep(900);
    ok(`${th.name} (premise): the Part opened with the drawer's Assets tab present`, there);
    if (!there) continue;
    if (await tutorOpen(app)) await pressTutorTab(app);
    const before = await pageRect(app);
    const none = await markOn(app);
    const label = await ev(`document.querySelector(${J(TAB)}).textContent.trim()`);

    // PM0 (Fable, Dec 2 3:22 pm): looking at the Assets tab with nothing from the phone writes nothing
    await pressTutorTab(app);
    await ev(`document.querySelector(${J(TAB)}).click()`); await sleep(900);
    const unread = await ev("localStorage.getItem('wz.phoneSeen')");
    ok(`${th.name} PM0 opening the Assets tab with no phone note leaves wz.phoneSeen unwritten for this Doc`, !unread || !unread.includes(doc), J({ unread }));
    await pressTutorTab(app); await sleep(500);

    // PM1 + PM2: a card from the phone arrives
    const t1 = new Date().toISOString();   // made now, so her look (a moment later) is after it
    await ev(`window.wrizoPatchEntry(${J('wall-' + th.id)}, { boxes: ${J([card('n-' + th.id + '-1', 'from the phone', t1)])} })`);
    await sleep(900);
    const shown = await markOn(app);
    const after = await pageRect(app);
    ok(`${th.name} PM1 a phone card on the Doc's Board puts the mark on the Assets tab, drawer shut`, none === false && shown === true, J({ none, shown }));
    ok(`${th.name} PM2 the painted page's rect is the same with and without the mark (PAGE IS PRIMARY)`, !!before && before === after, J({ before, after }));
    ok(`${th.name} PM5 the mark is a dot on the tab, never a word: the tab still reads just the theme's Assets word`, !!label && !/phone|new|note/i.test(label), label);

    // PM3: she opens the drawer on the Assets tab
    await pressTutorTab(app);
    await ev(`document.querySelector(${J(TAB)}).click()`); await sleep(900);
    const looking = await markOn(app);
    const seen = await ev("localStorage.getItem('wz.phoneSeen')");
    ok(`${th.name} PM3 looking at the Assets tab clears the mark, and what she saw is one key on this device holding the Doc`, looking === false && !!seen && seen.includes(doc), J({ looking, seen }));

    // PM4: shut it; stays gone; a newer phone card brings it back; her own card brings nothing
    await pressTutorTab(app); await sleep(500);
    const gone = await markOn(app);
    await ev(`window.wrizoPatchEntry(${J('wall-' + th.id)}, { boxes: ${J([card('n-' + th.id + '-1', 'from the phone', t1), card('c-own', 'her own card', new Date(Date.now() + 90000).toISOString())])} })`);
    await sleep(900);
    const own = await markOn(app);
    await ev(`window.wrizoPatchEntry(${J('wall-' + th.id)}, { boxes: ${J([card('n-' + th.id + '-1', 'from the phone', t1), card('n-' + th.id + '-2', 'a second note', new Date(Date.now() + 120000).toISOString())])} })`);
    await sleep(900);
    const again = await markOn(app);
    ok(`${th.name} PM4 shut again the mark stays gone; her own card brings nothing; a newer phone card brings it back`, gone === false && own === false && again === true, J({ gone, own, again }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nPHONE-MARK-UI VERIFY: PASS (${checks.length} checks)` : `\nPHONE-MARK-UI VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
