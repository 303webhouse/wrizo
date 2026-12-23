// IMPORT REFERENCES, LIVE (PRESETS-B; Fable accepted the plan Dec 2, 11:14 pm, items 4, 9, 10 and 11). Machina, ?reorg=1, 1920 x 1080. The fixture is empty sources Sections, one per case, each opened in Draft;
// every name and title is invented. Nothing leaves the browser: the reading is code.
//   R1  an empty sources Section shows Import References and Start Typing
//   R2  Import: a pasted .bib text is read and listed laid out in the Page's style (APA), a missing year marked "check this"; the page does not move and nothing is written
//   R3  one entry unticked, "Add 1" writes the other into the Section (hanging-indent list), and a Board "References" with that one card is linked to the Page as a Source; a reload keeps both
//   R4  a pasted plain list is said to be kept as typed, and its lines are written exactly
//   R5  Start Typing puts the buttons away and writes nothing; AP offers nothing
//   R7  every control pressed above was seen and reached by a real pointer (no scripted click)
//   R6  a list of more than 500 entries is refused with a plain line: nothing is listed and nothing is written (Fable, Dec 3, 7:51 am)
// Run (the Actions harness):  node apps/desktop/scripts/harness/reorg-import-references-live.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 700)}]` : ''}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);

const IDS = ['ir-apa', 'ir-list', 'ir-type', 'ir-ap', 'ir-big'];
const BIB = '@book{vale2020, author={Vale, Mira}, title={Dock rules}, publisher={Quay Press}, year={2020}}\n@article{cole, author={Ben Cole}, title={Tides}, journal={Harbour Studies}}';
const LIST = 'Vale, Mira. Dock rules, my own words.\n\nCole, Ben (2019) tides';
const BUTTONS = "[...document.querySelectorAll('[data-title-templates] [data-template-pick]')].map((b) => b.getAttribute('data-template-pick')).join('|')";
const ENTRY = (id) => `(() => { if (window.wrizoFlushNow) window.wrizoFlushNow(); const all = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]'); const e = all.find((x) => x.id === ${q(id)});
  const linked = ((e && e.pageLinks) || []).filter((l) => !l.deletedAt).map((l) => all.find((x) => x.id === l.bEntryId)).filter(Boolean);
  return e ? { text: e.text, template: (e.pageSettings || {}).template || null, boards: linked.filter((b) => b.pageType === 'board').map((b) => ({ name: (b.text || '').split('\\n')[0], cards: (b.boxes || []).filter((x) => !x.deletedAt && x.kind === 'text').map((x) => x.text) })) } : null; })()`;
const PAGE = "(() => { const p = document.querySelector('.desk-frame-stage .mode-page') || document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(); })()";

async function open(app, id) {
  await app.evalJs(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1&arbor2=0#/page/${id}'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 }).catch(() => {});
  await sleep(900);
}
// A REAL POINTER, AND ONLY ON WHAT SHE CAN SEE AND REACH (Fable, Dec 3, 9:45 am: "a check that presses something must first show it can be seen and reached by a real pointer. No scripted click()"). The control must have a box,
// no transparent or hidden ancestor, and be what the browser finds at its own middle; then the mouse goes down and up there. Anything that fails is listed and read by R7.
const unreachable = [];
const click = async (app, sel, wait = 500) => {
  const at = await app.evalJs(`(() => { const el = document.querySelector(${q(sel)}); if (!el) return null; if (el.closest('.wz-refs')) el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05) return null; }
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2); const hit = document.elementFromPoint(x, y); return hit && (hit === el || el.contains(hit)) ? { x, y } : null; })()`);
  if (!at) { unreachable.push(sel); await sleep(wait); return false; }
  await app.mouseDown(at.x, at.y); await sleep(40); await app.mouseUp(at.x, at.y); await sleep(wait); return true;
};
const paste = async (app, text) => { if (await app.evalJs("!!document.querySelector('[data-refs-paste]')")) await app.setText(text, '[data-refs-paste]'); await sleep(200); await click(app, '[data-refs-read]', 600); };
const LIST_VIEW = "(() => ({ items: [...document.querySelectorAll('[data-refs] [data-refs-item] .wz-refs-line')].map((e) => e.textContent), checks: [...document.querySelectorAll('[data-refs] [data-refs-check]')].map((e) => e.textContent), typed: !!document.querySelector('[data-refs] [data-refs-typed]'), add: (document.querySelector('[data-refs-add]') || {}).textContent || null }))()";

await withHarness(async (app) => {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the checks record what follows */ }
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoParts && !!window.wrizoDocSettings && !!window.wrizoTheme", { label: 'the seams' });
  await app.evalJs("window.wrizoTheme.set('machina'); null");
  await app.evalJs(`(() => { for (const id of ${q(IDS)}) { window.wrizoCreateJournalPage({ id, text: '', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoParts.setPartTemplate(id, 'bibliography'); window.wrizoParts.renamePart(id, 'References'); }
    window.wrizoDocSettings.set('ir-apa', { styleGuide: 'apa' }); window.wrizoDocSettings.set('ir-ap', { styleGuide: 'ap' }); window.wrizoFlushNow(); return null; })()`);

  await open(app, 'ir-apa');
  const b1 = await app.evalJs(BUTTONS);
  ok('R1 an empty sources Section shows Import References and Start Typing', b1 === 'import|typing', b1);

  const p0 = await app.evalJs(PAGE);
  await click(app, '[data-template-pick="import"]');
  await paste(app, BIB);
  const v = await app.evalJs(LIST_VIEW), p1 = await app.evalJs(PAGE), e0 = await app.evalJs(ENTRY('ir-apa'));
  ok('R2 a pasted .bib text is listed laid out in APA with a missing year marked; the page does not move and nothing is written',
    JSON.stringify(v.items) === JSON.stringify(['Cole, B. (n.d.). Tides. Harbour Studies.', 'Vale, M. (2020). Dock rules. Quay Press.']) && v.checks.length === 1 && /year/.test(v.checks[0]) && !v.typed && !!p0 && p0 === p1 && !!e0 && e0.text === '' && e0.boards.length === 0, { v, p0, p1, e0 });

  await click(app, '[data-refs] [data-refs-item] input', 300);
  const v2 = await app.evalJs(LIST_VIEW);
  await click(app, '[data-refs-add]', 3000);
  const e1 = await app.evalJs(ENTRY('ir-apa'));
  await app.reload(); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page again', timeout: 20000 }).catch(() => {}); await sleep(900);
  const e2 = await app.evalJs(ENTRY('ir-apa')), shown = await app.evalJs("(document.querySelector('.forward-only-editor') || {}).innerText || ''"), b3 = await app.evalJs(BUTTONS);
  ok('R3 "Add 1" writes the ticked entry into the Section, and a Board "References" with its one card is linked to the Page; a reload keeps both',
    v2.add === 'Add 1' && !!e1 && e1.text === 'Vale, M. (2020). *Dock rules*. Quay Press.' && e1.template === 'bibliography' && e1.boards.length === 1 && e1.boards[0].name === 'References' && e1.boards[0].cards.length === 1 && e1.boards[0].cards[0] === 'Dock rules'
      // PARKED (Fable, Dec 23, 7:22 am: a filled Source Card's words are its title and nothing else). Was: e1.boards[0].cards[0].startsWith('Dock rules\n')
      && !!e2 && e2.text === e1.text && e2.boards.length === 1 && /Dock rules/.test(shown) && b3 === '', { add: v2.add, e1, e2text: e2 && e2.text, b3 });

  await open(app, 'ir-list');
  await click(app, '[data-template-pick="import"]');
  await paste(app, LIST);
  const v4 = await app.evalJs(LIST_VIEW);
  await click(app, '[data-refs-add]', 3000);
  const e4 = await app.evalJs(ENTRY('ir-list'));
  ok('R4 a pasted plain list is said to be kept as typed, and its lines are written exactly', v4.typed && v4.items.length === 2 && !!e4 && e4.text === 'Vale, Mira. Dock rules, my own words.\nCole, Ben (2019) tides' && e4.boards.length === 1 && e4.boards[0].cards.length === 2, { v4, e4 });

  await open(app, 'ir-type');
  await click(app, '[data-template-pick="typing"]');
  const b5 = await app.evalJs(BUTTONS), e5 = await app.evalJs(ENTRY('ir-type'));
  await open(app, 'ir-ap');
  const b6 = await app.evalJs(BUTTONS);
  ok('R5 Start Typing puts the buttons away and writes nothing; AP offers nothing', b5 === '' && !!e5 && e5.text === '' && e5.boards.length === 0 && b6 === '', { b5, e5, b6 });

  await open(app, 'ir-big');
  await click(app, '[data-template-pick="import"]');
  await paste(app, Array.from({ length: 501 }, (_, i) => 'Entry number ' + i).join('\n'));
  const v7 = await app.evalJs("({ refused: (document.querySelector('[data-refs-refused]') || {}).textContent || null, items: document.querySelectorAll('[data-refs-item]').length, add: !!document.querySelector('[data-refs-add]') })"), e7 = await app.evalJs(ENTRY('ir-big'));
  ok('R6 a list of more than 500 entries is refused with a plain line: nothing listed, nothing written', !!v7.refused && /too large/.test(v7.refused) && v7.items === 0 && !v7.add && !!e7 && e7.text === '' && e7.boards.length === 0, { v7, e7 });
  ok('R7 every control these checks pressed was seen and reached by a real pointer', unreachable.length === 0, unreachable);
  return checks;
});

const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 7 ? `\nREORG-IMPORT-REFERENCES-LIVE VERIFY: PASS (${checks.length} checks)` : `\nREORG-IMPORT-REFERENCES-LIVE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && checks.length === 7 ? 0 : 1);
