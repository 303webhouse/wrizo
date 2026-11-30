// SCRIPT: A LINE THAT FILLS ITS MEASURE STAYS ONE LINE. The paginator counts a 60-character action line as one line (store/scriptLedger.ts);
// the sheet's 1px border took 2px out of the 8.5in page, so its text block was 574px where 60 characters need 575.6, and the screen wrapped
// the line a word early (found by script-pdf, Nov 30: the PDF's line and the screen's differed). Every element type, filled exactly.
//
// LM1  at 1366, a line of exactly each type's measure draws as one line
// LM2  (control) one character past the measure draws as two
// LM3  the same on a scaled-down sheet (a 700px window): exactly the measure is still one line
// LM4  (control) the text starts where it did: 1.5in from the paper's left edge and 1in under its top
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-line-measure.mjs
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const MEASURE = { scene: 60, action: 60, shot: 60, general: 60, transition: 60, character: 38, dialogue: 35, paren: 19 };
// exactly n characters of short words, ending in a letter
const exact = (n) => { const s = 'tide '.repeat(20).slice(0, n); return s.endsWith(' ') ? `${s.slice(0, -1)}s` : s; };
const TYPES = Object.keys(MEASURE);

// each element's drawn line count, by the distinct tops of its text's boxes
const LINES = `(() => [...document.querySelectorAll('.script-sheet .script-el')].map((el) => {
  const r = document.createRange(); r.selectNodeContents(el);
  const tops = new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
  return [el.dataset.type, el.textContent.length, tops.size];
}))()`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk', timeout: 20000 });
  const doc = (id, past) => {
    const els = TYPES.map((t, i) => ({ id: `${id}-${i}`, t, text: past ? `${exact(MEASURE[t] - 4)} word` : exact(MEASURE[t]) }));
    return { v: 1, scenes: [{ id: els[0].id, heading: els[0], body: els.slice(1) }] };
  };
  await app.evalJs(`(() => {
    const W = window;
    for (const [id, script] of [['lm-exact', ${JSON.stringify(doc('lm-exact', false))}], ['lm-past', ${JSON.stringify(doc('lm-past', true))}]]) {
      W.wrizoCreateJournalPage({ id, text: '', pageType: 'script', script, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
    }
    W.wrizoFlushNow();
    return null;
  })()`);
  const open = async (id, width, height) => {
    await app.emulateDpr(1, width, height);
    await app.evalJs(`window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'the page', timeout: 15000 }).catch(() => {});
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
    return app.evalJs(LINES);
  };
  const all = (rows, n) => rows.length === TYPES.length && rows.every((r) => r[2] === n);

  const wide = await open('lm-exact', 1366, 768);
  ok('LM1: at 1366, a line of exactly each type\'s measure draws as one line', all(wide, 1) && wide.every((r) => r[1] === MEASURE[r[0]]), { rows: wide });
  const edges = await app.evalJs(`(() => {
    const sheet = document.querySelector('.script-sheet'), s = sheet.getBoundingClientRect(), em = parseFloat(getComputedStyle(sheet).fontSize);
    const first = sheet.querySelector('.script-el').getBoundingClientRect();
    return { left: (first.left - s.left) / em, top: (first.top - s.top) / em };
  })()`);
  ok('LM4 (control): the text still starts 1.5in from the paper\'s left edge and 1in under its top', Math.abs(edges.left - 9) < 0.15 && Math.abs(edges.top - 6) < 0.15, edges);
  const past = await open('lm-past', 1366, 768);
  ok('LM2 (control): one character past the measure draws as two lines', all(past, 2), { rows: past });
  const small = await open('lm-exact', 700, 900);
  const scaled = await app.evalJs("parseFloat(getComputedStyle(document.querySelector('.script-sheet')).fontSize)");
  ok('LM3: on a scaled-down sheet, exactly the measure is still one line', scaled < 16 && all(small, 1), { fontSize: scaled, rows: small });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 4;
const counted = checks.length === EXPECTED;
if (!counted) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && counted ? `\nSCRIPT-LINE-MEASURE VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-LINE-MEASURE VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && counted ? 0 : 1);
