// EXPORT (Dec 24; seen in a real .pdf): a Contents' rows stand close and the last keeps the paragraph's gap after it (the writers' own comment). The PDF put that gap BEFORE the last row, so the
// last Section stood apart from the others. The real modules are transpiled and run; the PDF is read by its laid runs.
//   C1  every row of the Contents is one line under the one before it, the last as close as the rest
//   C2  the paragraph's gap still stands after the last row, before what follows, even where that is a list
//   C3  (control) the heading keeps its gap above the first row
// Run: node scripts/harness/contents-gap-unit-dec24.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const load = (rel, mods = {}) => {
  const out = ts.transpileModule(lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8')), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const marks = load('../../src/store/markRuns.ts');
const T = load('../../src/reorg/publishingText.ts');
const doc = load('../../src/store/proseDoc.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './markRuns': marks, '../reorg/publishingText': T, './fontRoster': { faceForSlug: (s) => ({ name: s }) } });
const writer = load('../../src/store/pdfWriter.ts');
const pdf = load('../../src/store/prosePdf.ts', { './inkMarks': load('../../src/store/inkMarks.ts', {}), './proseDoc': doc, './pdfWriter': writer });
const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '—–…•’‘“”−↩';
const font = (seed) => ({ sfnt: Uint8Array.from({ length: 64 }, (_, i) => (i * seed) & 255), glyphs: new Map([...CHARS].map((c, i) => [c.codePointAt(0), i + 3])), bbox: [-10, -200, 600, 800], ascent: 800, descent: -200, capHeight: 600, italicAngle: 0, widths: [], flags: 1, name: `F${seed}` });
const FONTS = [3, 5, 7, 9, 11, 13, 17, 19].map(font);
const part = (id, name, src, more = {}) => ({ id, name, level: 0, md: src, txt: src, src, html: '', ...more });

// the first Section after the Contents is unnamed and opens on a list: the closest thing to a row that can follow it
const listed = [part('c', 'Contents', '', { contents: true }), part('u', '', '- rope\n- tar'), part('a', 'Alder', 'One line.'), part('b', 'Birch', 'One line.'), part('d', 'Cedar', 'One line.')];
const plain = [part('c', 'Contents', '', { contents: true }), part('a', 'Alder', 'One line.'), part('b', 'Birch', 'One line.'), part('d', 'Cedar', 'One line.')];
const look = (parts) => {
  const made = pdf.prosePdf(null, parts, null, FONTS);
  const runs = made?.pages?.[0]?.runs ?? [];
  const rows = [...new Set(runs.filter((r) => r.text.includes('.....')).map((r) => r.y))].sort((a, b) => b - a);
  const under = (y) => Math.max(...runs.filter((r) => r.y < y - 0.01).map((r) => r.y));
  const head = runs.find((r) => r.text.trim() === 'Contents');
  return { rows, after: rows.length ? rows.at(-1) - under(rows.at(-1)) : 0, above: head && rows.length ? head.y - rows[0] : 0 };
};
const a = look(plain), b = look(listed);
const steps = a.rows.slice(1).map((y, i) => a.rows[i] - y);
ok('C1 every row is one line under the one before it, the last as close as the rest', a.rows.length === 3 && steps.every((s) => Math.abs(s - steps[0]) < 0.01), { rows: a.rows, steps });
ok('C2 the paragraph\'s gap stands after the last row, before a heading and before a list', steps.length > 0 && a.after > steps[0] + 1 && b.after > steps[0] + 1, { after: [a.after, b.after], step: steps[0] });
// SUPERSEDED (Fable, Dec 27, L130: a head stands to what is under it, one and a half times its size over it and half under, its own lines single). The line before, verbatim:
//>ok('C3 (control) the heading keeps its gap above the first row', a.above > (steps[0] ?? 0) + 1, { above: a.above });
ok('C3 (control) the heading stands to its first row: half its size under it, less than the gap after the last', a.above >= 17.9 && a.above < a.after - 1, { above: a.above, after: a.after });

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${JSON.stringify(c.detail).slice(0, 600)}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed ? `CONTENTS-GAP-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed` : `CONTENTS-GAP-UNIT VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
