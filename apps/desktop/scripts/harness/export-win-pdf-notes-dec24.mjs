// EXPORT: A PDF'S FOOTNOTES STAND AT THE FOOT OF THE PAGE THAT CITES THEM, IN THE WINDOW'S OWN PAGES (Fable, Dec 23, 11:56 pm). A Page she wrote with two footnotes and an endnote, long enough for two
// pages; the window's PDF preview draws the very pages the file is written from.
//   PN1  page 1 shows the note it cites at its foot, small, under a short rule, and not the second page's
//   PN2  page 2 shows its own note at its foot, and the endnote after her last words
//   PN3  the PDF is written
//   PN0  every page opened and every control was reached
// Run: node scripts/harness/export-win-pdf-notes-dec24.mjs (from apps/desktop, after pnpm build:web)
import fs from 'node:fs';
import path from 'node:path';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NAMES = ['PN1', 'PN2', 'PN3', 'PN0'];
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : '');
const PS = { margins: 'normal', lineSpacing: 1.6, pageNumbers: { on: true, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' } };
const SEA = 'The ferry had not run since the spring tides, and the keeper of the landing wrote each day in a book that nobody else was meant to read.';
const paras = (n) => Array.from({ length: n }, (_, i) => `${SEA} That was the ${i + 1} morning.`).join('\n\n');
const TEXT = `The ledgers agree on one thing.[^1] ${SEA}\n\n${paras(11)}\n\nThree books survive from the landing.[^2] The third was rebound.[^e1]\n\n${SEA}\n\n[^1]: Two skippers gave the date in the same words.\n[^2]: Tonnage is given in the old measure.\n[^e1]: The book was rebound in the thirties.`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const unreached = []; const shut = [];
  const at = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel, wait = 600) => { const p = await at(sel); if (!p) { unreached.push(sel); return false; } await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); return true; };
  const frame = async (name) => { if (!FRAMES) return; const shot = await app.cdp('Page.captureScreenshot', { format: 'png' }); const data = shot.data ?? shot.result?.data; fs.mkdirSync(FRAMES, { recursive: true }); fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(data, 'base64')); };
  const fresh = async () => {
    await ev('window.__was = 1; null');
    await app.reload();
    return until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  };
  /** The sheet on show: its words line by line (top to bottom, each with its size), and its drawn lines. */
  const sheet = () => ev(`(() => { const s = document.querySelector('[data-export-window] svg[data-export-sheet="pdf"]'); if (!s) return null;
    const by = new Map(); for (const t of s.querySelectorAll('text')) { const y = Math.round(+t.getAttribute('y') * 10) / 10, size = +t.getAttribute('font-size'); const k = [...by.keys()].find((v) => Math.abs(v - y) <= 4.5) ?? y; if (!by.has(k)) by.set(k, []); by.get(k).push({ x: +t.getAttribute('x'), size, text: t.textContent }); }
    const rows = [...by.entries()].sort((a, b) => a[0] - b[0]).map(([y, rs]) => ({ y, size: Math.max(...rs.map((r) => r.size)), text: rs.sort((a, b) => a.x - b.x).map((r) => r.text).join('') }));
    const lines = [...s.querySelectorAll('line')].map((l) => ({ x1: +l.getAttribute('x1'), x2: +l.getAttribute('x2'), y: +l.getAttribute('y1'), drawn: getComputedStyle(l).stroke !== 'none' }));
    return { rows, lines }; })()`);
  /** The rule over the notes and what stands under it (sheet y runs down). */
  const foot = (s) => { const rule = s?.lines.find((l) => Math.abs(l.x1 - 72) < 0.5 && Math.abs(l.x2 - 216) < 0.5); const body = s ? s.rows.filter((r) => r.y < 730) : []; return { rule, above: rule ? body.filter((r) => r.y < rule.y) : body, under: rule ? body.filter((r) => r.y > rule.y) : [] }; };

  const tag = Date.now().toString(36), id = `pn-${tag}`;
  await app.emulateDpr(1, 2560, 1250);
  await ev("location.hash = '#/'; null"); await sleep(400);
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-version','9'); localStorage.setItem('wrizo-theme-preview','1'); localStorage.setItem('wrizo-theme','machina'); null`);
  await fresh();
  await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(TEXT)}, origin: 'loose', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' });
    W.wrizoPatchEntry(${J(id)}, { pageSettings: ${J({ ...PS, name: 'The Third Book' })} }); W.wrizoFlushNow(); return null; })()`);
  await fresh();
  await ev("window.machina2Clock?.('23:00'); null");
  await ev("window.__blobs = []; const keep = URL.createObjectURL.bind(URL); URL.createObjectURL = (b) => { const u = keep(b); if (b instanceof Blob) window.__blobs.push(b); return u; }; HTMLAnchorElement.prototype.click = function () {}; null");
  await ev(`localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); location.hash = '#/page/${id}'; null`);
  if (!(await until(`location.hash.includes(${J(id)}) && !!document.querySelector('.forward-only-editor') && document.documentElement.getAttribute('data-theme') === 'machina' && !document.querySelector('.wz-splash')`, 'the page', 60000))) shut.push(id);
  await sleep(1200);
  await app.keyCombo('e', { shift: true }); await sleep(900);
  if (!(await until("!!document.querySelector('[data-export-window] [data-export-way=\"pdf\"]')", 'the window', 10000))) shut.push('window');
  await press('[data-export-way="pdf"] .wz-export-pick', 900);
  await until("!!document.querySelector('[data-export-window] svg[data-export-sheet=\"pdf\"] line')", 'the sheet', 20000);
  const s1 = await sheet();
  await frame('export-pdf-notes-p1-machina-2560');
  const f1 = foot(s1);
  ok('PN1 page 1 shows the note it cites at its foot, small, under a short rule, and not the second page\'s', !!f1.rule && f1.rule.drawn && f1.under.length === 1 && f1.under[0].size === 10 && f1.under[0].text === '1 Two skippers gave the date in the same words.'
    && f1.above.some((r) => r.text.includes('one thing.1')) && !s1.rows.some((r) => r.text.includes('old measure')), { rule: f1.rule, under: f1.under, last: f1.above.slice(-2) });
  const next = await ev("(() => { const b = [...document.querySelectorAll('[data-export-window] [data-export-pager] button')].pop(); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
  if (next) { await app.mouseMove(next.x, next.y); await app.mouseDown(next.x, next.y); await app.mouseUp(next.x, next.y); await sleep(700); } else unreached.push('the pager');
  const s2 = await sheet();
  await frame('export-pdf-notes-p2-machina-2560');
  const f2 = foot(s2);
  ok('PN2 page 2 shows its own note at its foot, and the endnote after her last words', !!f2.rule && f2.under.length === 1 && f2.under[0].text === '2 Tonnage is given in the old measure.' && f2.above.some((r) => r.text.includes('the landing.2'))
    && f2.above.at(-1).text === 'i The book was rebound in the thirties.' && !s2.rows.some((r) => r.text.includes('Two skippers')), { rule: f2.rule, under: f2.under, last: f2.above.slice(-3) });
  await press('[data-export-window] [data-export-quick="pdf"]', 400);
  const wrote = await until("window.__blobs.some((b) => b.type === 'application/pdf')", 'the PDF', 30000);
  ok('PN3 the PDF is written', wrote, {});
  await app.emulateDpr(1, 1366, 768);
  await sleep(900);
  await frame('export-pdf-notes-machina-1366');
  ok('PN0 every page opened and every control was reached', unreached.length === 0 && shut.length === 0, { unreached, shut });
});

for (const name of NAMES) {
  const c = checks.find((x) => x.name.startsWith(name + ' '));
  if (!c) console.log(`FAIL  ${name} never ran`);
  else console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`);
}
const failed = NAMES.filter((n) => !checks.some((c) => c.name.startsWith(n + ' ') && c.pass));
console.log(failed.length ? `\nEXPORT-WIN-PDF-NOTES-DEC24 VERIFY: FAIL - ${failed.length}/${NAMES.length} failed` : `\nEXPORT-WIN-PDF-NOTES-DEC24 VERIFY: PASS (${NAMES.length} checks)`);
process.exit(failed.length ? 1 : 0);
