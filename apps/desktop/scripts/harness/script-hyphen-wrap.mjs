// SCRIPT: THE PAGE COUNT BREAKS AFTER HYPHENS AND DASHES WHERE THE SCREEN DOES (Fable, Nov 30, 4:30 am). The screen wraps "well-known" after
// the hyphen; store/scriptLedger.ts broke only at spaces, so a screen's lines, its page count and its PDF could differ. The screen is the oracle
// here: each dash form is placed so that every position inside it falls exactly on the margin, and the ledger must start its lines where the
// screen does. The ledger is the real store/scriptLedger.ts, bundled with the repo's own esbuild.
//
// HW1  every dash form at every position: the ledger starts its lines where the screen does
// HW2  (control) plain words and a word longer than the line: the same, as before
// HW3  300 seeded lines of mixed prose and dashes, at the action, character, dialogue and parenthetical widths: the same
// HW4  a script the screen fits on one page is one page (its heading, row 0, is left out of every comparison)
// HW5  (control) no element's text is changed by drawing it
// HW6  every printable character, and the likely marks, on each side of each dash: the same
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/script-hyphen-wrap.mjs
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_PLACE = '1';
const DESKTOP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const bundle = await build({ entryPoints: [path.join(DESKTOP, 'src', 'store', 'scriptLedger.ts')], bundle: true, format: 'esm', write: false, logLevel: 'error' });
const { wrapToLines } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WIDTH = { action: 60, character: 38, dialogue: 35, paren: 19 };

// n characters of short words, the last of them a space
const filler = (n) => { let s = 'tide '.repeat(20).slice(0, n - 1); if (s.endsWith(' ')) s = `${s.slice(0, -1)}s`; return `${s} `; };

// the dash forms: hyphen-minus, en dash (U+2013), em dash (U+2014), alone, doubled, beside digits, quotes, brackets and stops
const FORMS = [
  'well-known', 'x-ray', 'twenty-one-year-old', 'T-shirt', 'A-1', 'B-52s', 'COVID-19', '3-4', '10-12', '-5', '(-5)', '$-5', 'no.-5', 'ex-', '-ish',
  'wait--what', 'no--no--no', 'wait--', '--and', 'word---word', 'it--"', '"--and', '...--and', 'and...-so',
  'word–word', 'word–2', '1914–1918', 'wait–', '–and',
  'word—word', 'word——word', 'wait—', '—and', '2—3', 'it—”', '“—and', 'no—.', 'a-—b', 'a—-b',
  'wait-.', 'wait-,', 'wait-?', 'wait-!', 'wait-)', 'wait-;', 'wait-:', 'wait-\'s', 'wait-’s', 'wait-"', 'wait-”', 'wait-…',
  'wait—.', 'wait—,', 'wait—?', 'wait—!', 'wait—)', 'wait—…', 'wait–.',
  '.-a', ',-a', ':-a', ';-a', ')-a', '?-a', '!-a', '\'-a', '"-a', '’-a', '”-a', '…-a', '/-a', 'a-/b', 'a-(b)', 'a-[b]', 'a-"b"', 'a-“b”', 'a-\'b', 'a-$5', 'a-%', 'a-.5', 'a-&b', 'a-#2',
  '(-a', '[-a', '“-a', 'a -b', 'a- b', 'a —b', 'a— b', '- -', 'a - b', '— —', '– –', 'a —!', 'a —”', '‐a‐b', 'well‐known',
];
const PLAIN = ['plain', 'two words', 'stop. Go', 'ma’am', 'don\'t', '(aside)', '“quoted”', `${'z'.repeat(70)}`, `${'z'.repeat(130)}`];
const placed = (forms, type) => forms.flatMap((form) => Array.from({ length: Math.min(form.length, WIDTH[type] - 1) }, (_, i) => {
  const k = i + 1;                       // the first k characters of the form end exactly at the margin
  return { form, k, t: type, text: `${filler(WIDTH[type] - k)}${form} end` };
}));
const LONG = ['y'.repeat(30) + '-' + 'y'.repeat(50), 'y-'.repeat(45), '-'.repeat(80), 'y'.repeat(70) + '—' + 'y'.repeat(10), 'y'.repeat(59) + '-yy', 'y'.repeat(60) + '-yy']
  .flatMap((w) => [0, 20].map((lead) => ({ form: `long ${w.slice(0, 8)}… ${w.length}`, k: lead, t: 'action', text: `${lead ? filler(lead) : ''}${w} end` })));

const WORDS = ['she', 'waits', 'by', 'the', 'old', 'ferry', 'office', 'and', 'listens', 'a', 'I', 'well-known', 'x-ray', 'twenty-one', 'ice-cold,', 're-entry.',
  'half-lit', 'wait--', '--and', 'no--no', '--', '-', '—', '–', 'no—yes', 'it’s—', '“half-baked”', '(re-run)', '3-4', '-5', 'A-1', 'mid-air?', 'so-and-so!', '1914–1918', 'stop...', 'don\'t'];
let seed = 20261130;
const rand = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const FUZZ = Array.from({ length: 300 }, (_, i) => {
  const t = Object.keys(WIDTH)[i % 4];
  return { t, text: Array.from({ length: 6 + rand(30) }, () => WORDS[rand(WORDS.length)]).join(' ') };
});

// every printable character, and the marks a script is likely to hold, on each side of each dash: [name, the form around x, the positions asked]
const OTHERS = [...Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)), ...'éÉßŁžñø“”‘’«»‹›„‚…–—‐€£¥¢°§¶•·×÷±½¼²©®™¡¿µ¬'];
const SIDES = [['a_x', (d, x) => `a${d}${x}`, [2]], ['1_x', (d, x) => `1${d}${x}`, [2]], ['_x', (d, x) => `${d}${x}`, [1]], ['x_a', (d, x) => `${x}${d}a`, [1, 2]], ['x_1', (d, x) => `${x}${d}1`, [1, 2]]];
const DASHES = ['-', '–', '—', '‐'];
const beside = (others) => DASHES.flatMap((d) => SIDES.flatMap(([side, make, at]) => others.flatMap((x) => at.map((k) => (
  { d, side, x, k, form: make(d, x), t: 'action', text: `${filler(60 - k)}${make(d, x)} end` })))));

const SETS = { forms: [...placed(FORMS, 'action'), ...LONG.filter((c) => /[-—]/.test(c.text))], plain: placed(PLAIN, 'action'), fuzz: FUZZ };

// a heading and 17 two-line blocks the screen draws in 52 lines; counted as three lines each they run to a second page
const SHORT = `${filler(55)}well-known ${filler(55).trim()}`;
const ONE_PAGE = Array.from({ length: 17 }, () => ({ t: 'action', text: SHORT }));

// each element's text, and the index of the first visible character of each line it draws
const DRAWN = `(() => { const out = {};
  for (const el of document.querySelectorAll('.script-sheet .script-el[data-doc-index]')) {
    const i = el.dataset.docIndex, node = el.firstChild, text = el.textContent, from = Number(el.dataset.charOffset || 0);
    const row = out[i] || (out[i] = { text: '', starts: [] });
    row.text += text;
    let top = null; const r = document.createRange();
    for (let c = 0; node && c < node.length; c++) {
      if (/\\s/.test(node.data[c])) continue;
      r.setStart(node, c); r.setEnd(node, c + 1);
      const rects = r.getClientRects(); const y = Math.round(rects[rects.length - 1].top);
      if (top === null || y > top + 4) { row.starts.push(from + c); top = y; }
    }
  }
  return out;
})()`;
const counted = (text, t) => {
  let at = 0;
  // a line with nothing but spaces on it draws nothing to find: both sides leave it out
  return wrapToLines(text, WIDTH[t]).flatMap((line) => { const from = at, seen = line.search(/\S/); at += line.length; return seen < 0 ? [] : [from + seen]; });
};

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','machina');");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk', timeout: 20000 });

  const draw = async (id, cases) => {
    const els = cases.map((c, i) => ({ id: `${id}-${i}`, t: c.t, text: c.text }));
    const heading = { id: `${id}-h`, t: 'scene', text: 'INT. ROOM - DAY' };
    const script = { v: 1, scenes: [{ id: heading.id, heading, body: els }] };
    await app.evalJs("location.hash = '#/'");
    await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk again', timeout: 20000 });
    await app.evalJs(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${JSON.stringify(id)}, text: '', pageType: 'script', script: ${JSON.stringify(script)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' }); W.wrizoFlushNow(); return null; })()`);
    await app.evalJs(`location.hash = '#/page/${id}'`);
    await app.waitFor(`document.querySelectorAll('.script-sheet .script-el[data-doc-index]').length > ${els.length}`, { label: id, timeout: 60000 });
    await app.evalJs('document.fonts.ready.then(() => null)');
    await sleep(900);
    return { rows: Object.values(await app.evalJs(DRAWN)).slice(1), sheets: await app.evalJs("document.querySelectorAll('.script-sheet').length") };
  };

  const changed = [];
  for (const [name, label] of [['forms', 'HW1: every dash form at every position: the ledger starts its lines where the screen does'],
    ['plain', 'HW2 (control): plain words and a word longer than the line start their lines where the screen does'],
    ['fuzz', 'HW3: 300 mixed lines at four widths start their lines where the screen does']]) {
    const cases = SETS[name];
    const { rows } = await draw(`hw-${name}`, cases);
    const wrong = [];
    cases.forEach((c, i) => {
      const row = rows[i] || { text: '', starts: [] };
      if (row.text !== c.text) { changed.push({ set: name, i, want: c.text, got: row.text }); return; }
      const mine = counted(c.text, c.t);
      if (JSON.stringify(mine) !== JSON.stringify(row.starts)) wrong.push({ ...c, screen: row.starts, ledger: mine });
    });
    for (const w of wrong) console.log(`DIFF ${name} ${w.t} ${JSON.stringify(w.form ?? '')} k=${w.k ?? ''} screen=${JSON.stringify(w.screen)} ledger=${JSON.stringify(w.ledger)} text=${JSON.stringify(w.text)}`);
    ok(label, cases.length > 0 && rows.length === cases.length && wrong.length === 0, { cases: cases.length, drawn: rows.length, differ: wrong.length, first: wrong.slice(0, 3).map((w) => w.form ?? w.text.slice(0, 40)) });
    if (name !== 'forms') continue;
    // what the screen itself allows: for each form, the positions where a new line began with the rest of the form
    for (const form of FORMS) {
      const at = cases.map((c, i) => ({ c, row: rows[i] })).filter(({ c, row }) => c.form === form && row && row.starts[1] === c.text.indexOf(form) + c.k).map(({ c }) => c.k);
      console.log(`SCREEN ${JSON.stringify(form)} breaks at ${JSON.stringify(at)}`);
    }
  }

  // only the characters the page's face draws at its own width: a stand-in from another font has no fixed count
  const inFace = await app.evalJs(`(() => { const host = document.querySelector('.script-sheet'), span = document.createElement('span'); span.style.whiteSpace = 'pre'; host.appendChild(span);
    const wide = (c) => { span.textContent = c.repeat(10); return span.getBoundingClientRect().width; };
    const a = wide('a'), kept = ${JSON.stringify(OTHERS)}.filter((c) => Math.abs(wide(c) - a) < 0.5); span.remove(); return kept; })()`);
  console.log(`FACE keeps ${inFace.length} of ${OTHERS.length}; left out: ${JSON.stringify(OTHERS.filter((c) => !inFace.includes(c)).join(''))}`);
  const table = beside(inFace);
  const odd = [], seen = new Map();
  for (let from = 0; from < table.length; from += 600) {
    const part = table.slice(from, from + 600);
    const { rows } = await draw(`hw-beside-${from}`, part);
    part.forEach((c, i) => {
      const row = rows[i] || { text: '', starts: [] };
      if (row.text !== c.text) { changed.push({ set: 'beside', i: from + i, want: c.text, got: row.text }); odd.push(c); return; }
      const mine = counted(c.text, c.t);
      if (JSON.stringify(mine) !== JSON.stringify(row.starts)) odd.push(c);
      const key = `${c.d} ${c.side} ${c.k}`;
      if (row.starts[1] === c.text.indexOf(c.form) + c.k) seen.set(key, (seen.get(key) || '') + c.x);
    });
  }
  for (const d of DASHES) for (const [side, , at] of SIDES) for (const k of at) console.log(`BESIDE dash=U+${d.charCodeAt(0).toString(16).padStart(4, '0')} ${side} at ${k}: screen breaks for ${JSON.stringify(seen.get(`${d} ${side} ${k}`) || '')}`);
  ok('HW6: every such character beside each dash: the ledger starts its lines where the screen does', table.length > 1000 && odd.length === 0, { cases: table.length, differ: odd.length, first: odd.slice(0, 5).map((w) => w.form) });

  const page = await draw('hw-page', ONE_PAGE);
  const lines = 1 + page.rows.reduce((n, r) => n + r.starts.length, 0) + ONE_PAGE.length;
  ok('HW4: a script the screen draws in 52 lines is one page', lines === 52 && page.sheets === 1, { screenLines: lines, sheets: page.sheets });
  ok('HW5 (control): drawing changes no element\'s text', changed.length === 0 && page.rows.every((r) => r.text === SHORT), { changed: changed.slice(0, 3) });
  return checks;
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 600)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
const EXPECTED = 6;
const all = checks.length === EXPECTED;
if (!all) console.log(`COUNT: ${checks.length} checks ran, ${EXPECTED} expected`);
console.log(passed === checks.length && all ? `\nSCRIPT-HYPHEN-WRAP VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-HYPHEN-WRAP VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length && all ? 0 : 1);
