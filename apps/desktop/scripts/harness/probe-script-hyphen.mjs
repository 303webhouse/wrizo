// scratch probe (never named, never merged): how wide the borrowed hyphens draw on the runner, at the sheet's sizes. Prints; asserts only that it read.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let read = 0;
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seam', timeout: 20000 });
  await app.evalJs("window.wrizoCreateJournalPage({ id: 'ph', text: '', pageType: 'script', script: { v: 1, scenes: [{ id: 's', heading: { id: 's', t: 'scene', text: 'INT. A - DAY' }, body: [{ id: 'a', t: 'action', text: 'x' }] }] }, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); null");
  for (const [w, h, force] of [[1366, 768, ''], [1366, 768, '816px'], [2560, 1250, ''], [1000, 700, ''], [1920, 1080, '']]) {
    await app.emulateDpr(1, w, h);
    await app.evalJs("location.hash = '#/page/ph'; null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.script-sheet .script-el')", { label: 'script', timeout: 30000 });
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(1200);
    const out = await app.evalJs(`(() => {
      if (${JSON.stringify(force)}) { const col = document.querySelector('.mode-pagecol'); if (col) col.style.width = ${JSON.stringify(force)}; }
      const sheet = document.querySelector('.script-sheet'); const el = sheet.querySelector('.script-el[data-type="action"]') || sheet.querySelector('.script-el');
      const span = document.createElement('span'); span.style.whiteSpace = 'pre'; el.appendChild(span);
      const wide = (s) => { span.textContent = s; return +span.getBoundingClientRect().width.toFixed(4); };
      const glyph = { zero: wide('0'.repeat(60)), a: wide('a'.repeat(60)), hyphenMinus: wide('-'.repeat(60)), u2010: wide('\\u2010'.repeat(60)), u2011: wide('\\u2011'.repeat(60)) };
      span.remove();
      const box = document.createElement('div'); box.className = 'script-el'; box.style.maxWidth = '60ch'; box.style.whiteSpace = 'pre-wrap'; el.parentElement.appendChild(box);
      const lines = (s) => { box.textContent = s; return Math.round(box.getBoundingClientRect().height / parseFloat(getComputedStyle(box).lineHeight)); };
      const head = 'tide '.repeat(11) + 't ';
      const fits = { minus: lines(head + '-a-b end'), u2010: lines(head + '\\u2010a\\u2010b end'), full60: lines('x'.repeat(60)), full61: lines('x'.repeat(61)), dash60: lines('x'.repeat(59) + '\\u2010') };
      const width = +box.getBoundingClientRect().width.toFixed(4); box.remove();
      return { sheet: +sheet.getBoundingClientRect().width.toFixed(3), font: getComputedStyle(sheet).fontSize, box: width, glyph, fits };
    })()`);
    read += out ? 1 : 0;
    console.log(`PROBE ${w}${force ? ' forced ' + force : ''} ${JSON.stringify(out)}`);
  }
});
console.log(read === 5 ? 'PROBE-SCRIPT-HYPHEN VERIFY: PASS (5 checks)' : `PROBE-SCRIPT-HYPHEN VERIFY: FAIL - ${5 - read}/5 failed`);
process.exit(read === 5 ? 0 : 1);
