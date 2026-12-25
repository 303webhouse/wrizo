// FIGURES TIP 0, BROWSERLESS (Fable, Dec 23, 11:06 am: "the chart drawer and the captions, pure, no screen"; figures-build-brief-dec23.md, sections 1-4). Rows in, a drawing out, four kinds, for the
// page, for print and for Word's image; the captions by guide (APA, MLA, Chicago, None, AP). The drawings it follows are sheets 16 and 17 of the Wrizors' third set, 17 in colour (Nick's F1).
//   Z  ZERO       a chart is measured from zero: a bar's length is its number's share; a number below zero hangs below the zero line
//   L  LABELS     the highest and the lowest carry their number (all of them when there are six or fewer); long names lay the bars on their side, each numbered
//   C  COLOUR     bars, a line and dots are one colour, the first; a pie takes the eight in order, a pie of seven takes violet sixth and green seventh; the dark set on a dark page; her words are never in a chart's colour
//   P  PIE        more than eight slices, a number below zero or nothing but zero: no pie, and why; the percents add to 100; every slice has its name and percent beside it and an edge
//   W  WORDS      what she typed is only ever text (escaped); the alt text holds every name and number
//   R  ROOM       no label stands on another or outside the drawing (a pie of eight thin slices, sixty points, forty names)
//   K  CAPTIONS   each guide's words, letter for letter with sheet 16
//   U  PURE       the same rows give the same drawing; the two files read no page and write nothing; nothing reads them yet
// Run: node scripts/harness/figures-chart-unit-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const lf = (s) => s.split('\r\n').join('\n');
const J = JSON.stringify;
const read = (f) => (fs.existsSync(f) ? lf(fs.readFileSync(f, 'utf8')) : null);
const DRAW = path.join(SRC, 'store', 'chartDraw.ts');
const CAPS = path.join(SRC, 'store', 'figureCaptions.ts');
let n = 0;

const load = async (name, src) => {
  if (src === null) return { error: `store/${name}.ts is not there` };
  try {
    const res = await esbuild.build({ stdin: { contents: `export * from './store/${name}';`, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: new RegExp(`store[\\\\/]${name}\\.ts$`) }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 160) }; }
};

// ---- reading a drawing back ------------------------------------------------------------------------------------------------
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const tags = (svg, name) => [...svg.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => attrs(m[0]));
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const texts = (svg) => [...svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].map((m) => {
  const a = attrs(`<text${m[1]}>`);
  const inner = m[2];
  return { ...a, x: Number(a.x), y: Number(a.y), size: Number(a['font-size']), anchor: a['text-anchor'] || 'start', words: unesc(inner.replace(/<[^>]*>/g, '')), raw: inner };
});
// every tag opens and closes, and no stray '<' stands in the text
const wellFormed = (svg) => {
  const stack = [];
  const re = /<\/?([a-zA-Z][\w:-]*)\b[^<>]*?(\/?)>|</g;
  let m;
  while ((m = re.exec(svg))) {
    if (m[0] === '<') return `a stray < at ${m.index}`;
    if (m[0].startsWith('</')) { if (stack.pop() !== m[1]) return `</${m[1]}> closes nothing`; } else if (m[2] !== '/') stack.push(m[1]);
  }
  return stack.length ? `<${stack.at(-1)}> is never closed` : '';
};
// a label's box, by the drawer's own measure (mod.textWidth); a turned label is skipped (it is the y name, alone in its column)
const boxes = (mod, svg) => texts(svg).filter((t) => t['data-turned'] === undefined).map((t) => {
  const w = mod.textWidth(t.words, t.size);
  const x = t.anchor === 'middle' ? t.x - w / 2 : t.anchor === 'end' ? t.x - w : t.x;
  return { x0: x, x1: x + w, y0: t.y - t.size * 0.78, y1: t.y + t.size * 0.22, words: t.words };
});
const clashes = (bs) => { const out = []; for (let i = 0; i < bs.length; i++) for (let k = i + 1; k < bs.length; k++) { const a = bs[i], b = bs[k]; if (a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5) out.push([a.words, b.words]); } return out; };
const viewBox = (svg) => (attrs(svg.match(/<svg\b[^>]*>/)[0]).viewBox || '0 0 0 0').split(' ').map(Number);

const MONTHS = [['Jan', 41], ['Feb', 38], ['Mar', 52], ['Apr', 77], ['May', 104], ['Jun', 131], ['Jul', 142], ['Aug', 139], ['Sep', 118], ['Oct', 86], ['Nov', 57], ['Dec', 44]].map(([label, value]) => ({ label, value }));
const WHO = [['Harbour board', 180], ['Town', 95], ['Insurers', 60], ['Berth fees', 25]].map(([label, value]) => ({ label, value }));
const DEPTH = [3.4, 3.6, 3.1, 2.9, 3.3, 2.6, 2.4, 2.1, 1.2].map((value, i) => ({ label: `Berth ${i + 1}`, value }));
const COST = [['Replace the rings on the north quay', 140], ['Rings and capstones, both quays', 360], ['Extend the east quay by forty metres', 910]].map(([label, value]) => ({ label, value }));
const slices = (k) => Array.from({ length: k }, (_, i) => ({ label: `Part ${i + 1}`, value: 10 + i }));
// PARKED (Fable, Dec 23, 3:49 pm: the Wrizors' own eight take the place of the starting set):
// const LIGHT = ['#257DE0', '#F47230', '#00B894', '#F2A600', '#EE7FAC', '#008A17', '#6A4CE2', '#EC4647'];
// const DARK = ['#338CED', '#E76624', '#00A888', '#D28E05', '#E24D8B', '#0AAC23', '#9887EF', '#EB6263'];
// SUCCESSOR: Ink Blue, Clay, Pine, Ochre, Plum, Sea, Madder, Heather
const LIGHT = ['#274D95', '#D27B38', '#2C784B', '#BE8619', '#965580', '#229E97', '#A83C38', '#8D83CB'];
const DARK = ['#3D73C9', '#DD7F33', '#46A27C', '#C69424', '#AA6894', '#39B2A9', '#AE3F3D', '#A191D7'];
// on a light page a colour is laid on it as ink (themes-marks-figures-dec23.md, line 2): each channel by the page's own, worked out and not blended
const onPage = (hex, paper = '#FBFBFA') => '#' + [1, 3, 5].map((i) => Math.round((parseInt(hex.slice(i, i + 2), 16) * parseInt(paper.slice(i, i + 2), 16)) / 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const INKED = LIGHT.map((c) => onPage(c));
// a colour's lightness to the eye (OKLab L)
const okL = (hex) => { const lin = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s; };
const even = (cols) => { const L = cols.map(okL), d = L.slice(1).map((v, i) => v - L[i]); return d.every((x) => x > 0.04) && Math.max(...d) - Math.min(...d) < 0.012; };
const spread = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v); };
const size = { width: 560, height: 300, fontSize: 13 };

async function run(label, drawSrc, capsSrc) {
  const fails = [];
  const ok = (name, pass, detail = '') => { if (!pass) fails.push(`${name}${detail ? '  [' + String(typeof detail === 'string' ? detail : J(detail)).slice(0, 260) + ']' : ''}`); if (label === 'REAL') console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : J(detail)).slice(0, 260)}]`}`); };
  const M = await load('chartDraw', drawSrc);
  const C = await load('figureCaptions', capsSrc);
  if (M.error || C.error) { ok('the two files build', false, M.error || C.error); return fails; }
  const draw = (kind, rows, more = {}) => M.drawChart({ kind, rows, xName: more.xName, yName: more.yName }, { ...size, ...more });
  const KINDS = [['bars', MONTHS], ['line', MONTHS], ['pie', WHO], ['dots', DEPTH], ['bars', COST]];

  ok('W1 every drawing is well formed, for the page, for print and for Word', KINDS.every(([k, r]) => ['light', 'dark', 'print', 'word'].every((target) => { const d = draw(k, r, { target }); return d.ok && !wellFormed(d.svg); })), KINDS.map(([k, r]) => wellFormed(draw(k, r).svg)).filter(Boolean));

  // Z: the bars' lengths are the numbers' shares, from zero
  const bars = draw('bars', MONTHS, { xName: 'Month', yName: 'Boats landed' });
  const rects = tags(bars.svg, 'rect').filter((r) => r['data-mark'] !== undefined);
  const unit = rects.length ? Number(rects[0].height) / 41 : 0;
  ok('Z1 a bar is as long as its number, measured from zero', rects.length === 12 && rects.every((r, i) => Math.abs(Number(r.height) - MONTHS[i].value * unit) < 0.3), rects.map((r) => r.height));
  ok('Z2 the scale says 0 and reaches past the highest', texts(bars.svg).some((t) => t.words === '0') && texts(bars.svg).some((t) => t.words === '150'), texts(bars.svg).map((t) => t.words));
  const below = draw('bars', [{ label: 'a', value: 8 }, { label: 'b', value: -4 }]);
  const br = tags(below.svg, 'rect').filter((r) => r['data-mark'] !== undefined);
  ok('Z3 a number below zero hangs below the zero line, at its own share', br.length === 2 && Math.abs(Number(br[0].y) + Number(br[0].height) - Number(br[1].y)) < 0.3 && Math.abs(Number(br[0].height) - 2 * Number(br[1].height)) < 0.5, br);
  // a number below zero wears a true minus (Fable, Dec 23, 1:28 pm), in the labels, on the scale and in the description
  const deep = draw('bars', Array.from({ length: 9 }, (_, i) => ({ label: `p${i}`, value: (i - 4) * 10, text: String((i - 4) * 10) })));
  const said = [...texts(deep.svg).map((t) => t.words), deep.alt, texts(below.svg).map((t) => t.words).join(' '), below.alt, draw('line', [{ label: 'a', value: -3.5, text: '-3.5' }, { label: 'b', value: 2 }]).alt];
  ok('Z4 a number below zero is written with a true minus, never a hyphen', said.every((s) => !/(^|[\s(])-\d/.test(s)) && said.some((s) => s.includes('−40')) && below.alt.includes('−4') && said.at(-1).includes('−3.5'), said.filter((s) => /-\d|−/.test(s)).slice(0, 6));
  // L
  const nums = (d) => texts(d.svg).filter((t) => t['data-value'] !== undefined).map((t) => t.words);
  ok('L1 with twelve, the highest and the lowest carry their number', J(nums(bars).sort()) === J(['142', '38']), nums(bars));
  ok('L2 with six or fewer, all do', J(nums(draw('bars', WHO))) === J(['180', '95', '60', '25']), nums(draw('bars', WHO)));
  const cost = draw('bars', COST);
  const cr = tags(cost.svg, 'rect').filter((r) => r['data-mark'] !== undefined);
  ok('L3 long names lay the bars on their side, and each carries its number', cr.length === 3 && cr.every((r) => Number(r.width) > Number(r.height)) && J(nums(cost)) === J(['140', '360', '910']), { nums: nums(cost), cr });
  ok('L4 thousands are set off, and a number keeps the decimals she typed', nums(draw('bars', [{ label: 'a', value: 1029, text: '1029' }, { label: 'b', value: 3.14, text: '3.14' }])).join() === '1,029,3.14', nums(draw('bars', [{ label: 'a', value: 1029, text: '1029' }, { label: 'b', value: 3.14, text: '3.14' }])));
  // C
  const fills = (d) => [...tags(d.svg, 'rect'), ...tags(d.svg, 'circle'), ...tags(d.svg, 'path')].filter((e) => e['data-mark'] !== undefined).map((e) => (e.fill && e.fill !== 'none' ? e.fill : e.stroke));
  ok('C1 bars, a line and dots are the first colour alone', ['bars', 'line', 'dots'].every((k) => { const f = fills(draw(k, k === 'dots' ? DEPTH : MONTHS)); return f.length > 0 && f.every((c) => c === INKED[0]); }), ['bars', 'line', 'dots'].map((k) => fills(draw(k, MONTHS)).slice(0, 3)));
  ok('C2 a pie takes the eight in order', J(fills(draw('pie', slices(8)))) === J(INKED), fills(draw('pie', slices(8))));
  // PARKED (Fable, Dec 23, 3:49 pm: "no more swapping of the sixth and seventh"):
  // ok('C3 a pie of seven takes violet sixth and green seventh', J(fills(draw('pie', slices(7)))) === J([...LIGHT.slice(0, 5), LIGHT[6], LIGHT[5]]), fills(draw('pie', slices(7))));
  ok('C3 a pie of any size from two to eight takes them in order', [2, 3, 4, 5, 6, 7, 8].every((k) => J(fills(draw('pie', slices(k)))) === J(INKED.slice(0, k))), fills(draw('pie', slices(7))));
  // her own pick (Nick, Dec 23, 4:08 pm): one of the eight, ink, or a colour of her own, saved with the chart
  const pick = (kind, rowsIn, colours, more = {}) => M.drawChart({ kind, rows: rowsIn, colours }, { ...size, ...more });
  const sea = fills(pick('pie', slices(8), LIGHT[5])), inked = fills(pick('pie', slices(5), 'ink')), own = fills(pick('pie', WHO, '#7A2E8E'));
  ok('C6 one colour makes a pie of steps of it, dark to light, even to the eye', sea.length === 8 && even(sea) && own.length === 4 && even(own) && sea.every((c) => spread(c) > 30), { sea, own });
  ok('C7 ink does the same in greys', inked.length === 5 && even(inked) && inked.every((c) => spread(c) <= 4), inked);
  ok('C8 on bars, a line and dots it is simply the colour, as she picked it', ['bars', 'line', 'dots'].every((k) => fills(pick(k, DEPTH, '#7A2E8E')).every((c) => c === '#7A2E8E') && fills(pick(k, DEPTH, LIGHT[3])).every((c) => c === INKED[3])) && fills(pick('bars', DEPTH, 'ink')).every((c) => c === M.CHART_INKS.light.ink), [fills(pick('bars', DEPTH, '#7A2E8E'))[0], fills(pick('bars', DEPTH, 'ink'))[0]]);
  const faint = pick('bars', DEPTH, '#FDFDF8'), ring = tags(faint.svg, 'rect').filter((r) => r['data-mark'] !== undefined);
  ok('C9 a colour that can\'t be seen on the page keeps an edge, and is not changed', ring.length === 9 && ring.every((r) => r.fill === '#FDFDF8' && r.stroke && r.stroke !== 'none') && tags(pick('bars', DEPTH, LIGHT[0]).svg, 'rect').every((r) => !r.stroke), ring[0]);
  ok('C10 what is not a colour is the full set', J(fills(pick('pie', WHO, 'red"/><x'))) === J(INKED.slice(0, 4)) && J(fills(pick('pie', WHO, 'set'))) === J(INKED.slice(0, 4)) && !wellFormed(pick('pie', WHO, '"><script>').svg));
  ok('C4 a dark page takes the dark set; print and Word always the first', J(fills(draw('pie', slices(8), { target: 'dark' }))) === J(DARK) && J(fills(draw('pie', slices(8), { target: 'print' }))) === J(LIGHT) && J(fills(draw('pie', slices(8), { target: 'word' }))) === J(LIGHT));
  const arbor = { ink: '#3B3326', soft: '#6B5F4E', grid: '#E2D9C8', axis: '#A2937C', paper: '#F3EDE1' };
  ok('C11 on Arbor\'s page each of the eight is the ink it makes there, letter for letter with the note; print and Word keep the true eight', J(fills(draw('pie', slices(8), { inks: arbor }))) === J(['#254883', '#C87231', '#2A7042', '#B57D16', '#8F4F71', '#209385', '#A03831', '#867AB3']) && J(fills(draw('pie', slices(8), { target: 'print', inks: { ...arbor, paper: '#FFFFFF' } }))) === J(LIGHT), fills(draw('pie', slices(8), { inks: arbor })));
  ok('C5 her words are never in a chart\'s colour', KINDS.every(([k, r]) => ['light', 'dark', 'print'].every((target) => texts(draw(k, r, { target, xName: 'x', yName: 'y' }).svg).every((t) => ![...LIGHT, ...DARK].includes(t.fill)))));
  // P
  ok('P1 nine slices, a number below zero or nothing but zero: no pie, and why', J([M.pieRefusal(slices(9)), M.pieRefusal([{ label: 'a', value: 3 }, { label: 'b', value: -1 }]), M.pieRefusal([{ label: 'a', value: 0 }]), M.pieRefusal(slices(8))]) === J(['many', 'negative', 'zero', null]), [M.pieRefusal(slices(9)), M.pieRefusal(slices(8))]);
  const nine = draw('pie', slices(9));
  ok('P7 more than eight says so in her words', draw('pie', slices(12)).say === 'Eight slices at most. You have 12.' && nine.say === 'Eight slices at most. You have 9.' && !draw('pie', slices(8)).say, [draw('pie', slices(12)).say]);
  ok('P2 a refused pie says why and draws the same rows as bars', nine.refused === 'many' && tags(nine.svg, 'rect').filter((r) => r['data-mark'] !== undefined).length === 9, nine.refused);
  const pct = (d) => texts(d.svg).filter((t) => t['data-slice'] !== undefined).map((t) => t.words);
  ok('P3 the four of sheet 17 read 50, 26, 17 and 7', J(pct(draw('pie', WHO))) === J(['Harbour board 50%', 'Town 26%', 'Insurers 17%', 'Berth fees 7%']), pct(draw('pie', WHO)));
  const thirds = pct(draw('pie', [{ label: 'a', value: 1 }, { label: 'b', value: 1 }, { label: 'c', value: 1 }]));
  ok('P4 the percents add to 100', thirds.reduce((s, w) => s + Number(w.match(/(\d+)%/)?.[1] ?? 0), 0) === 100, thirds);
  ok('P5 every slice has an edge', tags(draw('pie', WHO).svg, 'path').filter((e) => e['data-mark'] !== undefined).every((e) => e.stroke && e.stroke !== 'none' && Number(e['stroke-width']) >= 1) && tags(draw('pie', WHO, { target: 'print' }).svg, 'path').filter((e) => e['data-mark'] !== undefined).every((e) => e.stroke === '#FFFFFF'));
  const one = draw('pie', [{ label: 'All', value: 5 }]);
  ok('P6 one slice alone is a whole circle', tags(one.svg, 'circle').filter((e) => e['data-mark'] !== undefined).length === 1 && pct(one)[0] === 'All 100%', one.svg.slice(0, 200));
  // W
  const nasty = [{ label: '<script>alert("x")</script> & co', value: 2 }, { label: 'plain', value: 1 }];
  ok('W2 what she typed is only ever text', ['bars', 'line', 'pie', 'dots'].every((k) => { const d = draw(k, nasty, { xName: '<b>', yName: '"><img>', width: 900 }); return !wellFormed(d.svg) && !/<(script|img|b)\b/i.test(d.svg); }));
  ok('W3 the alt text holds every name and number, and the two column names', (() => { const a = draw('bars', MONTHS, { xName: 'Month', yName: 'Boats landed' }).alt; return MONTHS.every((r) => a.includes(`${r.label} ${r.value}`)) && a.includes('Boats landed') && a.includes('Month'); })(), bars.alt);
  // R
  const crowded = [['eight thin slices beside one', draw('pie', [{ label: 'The big one', value: 500 }, ...Array.from({ length: 7 }, (_, i) => ({ label: `Small part ${i + 1}`, value: 3 }))])],
    ['sixty points', draw('line', Array.from({ length: 60 }, (_, i) => ({ label: `Week ${i + 1}`, value: (i * 37) % 101 })))],
    ['forty names', draw('dots', Array.from({ length: 40 }, (_, i) => ({ label: `Station ${i + 1}`, value: (i * 13) % 29 })))],
    ['forty bars', draw('bars', Array.from({ length: 40 }, (_, i) => ({ label: `Station ${i + 1}`, value: (i * 13) % 29 })))],
    ['long names, narrow', draw('pie', COST, { width: 320 })], ['long names in bars, narrow', draw('bars', COST, { width: 320 })], ['the four of sheet 17', draw('pie', WHO)], ['twelve months', bars]];
  for (const [what, d] of crowded) {
    const b = boxes(M, d.svg), [, , w, h] = viewBox(d.svg);
    const c = clashes(b), out = b.filter((q) => q.x0 < -0.5 || q.x1 > w + 0.5 || q.y0 < -0.5 || q.y1 > h + 0.5);
    ok(`R1 ${what}: no label on another, none outside`, c.length === 0 && out.length === 0 && b.length > 0, { clash: c.slice(0, 3), out: out.slice(0, 2), w, h });
  }
  // a name that fits stands on one line: nothing is broken that had the room
  const whole = (d, rowsIn) => rowsIn.every((r) => texts(d.svg).some((t) => t.words.trim().startsWith(r.label)));
  ok('R2 a name that has the room is never broken (dots, bars on their side, a pie)', whole(draw('dots', DEPTH), DEPTH) && whole(draw('bars', COST, { width: 900 }), COST) && whole(draw('pie', WHO), WHO) && whole(draw('dots', DEPTH, { width: 1060 }), DEPTH), texts(draw('dots', DEPTH).svg).map((t) => t.words).slice(0, 6));
  // K: the captions of sheet 16
  const say = (g, kind, o) => { const c = C.captionLines(g, { kind, number: 1, ...o }); return [c.above, c.below].map((side) => side.map((line) => line.map((s) => (s.b ? `**${s.t}**` : s.i ? `_${s.t}_` : s.t)).join(''))); };
  const fig = 'Boats Landed on the North Quay, by Month, 1841', tab = 'The Three Harbour Books, 1841';
  const rows = [
    ['APA', 'figure', { caption: fig, note: 'Counted from the office ledger.' }, [['**Figure 1**', `_${fig}_`], ['_Note._ Counted from the office ledger.']]],
    ['APA', 'table', { caption: tab, note: 'The quay book is the only one kept on the quay.' }, [['**Table 1**', `_${tab}_`], ['_Note._ The quay book is the only one kept on the quay.']]],
    ['MLA', 'figure', { caption: fig, note: 'Varn Harbour Office, Landing Book, North Quay, 1841.' }, [[], [`Fig. 1. ${fig}. Varn Harbour Office, Landing Book, North Quay, 1841.`]]],
    ['MLA', 'table', { caption: tab, note: 'R. Alder, Tide and Ledger, 2019, p. 90.' }, [['Table 1', tab], ['Source: R. Alder, Tide and Ledger, 2019, p. 90.']]],
    ['Chicago', 'figure', { caption: 'Boats landed on the north quay, by month, 1841', note: 'Varn Harbour Office, “Landing Book, North Quay,” 1841.' }, [[], ['Figure 1. Boats landed on the north quay, by month, 1841. _Source:_ Varn Harbour Office, “Landing Book, North Quay,” 1841.']]],
    ['Chicago', 'table', { caption: 'The three harbour books, 1841', note: 'Alder, Tide and Ledger, 90.' }, [['Table 1. The three harbour books, 1841'], ['_Source:_ Alder, Tide and Ledger, 90.']]],
    ['None', 'figure', { caption: fig, note: 'Counted from the office ledger.' }, [[], [`**Figure 1.** ${fig}. Counted from the office ledger.`]]],
    ['None', 'table', { caption: tab, note: 'The quay book is the only one kept on the quay.' }, [[`**Table 1.** ${tab}`], ['The quay book is the only one kept on the quay.']]],
    ['AP', 'figure', { caption: 'Boats landed on the north quay in 1841, by month.' }, [[], ['Boats landed on the north quay in 1841, by month.']]],
    ['AP', 'table', { caption: 'The three harbour books of 1841 do not agree.' }, [['**The three harbour books of 1841 do not agree.**'], []]],
  ];
  for (const [g, kind, o, want] of rows) ok(`K1 ${g} ${kind}, as sheet 16 sets it`, J(say(g, kind, o)) === J(want), say(g, kind, o));
  ok('K2 with no caption and no note there is still the number, and nothing half-made', J([say('APA', 'figure', { caption: '' }), say('MLA', 'figure', { caption: '' }), say('Chicago', 'table', { caption: '' }), say('None', 'figure', { caption: '' }), say('AP', 'figure', { caption: '' })])
    === J([[['**Figure 1**'], []], [[], ['Fig. 1.']], [['Table 1'], []], [[], ['**Figure 1.**']], [[], []]]), [say('APA', 'figure', { caption: '' }), say('MLA', 'figure', { caption: '' }), say('Chicago', 'table', { caption: '' })]);
  ok('K3 a caption that ends its own way is not given another full stop', say('MLA', 'figure', { caption: 'Which book is right?' })[1][0] === 'Fig. 1. Which book is right?');
  // U
  ok('U1 the same rows give the same drawing', KINDS.every(([k, r]) => draw(k, r).svg === draw(k, r).svg));
  const kindsIn = (file) => (fs.readFileSync(file, 'utf8').match(/type ChartKind = ([^;]+);/)?.[1] ?? '').replace(/\s/g, '');
  ok('U4 the four kinds are the engine\'s four', kindsIn(DRAW).length > 0 && kindsIn(DRAW) === kindsIn(path.join(SRC, 'store', 'figures.ts')), [kindsIn(DRAW), kindsIn(path.join(SRC, 'store', 'figures.ts'))]);
  return fails;
}

const drawReal = read(DRAW), capsReal = read(CAPS);
const fails = await run('REAL', drawReal, capsReal);
const pure = (src) => !!src && !/\b(window|document|localStorage|fetch|Date|Math\.random)\b/.test(src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')) && [...src.matchAll(/^import .*from '([^']+)'/gm)].every((m) => /^import type /.test(m[0]));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []));
const readers = walk(SRC).filter((f) => ![DRAW, CAPS].includes(f) && /from '[^']*\/(chartDraw|figureCaptions)'/.test(fs.readFileSync(f, 'utf8')));
// PARKED 2026-12-23 (Fable, L111's join: SCRIPT's figures-out draws a chart in Publish and in the files). The line as it stood, verbatim; its successor is beside U2:
//   ['U3 nothing reads them yet', !!drawReal && readers.length === 0, readers.map((f) => path.basename(f)).join()]
// PARKED (Figures tip 4, FIX: the tab and the page read the drawer now too). The line as it stood, verbatim:
//> for (const [name, pass, detail] of [['U2 the two files read no page and write nothing, and import types only', pure(drawReal) && pure(capsReal), ''], ['U3 [successor] two files read them, what goes out and Publish, and no other', !!drawReal && readers.map((f) => path.basename(f)).sort().join() === 'figureOut.ts,publishing.ts', readers.map((f) => path.basename(f)).join()]]) {
// (MOBILE-B, Dec 24: the phone shows her chart too, mobile/phonePage.ts; Fable) the line before, verbatim:
//> for (const [name, pass, detail] of [['U2 the two files read no page and write nothing, and import types only', pure(drawReal) && pure(capsReal), ''], ['U3 [successor] what goes out and Publish read them, and the chart drawn on the page and its tools, and no other', !!drawReal && readers.map((f) => path.basename(f)).sort().join() === 'ChartTools.tsx,chartElement.ts,figureOut.ts,publishing.ts', readers.map((f) => path.basename(f)).join()]]) {
// PARKED, NOT DELETED (Fable, Dec 24, the L117 join: the e-book draws her charts too, publishEpub.ts):
//> for (const [name, pass, detail] of [['U2 the two files read no page and write nothing, and import types only', pure(drawReal) && pure(capsReal), ''], ['U3 [successor] what goes out and Publish read them, the chart drawn on the page and its tools, and her Page on the phone, and no other', !!drawReal && readers.map((f) => path.basename(f)).sort().join() === 'ChartTools.tsx,chartElement.ts,figureOut.ts,phonePage.ts,publishing.ts', readers.map((f) => path.basename(f)).join()]]) {
for (const [name, pass, detail] of [['U2 the two files read no page and write nothing, and import types only', pure(drawReal) && pure(capsReal), ''], ['U3 [successor] what goes out and Publish read them, the chart drawn on the page and its tools, her Page on the phone, and the e-book, and no other', !!drawReal && readers.map((f) => path.basename(f)).sort().join() === 'ChartTools.tsx,chartElement.ts,figureOut.ts,phonePage.ts,publishEpub.ts,publishing.ts', readers.map((f) => path.basename(f)).join()]]) {
  if (!pass) fails.push(name);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${detail}]`}`);
}
// the mutants: each takes one rule out, and the check says so
if (!fails.length) {
  const muts = [['the zero goes', 'chart', /\/\*ZERO\*\//], ['the steps are not even', 'chart', /\/\*STEPS\*\//], ['the pie takes nine', 'chart', /\/\*NINE\*\//], ['her words go in raw', 'chart', /\/\*ESC\*\//], ['the labels are not parted', 'chart', /\/\*PART\*\//], ['the percents are rounded one by one', 'chart', /\/\*SUM\*\//], ['a full stop is always added', 'caps', /\/\*STOP\*\//]];
  for (const [what, file, mark] of muts) {
    const src = file === 'chart' ? drawReal : capsReal;
    const line = src.split('\n').find((l) => mark.test(l));
    const m = line && line.match(/\/\* mut: ([\s\S]*?) \*\//);
    const bad = line && m ? src.replace(line, m[1]) : null;
    const got = bad ? await run('MUT', file === 'chart' ? bad : drawReal, file === 'caps' ? bad : capsReal) : [];
    const pass = !!bad && got.length > 0;
    if (!pass) fails.push('MUT ' + what);
    console.log(`${pass ? 'PASS' : 'FAIL'}  MUT ${what}: ${got.length} checks go red`);
  }
}
console.log(`\nFIGURES-CHART UNIT: ${fails.length ? `FAIL (${fails.length})` : 'PASS'}`);
if (fails.length) process.exitCode = 1;
