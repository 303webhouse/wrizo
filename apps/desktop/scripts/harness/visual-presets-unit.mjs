// VISUAL 2.5, THE VISUAL PRESETS, the part with no browser (load sheet of Dec 4; Fable's rulings, Dec 4, 12:19 am; the seam PRESETS-B accepted, 12:48 am): the real store/visualPresets.ts,
//   visualPieces(preset, answer, promptText, boxes, strokes, newId) -> { boxes, strokes, firstId }, the NEW pieces only.
//   V1  Thumbnail: 8, 16 or 24 page Sheets (2 by 3), eight to a row, each with an empty notes card under it, linked by its own group; the grey prompt on the card, never in its text
//   V2  Comic Pages: 4, 8 or 12 page Sheets, four to a row, their notes cards with no prompt
//   V3  Storyboard: twelve 16:9 frame Sheets, four to a row, with the prompt, whatever it is asked
//   V4  every piece stands inside the Board's width and none lies over another
//   V5  on a Board with her cards and ink, everything new starts below the lowest of hers and stacks above; hers are not changed and not returned
//   V6  Map: a compass top right (an arrow pointing up, an N of three straight lines above its tip), a scale line bottom left, an empty card with the prompt beside it; no Sheet
//   V7  an answer it does not offer, or none, gives the first count
//   V8  firstId is the first new card
//   V9  nothing new is saved: only keys a card and a stroke already have
//   V10 nothing here saves, sends or says a word of its own
// Run: node scripts/harness/visual-presets-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
// the pen paints a map's river, road or border through store/mapLines.ts, which loads nothing: the real one, not a stand-in (NOMAD, Dec 24)
const mapLines = (() => { const m = { exports: {} }; new Function('module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/store/mapLines.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports); return m.exports; })();
const read = (p) => { try { return fs.readFileSync(new URL(p, import.meta.url), 'utf8'); } catch { return ''; } };
function load(src, stubs = {}) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { if (stubs[p]) return stubs[p]; if (/\/mapLines$/.test(p)) return mapLines; if (/\/inkAlong$/.test(p)) return { isAlong: () => false, onName: () => false, paintAlong: () => {} }; throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, fn) => {
  let pass = false, detail = '';
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 160); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

// (Dec 22: boxTombstones.ts imports carrySwatches.ts, which imports inkSwatches.ts - INK I2b; the real three, in that order)
const Swatches = load(read('../../src/store/inkSwatches.ts'));
const Carry = load(read('../../src/store/carrySwatches.ts'), { './inkSwatches': Swatches });
const Tomb = load(read('../../src/store/boxTombstones.ts'), { './carrySwatches': Carry, './boardLand': load(read('../../src/store/boardLand.ts'), {}) });
// N3 (NOMAD, Dec 22): the foot of a turned Card is store/cardShape.ts's to say; loaded for real, in a theme that is not Nomad (nothing is turned here)
const Turned = load(read('../../src/store/cardShape.ts') || 'export {};', { '../nomad/flag': { isNomad: () => false } });
const Sheet = load(read('../../src/store/inkSheet.ts'), { './boxTombstones': Tomb, './cardShape': Turned });
const Ink = load(read('../../src/store/ink.ts'));
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const source = read('../../src/store/visualPresets.ts');
const P = load(source || 'export {};', { './inkSheet': Sheet, './inkShape': Shape, './boxTombstones': Tomb, './cardShape': Turned });

const near = (a, b, by = 1e-6) => Math.abs(a - b) < by;
let n = 0;
const make = (preset, answer, prompt = 'Q?', boxes = [], strokes = []) => { n = 0; return P.visualPieces(preset, answer, prompt, boxes, strokes, () => `id${++n}`); };
const sheetsOf = (r) => r.boxes.filter((b) => b.sheet);
const notesOf = (r) => r.boxes.filter((b) => b.kind === 'text');
const rowsOf = (list) => { const rows = []; for (const b of list) { const row = rows.find((q) => near(q[0].y, b.y)); if (row) row.push(b); else rows.push([b]); } return rows; };
const paired = (r) => sheetsOf(r).every((s) => { const mates = notesOf(r).filter((c) => c.groupId === s.groupId); const c = mates[0]; return !!s.groupId && mates.length === 1 && c.text === '' && near(c.x, s.x) && near(c.w, s.w) && c.y >= s.y + s.h - 1e-6 && c.y - (s.y + s.h) < 0.02; })
  && new Set(sheetsOf(r).map((s) => s.groupId)).size === sheetsOf(r).length;

ok('V1 thumbnail: 8, 16 or 24 page Sheets, eight to a row, each with its empty notes card; the prompt on the card, never in text', () => {
  const out = ['8', '16', '24'].map((a) => make('thumbnail', a));
  const good = out.every((r, i) => { const s = sheetsOf(r), rows = rowsOf(s); return s.length === 8 * (i + 1) && s.every((b) => b.kind === 'ink' && b.sheet === 'page' && near(b.h, b.w * 1.5) && b.strokes.length === 0) && rows.length === i + 1 && rows.every((q) => q.length === 8) && paired(r) && notesOf(r).every((c) => c.prompt === 'Q?' && c.text === '') && r.strokes.length === 0; });
  return { pass: good, detail: out.map((r) => ({ sheets: sheetsOf(r).length, rows: rowsOf(sheetsOf(r)).map((q) => q.length) })) };
});
ok('V2 comic pages: 4, 8 or 12 page Sheets, four to a row, notes cards with no prompt', () => {
  const out = ['4', '8', '12'].map((a) => make('comic', a, ''));
  const good = out.every((r, i) => { const s = sheetsOf(r), rows = rowsOf(s); return s.length === 4 * (i + 1) && s.every((b) => b.sheet === 'page') && rows.length === i + 1 && rows.every((q) => q.length === 4) && paired(r) && notesOf(r).every((c) => !('prompt' in c)); });
  const spare = make('comic', '4', 'Q?');
  return { pass: good && notesOf(spare).every((c) => !('prompt' in c)), detail: out.map((r) => sheetsOf(r).length) };
});
ok('V3 storyboard: twelve 16:9 frame Sheets, four to a row, with the prompt, whatever it is asked', () => {
  const out = [null, '8', '24'].map((a) => make('storyboard', a));
  const r = out[0], s = sheetsOf(r), rows = rowsOf(s);
  return { pass: out.every((q) => sheetsOf(q).length === 12) && s.every((b) => b.sheet === 'frame' && near(b.h, b.w * 9 / 16)) && rows.length === 3 && rows.every((q) => q.length === 4) && paired(r) && notesOf(r).every((c) => c.prompt === 'Q?'), detail: out.map((q) => sheetsOf(q).length) };
});
ok('V4 every piece stands inside the Board\'s width and none lies over another', () => {
  const all = [['thumbnail', '24'], ['comic', '12'], ['storyboard', null], ['map', null]].map(([p, a]) => make(p, a, p === 'comic' ? '' : 'Q?'));
  const over = (a, b) => a.x < b.x + b.w - 1e-6 && a.x + a.w > b.x + 1e-6 && a.y < b.y + b.h - 1e-6 && a.y + a.h > b.y + 1e-6;
  const bad = all.flatMap((r) => r.boxes.flatMap((a, i) => r.boxes.slice(i + 1).filter((b) => over(a, b)).map((b) => [a.id, b.id])));
  const inside = all.every((r) => r.boxes.length > 0 && r.boxes.every((b) => b.x >= 0 && b.x + b.w <= 1 + 1e-6 && b.y >= 0) && r.strokes.every((s) => s.points.every((q) => q.x >= 0 && q.x <= 1 && q.y >= 0)));
  return { pass: inside && bad.length === 0, detail: { inside, bad: bad.slice(0, 4) } };
});
ok('V5 after hers: below her lowest card and ink, above in z; hers neither changed nor returned', () => {
  const boxes = [{ id: 'mine', kind: 'text', x: 0.1, y: 0.2, w: 0.3, h: 0.1, z: 7, text: 'Alpha' }, { id: 'gone', kind: 'text', x: 0, y: 2, w: 0.3, h: 0.5, z: 1, text: '', deletedAt: '2026-04-01T00:00:00.000Z' }];
  const ink = [{ points: [{ x: 0.2, y: 0.55 }, { x: 0.4, y: 0.6 }] }];
  const was = JSON.stringify([boxes, ink]);
  const r = make('storyboard', null, 'Q?', boxes, ink);
  const under = make('map', null, 'Q?', boxes, ink);
  const top = Math.min(...r.boxes.map((b) => b.y)), mapTop = Math.min(...under.boxes.map((b) => b.y), ...under.strokes.flatMap((s) => s.points.map((q) => q.y)));
  const bare = Math.min(...make('storyboard', null).boxes.map((b) => b.y));
  return { pass: JSON.stringify([boxes, ink]) === was && !r.boxes.some((b) => b.id === 'mine' || b.id === 'gone') && r.strokes.length === 0 && under.strokes.length === 5 && top > 0.6 && top < 0.75 && mapTop > 0.6 && r.boxes.every((b) => b.z > 7) && near(bare, 0.05), detail: { top, mapTop, bare } };
});
ok('V6 map: the arrow up at top right, an N of three straight lines above it, a scale line bottom left, an empty prompted card beside it, no Sheet', () => {
  const r = make('map', null);
  const kinds = r.strokes.map((s) => s.shape && s.shape.kind);
  const [arrow, n1, n2, n3, scale] = r.strokes.map((s) => s.shape);
  const card = r.boxes[0];
  const up = arrow && near(arrow.a.x, arrow.b.x) && arrow.b.y < arrow.a.y && arrow.b.x > 0.85;
  const letter = [n1, n2, n3].every((q) => q && Math.max(q.a.y, q.b.y) < arrow.b.y && Math.abs((q.a.x + q.b.x) / 2 - arrow.b.x) < 0.02) && near(n1.a.x, n1.b.x) && near(n3.a.x, n3.b.x) && n1.a.x < n3.a.x && near(n2.a.x, n1.a.x) && near(n2.b.x, n3.a.x) && Math.abs(n2.b.y - n2.a.y) > 0.02;
  const bar = scale && near(scale.a.y, scale.b.y) && scale.a.x < 0.1 && scale.b.x - scale.a.x > 0.1 && scale.a.y > arrow.a.y + 0.2;
  const beside = card && card.x > scale.b.x && card.y < scale.a.y && card.y + card.h > scale.a.y;
  return { pass: kinds.join() === 'arrow,line,line,line,line' && r.boxes.length === 1 && card.kind === 'text' && card.text === '' && card.prompt === 'Q?' && !card.groupId && up && letter && bar && beside, detail: { kinds, up, letter, bar, beside } };
});
ok('V7 an answer it does not offer, or none, gives the first count', () => {
  const got = [make('thumbnail', null), make('thumbnail', '99'), make('comic', null, ''), make('comic', '16', '')].map((r) => sheetsOf(r).length);
  return { pass: got.join() === '8,8,4,4', detail: got };
});
ok('V8 firstId is the first new card', () => {
  const got = ['thumbnail', 'comic', 'storyboard', 'map'].map((p) => { const r = make(p, null); return !!r.boxes[0] && r.firstId === r.boxes[0].id; });
  return { pass: got.every(Boolean), detail: got };
});
ok('V9 only keys a card and a stroke already have; every id its own', () => {
  const all = [make('thumbnail', '24'), make('map', null)];
  const boxKeys = new Set(all.flatMap((r) => r.boxes.flatMap((b) => Object.keys(b))));
  const strokeKeys = new Set(all.flatMap((r) => r.strokes.flatMap((s) => Object.keys(s))));
  const ids = all[0].boxes.map((b) => b.id);
  return { pass: boxKeys.size > 0 && [...boxKeys].every((k) => ['id', 'kind', 'x', 'y', 'w', 'h', 'z', 'groupId', 'text', 'prompt', 'strokes', 'sheet'].includes(k)) && strokeKeys.size > 0 && [...strokeKeys].every((k) => ['points', 'shape'].includes(k)) && new Set(ids).size === ids.length, detail: { boxKeys: [...boxKeys], strokeKeys: [...strokeKeys] } };
});
ok('V10 nothing here saves, sends or says a word of its own', () => {
  const code = source.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  return { pass: source.length > 0 && !/localStorage|sessionStorage|indexedDB|fetch\(|saveJournalEntry|saveBoardBoxes|setPref|deskTerm|lexicon/.test(code), detail: source.length };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-PRESETS-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
