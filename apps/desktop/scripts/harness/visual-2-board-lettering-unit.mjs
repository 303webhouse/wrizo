// LETTERING ON A BOARD, the parts a browser run does not read. Browser-free.
//   U1  an older copy of the app (it knows no `letter`) strokes the balloon's outline from the points alone, and writes no words: nothing new is saved for it to lose
//   U2  the Board's drawing and the Board shown beside a page take the lettering's fill from the Board's own paper, and the page face
// Run (from apps/desktop): node scripts/harness/visual-2-board-lettering-unit.mjs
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
  try { const got = fn(); pass = !!got.pass; detail = JSON.stringify(got.detail ?? ''); } catch (e) { detail = String(e.message || e).slice(0, 120); }
  checks.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail && detail !== '""' ? `  [${detail}]` : ''}`);
};

const any = new Proxy({}, { get: () => ({}) });
const Ink = load(read('../../src/store/ink.ts'));
const Shape = load(read('../../src/store/inkShape.ts'), { './ink': Ink });
const Marks = load(read('../../src/store/markRuns.ts'), any);
const L = load(read('../../src/store/inkLetter.ts'), { './ink': Ink, './inkShape': Shape, './markRuns': Marks });

ok('U1 an older copy strokes the balloon\'s outline from its points, and writes no words', () => {
  const made = L.letterStroke({ points: [], tip: 'pen', nib: 'regular', ink: 'walnut' }, { ...L.newLetter('speech', { x: 0.2, y: 0.2 }, { x: 0.6, y: 0.4 }, 600, false), text: 'Hello' });
  const older = JSON.parse(JSON.stringify(made));
  delete older.letter;
  const log = [];
  const ctx = new Proxy({}, { get: (t, k) => (k === 'canvas' ? {} : k in t ? t[k] : (...args) => { log.push([k, ...args]); }), set: (t, k, v) => { t[k] = v; return true; } });
  Ink.renderStroke(ctx, older, 600, '#112233');
  const drawn = log.filter((e) => ['moveTo', 'lineTo', 'quadraticCurveTo'].includes(e[0]));
  const tail = made.letter.tail;
  const reaches = older.points.some((p) => Math.abs(p.x - tail.x) < 1e-9 && Math.abs(p.y - tail.y) < 1e-9);
  return { pass: drawn.length > 40 && log.some((e) => e[0] === 'stroke') && !log.some((e) => e[0] === 'fillText') && reaches, detail: { segments: drawn.length, reaches } };
});

ok('U2 the Board\'s drawing, and the Board beside a page, take the lettering\'s fill from the Board\'s paper', () => {
  const css = read('../../src/styles/14-ink-tab.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(([, sel, body]) => sel.split(',').map((x) => x.trim()).includes('.wz-board-ink-sheet') && body.includes('--ink-letter-paper'));
  const sels = rule ? rule[1].split(',').map((x) => x.trim()) : [];
  return { pass: !!rule && sels.includes('.wz-board-own-ink') && /--ink-letter-paper:\s*var\(--paper\)/.test(rule[2]) && /--ink-letter-face:\s*var\(--font-prose\)/.test(rule[2]), detail: rule ? { sels, body: rule[2].trim() } : 'no rule' };
});

const failed = checks.filter((c) => !c.pass).length;
console.log(`\nVISUAL-2-BOARD-LETTERING-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS - ${checks.length}/${checks.length}`}`);
process.exit(failed ? 1 : 0);
