// A LONG BOOK KEEPS HER PLACE IN SIGHT (TUTOR-B, Dec 26; Fable's walk: "a novelist's hundredth day"): with forty Sections both lists opened at the first, and the chapter she was writing was nowhere to be seen.
//   L1  the Sections tab opens with her Section in sight
//   L2  and so does the Pages list
//   L3  going on to the next by the list keeps it in sight, and her page's rect has not moved
// Run (from apps/desktop; dist-web built; needs a box turn):  node scripts/harness/long-book-dec26.mjs
import { withHarness } from '../runtime-verify.mjs';
import { menuAt } from '../menu-at.mjs';

const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  ${JSON.stringify(detail).slice(0, 500)}`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
Object.assign(process.env, { WS_REORG: '1' });
const SEEN = (sel) => `(() => { const r = document.querySelector('${sel}'); if (!r) return { row: null }; let box = r.parentElement; while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement; const a = r.getBoundingClientRect(), b = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight }; return { row: r.textContent.slice(0, 30), seen: a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && a.bottom <= innerHeight, scrolls: !!box }; })()`;

try {
  await withHarness(async (app) => {
    const ev = (js) => { return app.evalJs(js); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateDrawer === 'function' && typeof window.wrizoParts === 'object'", { label: 'the seams', timeout: 30000 });
    const pages = await ev(`(() => { const d = window.wrizoCreateDrawer('Long Book').id; const set = window.wrizoCreateBinder('Long Book', 'book', d).id; const out = []; for (let i = 1; i <= 40; i += 1) { const id = window.wrizoParts.newPart(set); window.wrizoPatchEntry(id, { text: 'Chapter ' + i + ' began at the window.' }); window.wrizoParts.renamePart(id, 'Chapter ' + i); out.push(id); } window.wrizoFlushNow(); return out; })()`);
    await ev(`localStorage.setItem('wrizo-mode-page-${pages[29]}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${pages[29]}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'chapter 30', timeout: 30000 });
    await sleep(1200);
    await menuAt(app, 'left', 'parts'); await sleep(900);
    const l1 = await ev(SEEN('[data-part-row].is-here'));
    ok('L1 the Sections tab opens with her Section in sight', !!l1.row && /30/.test(l1.row) && l1.scrolls && l1.seen, l1);
    await ev("document.querySelector('[data-reorg-rail] [data-category=\"reorg-docs\"]')?.click(); null"); await sleep(1200);
    const l2 = await ev(SEEN('[data-onelist] li[data-current][data-deep]'));
    ok('L2 the Pages list opens with her Section in sight', !!l2.row && /30/.test(l2.row) && l2.scrolls && l2.seen, l2);
    const rect = () => { return ev("(() => { const r = document.querySelector('.forward-only-editor').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; })()"); };
    const before = await rect();
    await ev(`location.hash = '#/page/${pages[39]}'; null`); await sleep(1500);
    const l3 = await ev(SEEN('[data-onelist] li[data-current][data-deep]'));
    ok('L3 gone on to chapter 40, its row is in sight, and her page has not moved', !!l3.row && /40/.test(l3.row) && l3.seen && JSON.stringify(await rect()) === JSON.stringify(before), { l3, before, now: await rect() });
  }, { room: 'day' });
} catch (e) { console.log('HARNESS ERROR ' + ((e && e.stack) || e)); ok('the walk finished', false, String((e && e.message) || e)); }

const EXPECTED = 3;
const bad = checks.filter((c) => !c).length;
console.log(!bad && checks.length === EXPECTED ? `\nLONG-BOOK VERIFY: PASS (${checks.length} checks)` : `\nLONG-BOOK VERIFY: FAIL - ${bad}/${checks.length} failed (of ${EXPECTED})`);
process.exit(!bad && checks.length === EXPECTED ? 0 : 1);
