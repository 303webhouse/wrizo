// FIGURES TIP 0, THE SHEETS (Fable, Dec 23: "What I judge is sheets 16 and 17, redrawn by the code, 17 in colour"). The drawer and the captions are run in node and what they return is laid on a page of
// the app (for its fonts), then pictured at 2560 x 1250: sheet 16 (one chart and one table under five guides), sheet 17 (the four kinds, on white paper), the same four on a dark page, and a sheet of
// hard cases. With the real fonts it also measures what the browserless check can only estimate: no label stands on another and none leaves its drawing.
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/figures-chart-sheets-dec23.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { withHarness } from '../runtime-verify.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const load = async (name) => {
  const res = await esbuild.build({ stdin: { contents: `export * from './store/${name}';`, resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
};
const { drawChart } = await load('chartDraw');
const { captionLines } = await load('figureCaptions');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${JSON.stringify(detail).slice(0, 400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rows = (pairs) => pairs.map(([label, value]) => ({ label, value }));
const MONTHS = rows([['Jan', 41], ['Feb', 38], ['Mar', 52], ['Apr', 77], ['May', 104], ['Jun', 131], ['Jul', 142], ['Aug', 139], ['Sep', 118], ['Oct', 86], ['Nov', 57], ['Dec', 44]]);
const WHO = rows([['Harbour board', 180], ['Town', 95], ['Insurers', 60], ['Berth fees', 25]]);
const DEPTH = [3.4, 3.6, 3.1, 2.9, 3.3, 2.6, 2.4, 2.1, 1.2].map((value, i) => ({ label: `Berth ${i + 1}`, value }));
const TABLE = [['Book', 'Kept by', 'Boats'], ['Office ledger', 'The clerk', '1,029'], ['Board copy', 'The board', '1,029'], ['Quay book', 'The harbourmaster', '1,030']];

const head = (title) => `<div style="position:absolute;left:44px;top:34px;font:600 25px 'IBM Plex Mono',monospace;color:#E6E9EC">${title}</div>`;
const sheet = (inner) => `<div id="sheets" style="position:fixed;inset:0;z-index:2147483647;background:#22262B;overflow:hidden">${inner}</div>`;
const lines = (side, guide) => side.map((line) => `<div style="margin:6px 0;line-height:${guide === 'APA' || guide === 'MLA' ? 1.75 : 1.35}">${line.map((s) => (s.b ? `<b>${esc(s.t)}</b>` : s.i ? `<i>${esc(s.t)}</i>` : esc(s.t))).join('')}</div>`).join('');

function sheet16() {
  const cols = [['APA', 'Papers'], ['MLA', 'Papers'], ['Chicago', 'Papers'], ['None', 'Memos, reports, anything without a guide'], ['AP', 'Articles']];
  const W = 2560, x0 = 44, gp = 28, cw = (W - 2 * x0 - 4 * gp) / 5;
  return sheet(head('The same chart and the same table, as each guide sets them') + cols.map(([g, sub], i) => {
    const ap = g === 'AP';
    const fig = g === 'Chicago' ? 'Boats landed on the north quay, by month, 1841' : ap ? 'Boats landed on the north quay in 1841, by month.' : 'Boats Landed on the North Quay, by Month, 1841';
    const tab = g === 'Chicago' ? 'The three harbour books, 1841' : ap ? 'The three harbour books of 1841 do not agree.' : 'The Three Harbour Books, 1841';
    const fnote = { APA: 'Counted from the office ledger.', MLA: 'Varn Harbour Office, Landing Book, North Quay, 1841.', Chicago: 'Varn Harbour Office, “Landing Book, North Quay,” 1841.', None: 'Counted from the office ledger.', AP: '' }[g];
    const tnote = { APA: 'The quay book is the only one kept on the quay.', MLA: 'R. Alder, Tide and Ledger, 2019, p. 90.', Chicago: 'Alder, Tide and Ledger, 90.', None: 'The quay book is the only one kept on the quay.', AP: '' }[g];
    const cf = captionLines(g, { kind: 'figure', number: 1, caption: fig, note: fnote }), ct = captionLines(g, { kind: 'table', number: 1, caption: tab, note: tnote });
    const chart = drawChart({ kind: 'bars', rows: MONTHS, xName: ap ? '' : 'Month', yName: 'Boats landed' }, { width: cw - 68, height: 258, fontSize: 14 });
    const table = `<table style="width:100%;border-collapse:collapse;border-top:1px solid #1B1E21;border-bottom:1px solid #1B1E21;font-size:16px">${TABLE.map((r, k) => `<tr>${r.map((c, j) => `<${k ? 'td' : 'th'} style="text-align:${j === 2 ? 'right' : 'left'};padding:6px 4px;${k ? '' : 'border-bottom:1px solid #1B1E21'}">${c}</${k ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`;
    const fam = g === 'None' || ap ? "'Source Sans 3 Variable',sans-serif" : "'Crimson Pro',serif";
    return `<div style="position:absolute;left:${x0 + i * (cw + gp)}px;top:104px;width:${cw}px"><div style="font:600 20px 'IBM Plex Mono',monospace;color:#E6E9EC">${g}</div><div style="font:14px 'IBM Plex Mono',monospace;color:#A3ABB3;margin:4px 0 16px;white-space:nowrap">${sub}</div>
      <div style="background:#FBFBFA;color:#1B1E21;height:900px;padding:34px;font-family:${fam};font-size:17px"><div style="height:500px">${lines(cf.above, g)}${chart.svg}${lines(cf.below, g)}</div>${lines(ct.above, g)}${table}${lines(ct.below, g)}</div></div>`;
  }).join(''));
}
function four(title, target, paper, ink) {
  const kinds = [['Bars', { kind: 'bars', rows: MONTHS, xName: 'Month', yName: 'Boats landed' }], ['Line', { kind: 'line', rows: MONTHS, xName: 'Month', yName: 'Boats landed' }],
    ['Pie', { kind: 'pie', rows: WHO }], ['Dots', { kind: 'dots', rows: DEPTH, yName: 'Metres at low water' }]];
  return sheet(head(title) + kinds.map(([name, data], i) => {
    const d = drawChart(data, { width: 1060, height: 370, fontSize: 17, target });
    return `<div style="position:absolute;left:${44 + (i % 2) * 1248}px;top:${96 + Math.floor(i / 2) * 556}px;width:1224px;height:532px;background:${paper};color:${ink}"><div style="position:absolute;left:82px;top:30px;font:600 15px 'IBM Plex Mono',monospace">${name}</div><div style="position:absolute;left:82px;top:78px">${d.svg}</div></div>`;
  }).join(''));
}
function hard() {
  const slices = (k) => rows(Array.from({ length: k }, (_, i) => [`Part ${i + 1}`, 14 - i]));
  const cases = [['Pie of seven', { kind: 'pie', rows: slices(7) }], ['Pie of eight, one big and seven thin', { kind: 'pie', rows: rows([['The big one', 500], ...Array.from({ length: 7 }, (_, i) => [`Small part ${i + 1}`, 3])]) }],
    ['Long names', { kind: 'bars', rows: rows([['Replace the rings on the north quay', 140], ['Rings and capstones, both quays', 360], ['Extend the east quay by forty metres and deepen the berth beside it', 910]]) }],
    ['Below zero', { kind: 'bars', rows: rows([['Spring', 80], ['Summer', -40], ['Autumn', 25], ['Winter', -10]]), yName: 'Change' }],
    ['Sixty points', { kind: 'line', rows: rows(Array.from({ length: 60 }, (_, i) => [`Week ${i + 1}`, (i * 37) % 101])) }],
    ['Nine slices: no pie', { kind: 'pie', rows: slices(9) }]];
  return sheet(head('Hard cases') + cases.map(([name, data], i) => {
    const d = drawChart(data, { width: 740, height: 380, fontSize: 16 });
    return `<div style="position:absolute;left:${44 + (i % 3) * 832}px;top:${96 + Math.floor(i / 3) * 556}px;width:808px;height:532px;background:#FFFFFF;color:#1B1E21;overflow:hidden"><div style="position:absolute;left:34px;top:24px;font:600 15px 'IBM Plex Mono',monospace">${name}</div><div style="position:absolute;left:34px;top:64px">${d.svg}</div></div>`;
  }).join(''));
}
// her pick (Nick, Dec 23, 4:08 pm): the same pie in the eight, in one of them, in Sea, in ink and in a colour of her own; then eight slices of one colour, and a colour the page would lose
function picks() {
  const eight = rows(Array.from({ length: 8 }, (_, i) => [`Part ${i + 1}`, 14 - i]));
  const cases = [['The eight', 'set', WHO], ['One of the eight: Ink Blue', '#274D95', WHO], ['One of the eight: Sea', '#229E97', WHO], ['Ink', 'ink', WHO], ['Her own colour, eight slices', '#7A2E8E', eight], ['Ink, eight slices', 'ink', eight]];
  return sheet(head('Her pick of colours') + cases.map(([name, colours, data], i) => {
    const d = drawChart({ kind: 'pie', rows: data, colours }, { width: 740, height: 380, fontSize: 16 });
    return `<div style="position:absolute;left:${44 + (i % 3) * 832}px;top:${96 + Math.floor(i / 3) * 556}px;width:808px;height:532px;background:#FFFFFF;color:#1B1E21;overflow:hidden"><div style="position:absolute;left:34px;top:24px;font:600 15px 'IBM Plex Mono',monospace">${name}</div><div style="position:absolute;left:34px;top:64px">${d.svg}</div></div>`;
  }).join(''));
}
// with the page's own fonts: every label inside its drawing, none on another (turned names stand alone in their column)
const measured = `(() => { const out = []; let n = 0; let i = 0; for (const svg of document.querySelectorAll('#sheets svg')) { i++; const v = svg.viewBox.baseVal; const boxes = [...svg.querySelectorAll('text')].filter((t) => !t.hasAttribute('data-turned')).map((t) => { const b = t.getBBox(); n++; return { x0: b.x, x1: b.x + b.width, y0: b.y + b.height * 0.18, y1: b.y + b.height * 0.82, w: t.textContent }; });
  for (let a = 0; a < boxes.length; a++) { const p = boxes[a]; if (p.x0 < -2 || p.x1 > v.width + 2 || p.y0 < -2 || p.y1 > v.height + 2) out.push({ svg: i, out: p.w }); for (let c = a + 1; c < boxes.length; c++) { const q = boxes[c]; if (p.x0 < q.x1 - 1 && q.x0 < p.x1 - 1 && p.y0 < q.y1 - 1 && q.y0 < p.y1 - 1) out.push({ svg: i, clash: [p.w, q.w] }); } } }
  return { n, out: out.slice(0, 6), count: out.length, svgs: i, font: document.fonts.check("14px 'Source Sans 3 Variable'") }; })()`;

await withHarness(async (app) => {
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'figures-sheets');
  fs.mkdirSync(dir, { recursive: true });
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await app.waitFor('!!document.body', { label: 'page', timeout: 15000 });
  await sleep(2500);
  const show = async (name, html) => {
    await app.evalJs(`(() => { document.getElementById('sheets')?.remove(); document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(html)}); return null; })()`);
    await app.evalJs("document.fonts.ready.then(() => null)");
    await sleep(900);
    const m = await app.evalJs(measured);
    ok(`${name}: ${m.n} labels in ${m.svgs} drawings, none outside and none on another (the page's own fonts: ${m.font})`, m.count === 0 && m.n > 0, m.out);
    fs.writeFileSync(path.join(dir, `${name}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  };
  await show('sheet-16-captions', sheet16());
  await show('sheet-17-four-kinds', four('The four kinds, in colour on white paper', 'print', '#FFFFFF', '#1B1E21'));
  await show('sheet-17-dark', four('The four kinds on a dark page', 'dark', '#161A1D', '#E6E9EC'));
  await show('sheet-hard-cases', hard());
  await show('sheet-her-pick', picks());
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIGURES-CHART SHEETS: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
