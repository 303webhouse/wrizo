// PRESETS-B - THE MAP ON A PRESET'S CARD, BROWSERLESS (Fable, Dec 4, 6:26 pm: "a small map of the Cards the Preset lays out... true by construction. Keep it to one pure function with a unit"). decks/cardMap.ts is the function.
//   M1 every deck: as many boxes as its deal has Cards, every one inside the 64 x 44 box
//   M2 one scale both ways: each box keeps its Card's proportions, and the Cards keep their left-to-right and top-to-bottom order
//   M3 a thread in the deal is a thread on the map, joining the two boxes' centres; no thread otherwise
//   M4 the four Visual Presets: their Sheets, Cards and drawn lines are mapped inside the box (the Map's five lines among them)
//   M5 pure: the input is left as it was, the same input gives the same map, nothing in gives nothing
//   M6 the Map's two marks read on its card: the compass 16 or more of the box's 44 high and top right, the scale bar 16 or more wide and bottom left (Fable, 7:01 pm: "faint"). Read from what the card draws
// Run: node scripts/harness/card-map-unit.mjs      (browserless; Actions, or a box turn)
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${typeof detail === 'string' ? detail : JSON.stringify(detail).slice(0, 900)}]` : ''}`); };

let m = null;
try {
  const res = await build({ stdin: { contents: "export * from './src/decks/cardMap'; export { DECKS } from './src/decks/library'; export { VISUAL_PRESETS, visualArrival } from './src/decks/visual'; export { visualMap } from './src/components/CardMap';", resolveDir: DESKTOP, loader: 'ts' }, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
  m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) {
  console.log(`the module did not build: ${String(e.message).split('\n')[0]}`);
}

if (!m) {
  for (const id of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']) ok(`${id} (no decks/cardMap to read)`, false);
} else {
  const { cardMap, MAP_W, MAP_H, DECKS, VISUAL_PRESETS, visualArrival, visualMap } = m;
  const dealt = DECKS.map((d) => { const pages = d.questions.find((q) => q.kind === 'pages'); const cards = d.deal(pages ? { [pages.id]: 'a,b,c,d,e,f' } : {}); return { id: d.id, cards, map: cardMap(cards) }; });
  const inside = ([x, y, w, h]) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= MAP_W + 0.02 && y + h <= MAP_H + 0.02;
  const at = (v) => v >= 0 && v <= Math.max(MAP_W, MAP_H);

  const off1 = dealt.filter((d) => !(d.cards.length > 0 && d.map.boxes.length === d.cards.length && d.map.boxes.every(inside))).map((d) => d.id);
  ok('M1 every deck: a box for each Card, inside the 64 x 44 box', dealt.length >= 28 && off1.length === 0, { decks: dealt.length, off1 });

  const kept = (d) => d.cards.every((c, i) => {
    const [x, y, w, h] = d.map.boxes[i];
    if (Math.abs(w / h - c.w / c.h) > 0.02 * (c.w / c.h)) return false;
    return d.cards.every((o, j) => (!(c.x < o.x - 0.001) || x < d.map.boxes[j][0]) && (!(c.y < o.y - 0.001) || y < d.map.boxes[j][1]));
  });
  const off2 = dealt.filter((d) => !kept(d)).map((d) => d.id);
  ok('M2 each box keeps its Card\'s proportions and the Cards keep their order', off2.length === 0, { off2 });

  const links = (d) => d.cards.reduce((n, c) => n + (c.threadTo?.length ?? 0), 0);
  const centres = (d) => d.map.boxes.map(([x, y, w, h]) => [x + w / 2, y + h / 2]);
  const joins = (d) => d.map.threads.every(([x1, y1, x2, y2]) => [[x1, y1], [x2, y2]].every(([px, py]) => centres(d).some(([cx, cy]) => Math.abs(cx - px) < 0.05 && Math.abs(cy - py) < 0.05)));
  const off3 = dealt.filter((d) => !(d.map.threads.length === links(d) && joins(d))).map((d) => d.id);
  ok('M3 the deal\'s threads, and only those, join box centres', off3.length === 0 && dealt.some((d) => links(d) > 0), { off3 });

  const visual = VISUAL_PRESETS.map((v) => { let n = 0; const made = visualArrival(v, Object.fromEntries(v.questions.map((q) => [q.id, q.options[0].id])), [], [], () => '', () => `u${n += 1}`); return { id: v.id, made, map: cardMap(made.boxes, made.strokes.map((s) => s.points)) }; });
  const off4 = visual.filter((v) => !(v.map.boxes.length === v.made.boxes.length && v.map.lines.length === v.made.strokes.length && v.map.boxes.every(inside) && v.map.lines.every((l) => l.length > 1 && l.every(([x, y]) => at(x) && at(y))))).map((v) => v.id);
  const lines = visual.find((v) => v.id === 'visual-map')?.map.lines.length;
  // PARKED (PRESETS-B, Dec 24: four more presets under Visual, and a coast on the Map's card; Fable, next wave two 1c and 10:01 am). The former line, verbatim:
  //>ok('M4 the four Visual Presets map their Sheets, Cards and lines inside the box', visual.length === 4 && off4.length === 0 && lines === 5, { off4, lines });
  // PARKED (PRESETS-B, Dec 24: four more presets under Visual, wave three; Fable, 2:30 pm). The former line, verbatim:
  //>ok('M4 [successor] the eight Visual Presets map their Sheets, Cards and lines inside the box', visual.length === 8 && off4.length === 0 && lines === 5, { off4, lines, n: visual.length });
  // PARKED (PRESETS-B, Dec 24: four page grids beside Comic Pages; Fable, wave four 5.2). The former line, verbatim:
  //>ok('M4 [successor] the twelve Visual Presets map their Sheets, Cards and lines inside the box', visual.length === 12 && off4.length === 0 && lines === 5, { off4, lines, n: visual.length });
  // SUCCESSOR (FIX, Jan 1: Interior Map is a seventeenth Visual Preset (L138)). The old line:
  //> ok('M4 [successor] the sixteen Visual Presets map their Sheets, Cards and lines inside the box', visual.length === 16 && off4.length === 0 && lines === 5, { off4, lines, n: visual.length });
  ok('M4 [successor] the seventeen Visual Presets map their Sheets, Cards and lines inside the box', visual.length === 17 && off4.length === 0 && lines === 5, { off4, lines, n: visual.length });

  const input = dealt[0].cards;
  const was = JSON.stringify(input);
  const again = JSON.stringify(cardMap(input)) === JSON.stringify(cardMap(input));
  ok('M5 pure: the input as it was, the same map twice, nothing from nothing', JSON.stringify(input) === was && again && JSON.stringify(cardMap([])) === JSON.stringify({ boxes: [], threads: [], lines: [] }));

  const drawn = visualMap(VISUAL_PRESETS.find((v) => v.id === 'visual-map'), (k) => k);
  // PARKED (PRESETS-B, Dec 24: four more presets under Visual, and a coast on the Map's card; Fable, next wave two 1c and 10:01 am). The former line, verbatim:
  //>const span = (ls, i) => { const v = ls.flat().map((p) => p[i]); return [Math.min(...v), Math.max(...v)]; };
  //>const compass = drawn.lines.slice(0, 4), bar = drawn.lines.slice(4);
  //>const [cl, cr] = span(compass, 0), [ct, cb] = span(compass, 1), [bl, br] = span(bar, 0), [bt] = span(bar, 1);
  //>const within = drawn.lines.flat().every(([x, y]) => x >= 0 && x <= MAP_W && y >= 0 && y <= MAP_H) && drawn.boxes.every(inside);
  //>ok("M6 the Map's compass and scale bar read on its card, each in its own corner", drawn.lines.length === 5 && drawn.boxes.length === 1 && within && cb - ct >= 16 && br - bl >= 16 && cl > MAP_W / 2 && ct < MAP_H / 4 && br < cl && bt > MAP_H / 2, { compass: [cl, cr, ct, cb], bar: [bl, br, bt] });
  const span = (ls, i) => { const v = ls.flat().map((p) => p[i]); return [Math.min(...v), Math.max(...v)]; };
  const [xa, xb] = span(drawn.lines, 0), [ya, yb] = span(drawn.lines, 1);
  const within = drawn.lines.flat().every(([x, y]) => x >= 0 && x <= MAP_W && y >= 0 && y <= MAP_H) && drawn.boxes.every(inside);
  ok("M6 [successor] the Map's card shows a coast round two places, inside its box", drawn.boxes.length === 2 && drawn.lines.length === 2 && within && xb - xa >= 40 && yb - ya >= 24, { boxes: drawn.boxes.length, lines: drawn.lines.length, x: [xa, xb], y: [ya, yb] });

  // for the report, not a check: which Presets' maps are the very same picture
  const same = new Map();
  for (const d of [...dealt, ...visual]) { const k = JSON.stringify(d.map); same.set(k, [...(same.get(k) ?? []), d.id]); }
  console.log(`the same picture: ${JSON.stringify([...same.values()].filter((g) => g.length > 1))}`);
}

const bad = checks.filter((c) => !c.pass).length;
console.log(`CARD-MAP VERIFY: ${bad ? 'FAIL' : 'PASS'} (${checks.length - bad}/${checks.length})`);
process.exit(bad ? 1 : 0);
