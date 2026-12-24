// FIGURES, F4: WHAT IS SAVED WITH A FIGURE, BROWSERLESS (INK, Dec 23; Fable's figures-build-brief-dec23.md, F4 and section 2: "INK says how, with F4's four").
// The way: a picture's saved facts stand in the braces of its own line, after the size: `{w=1200 h=800 fit=half alt=Two%20gulls note=...}`; a table's and a chart's stand on ONE line of their own right under the opening fence: `{note=... cols=Month,Sales colour=ink}`.
// A value is percent-encoded (a space, a brace, a percent, a colon, a line break never appear raw), so a Description or a Note can say anything and never breaks a line, a block or Rule B's single `file:`.
// Keys: fit (full | two-thirds | half, a picture), alt (the Description, a picture), note (any figure), cols (a chart's two column names), colour (a chart's pick). Absent means: full width, no description, no note, the column names the tab offers, the full set.
// A copy of the app that does not know the keys shows the figure as plain lines and keeps them whole; THIS engine keeps a key it does not know, in place, through every change (setFigureAttrs), and a line it cannot read is words and nothing more.
//   A  ROUND TRIP   what a maker writes the reader gives back, for every key, for each of the three forms, with every awkward character; the offsets of the cells still point at the cells
//   B  THE FORM     a figure with no saved facts is byte for byte what it was; the saved line is exactly one line under the fence; a malformed one makes the block words
//   C  CHANGE       setFigureAttrs: lays a patch over what is there, takes a key off with null or '', keeps what it does not know, refuses what is not a fit, a key or a place
//   D  THE DOORS    the AI is sent "[Table 1]" and nothing inside (no note, no Description); Find does not offer them; the word count leaves them out; Rule B's one `file:`
// Run: node scripts/harness/figures-f4-dec23.mjs   (from apps/desktop; browserless: needs no box turn)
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
const REAL = lf(fs.readFileSync(path.join(SRC, 'store', 'figures.ts'), 'utf8'));
let n = 0, total = 0, failed = 0;

async function load(src) {
  try {
    const res = await esbuild.build({ stdin: { contents: "export * from './store/figures';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
      plugins: [{ name: 'src', setup(b) { b.onLoad({ filter: /store[\\/]figures\.ts$/ }, () => ({ contents: src, loader: 'ts' })); } }] });
    return await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text + `\n//${n++}`).toString('base64'));
  } catch (e) { return { error: String(e.message).split('\n')[0].slice(0, 140) }; }
}
const mut = (from, to) => { if (!REAL.includes(from)) throw new Error('mutant anchor missing: ' + from.slice(0, 60)); return REAL.replace(from, to); };

const AWKWARD = 'Two gulls {at} 100% on the "quay": file:ab12cd34 | and a \\ slash, é ü 日本';
const ROWS = [{ label: 'North', value: 40 }, { label: 'South', value: 25.5 }];

async function checks(src) {
  const F = await load(src);
  const out = [];
  const ok = (name, pass, detail) => out.push([name, !!pass, detail]);
  if (F.error) { ok('A: the module loads', false, F.error); return out; }
  const step = (name, fn) => { try { fn(); } catch (e) { ok(`${name} threw: ${String(e.message).slice(0, 100)}`, false); } };
  const get = (f, k) => f.attrs.find(([x]) => x === k)?.[1];

  step('A', () => {
    const p = F.makePicture('ab12cd34', 1200, 800, 'A harbour', [['alt', AWKWARD], ['fit', 'half'], ['note', 'Seen from the quay\nat dusk']]);
    const r = F.readFigures(p)[0];
    ok('A1 a picture\'s Description, width and Note come back whole, with braces, a percent, a colon, quotes, a pipe, a slash and a line break (the break becomes a space); the line is one line', !!r && p.split('\n').length === 1 && get(r, 'alt') === AWKWARD && get(r, 'fit') === 'half' && get(r, 'note') === 'Seen from the quay at dusk' && r.w === 1200 && r.id === 'ab12cd34', { p, attrs: r?.attrs });
    const t = F.makeTable(['Quarter', 'Cost'], [['Q1', '12'], ['Q2', '18']], 'Costs', [['note', AWKWARD]]);
    const rt = F.readFigures(t)[0];
    ok('A2 a table\'s Note comes back, its rows and header are still its rows and header, and every cell run still points at its cell in the words', rt?.kind === 'table' && get(rt, 'note') === AWKWARD && J(rt.header) === J(['Quarter', 'Cost']) && J(rt.rows) === J([['Q1', '12'], ['Q2', '18']])
      && rt.runs.filter((x) => x.kind === 'cell').map((x) => t.slice(x.start, x.end)).join(',') === 'Quarter,Cost,Q1,12,Q2,18', { t });
    const c = F.makeChart('bars', ROWS, 'Sales', [['cols', F.colsValue('Month, name', 'Sales')], ['colour', 'ink'], ['note', 'n']]);
    const rc = F.readFigures(c)[0];
    ok('A3 a chart\'s two column names (a comma in one kept), its colour and its Note come back; its rows are still its rows; its label and value runs still point at them', rc?.kind === 'chart' && J(F.colsOf(rc)) === J(['Month, name', 'Sales']) && c.includes('cols=Month%2C%20name,Sales') && get(rc, 'colour') === 'ink' && J(rc.rows.map((r) => [r.label, r.value])) === J([['North', 40], ['South', 25.5]])
      && rc.runs.filter((x) => x.kind === 'label' || x.kind === 'value').map((x) => c.slice(x.start, x.end)).join(',') === 'North,40,South,25.5', { c });
    const page = ['Words.', p, 'Between.', t, c, 'End.'].join('\n');
    const all = F.readFigures(page);
    ok('A4 in a Page the three are read in order with their numbers, and each figure\'s range is exactly its own lines', J(all.map((f) => f.label)) === J(['Figure 1', 'Table 1', 'Figure 2']) && all[0].start === 'Words.\n'.length && page.slice(all[1].start, all[1].end) === t && page.slice(all[2].start, all[2].end) === c);
  });

  step('B', () => {
    ok('B1 with no saved facts a figure is byte for byte what the old makers wrote (nothing added to a line or a block)', F.makePicture('ab12cd34', 10, 20, 'x') === '![x](file:ab12cd34){w=10 h=20}' && F.makePicture('ab12cd34', 10, 20, 'x', []) === '![x](file:ab12cd34){w=10 h=20}' && F.makeTable(['a'], [['1']], 'c', []) === '```figure:table c\n| a |\n| --- |\n| 1 |\n```' && F.makeChart('pie', ROWS, 'c', []) === '```figure:chart pie c\nNorth | 40\nSouth | 25.5\n```');
    const t = F.makeTable(['a'], [['1']], 'c', [['note', 'x']]);
    ok('B2 the saved facts of a block are ONE line, right under the fence, in braces', t.split('\n')[1] === '{note=x}' && t.split('\n').length === 6, { t });
    const bad = [['an upper-case key', '```figure:table c\n{Note=x}\n| a |\n| --- |\n| 1 |\n```'], ['two saved lines', '```figure:table c\n{note=x}\n{alt=y}\n| a |\n| --- |\n| 1 |\n```'], ['a space in a value', '```figure:table c\n{note=a b}\n| a |\n| --- |\n| 1 |\n```'],
      ['a saved line that is not under the fence', '```figure:table c\n| a |\n{note=x}\n| --- |\n| 1 |\n```'], ['a picture with an upper-case key', '![x](file:ab12cd34){w=1 h=1 Fit=half}'], ['a picture with a bare word', '![x](file:ab12cd34){w=1 h=1 half}']];
    ok('B3 a saved line this engine cannot read makes the block WORDS (an older copy would show and keep it as plain lines): ' + bad.map(([w]) => w).join('; '), bad.every(([, t]) => F.readFigures(t).length === 0), bad.filter(([, t]) => F.readFigures(t).length).map(([w]) => w));
    ok('B4 a maker refuses a key that is not 1 to 12 lower-case letters', F.makePicture('ab12cd34', 1, 1, 'x', [['Fit', 'half']]) === null && F.makeTable(['a'], [], 'c', [['no_good', 'x']]) === null && F.makeChart('bars', ROWS, 'c', [['', 'x']]) === null);
  });

  step('C', () => {
    const p = F.makePicture('ab12cd34', 1200, 800, 'A harbour', [['fit', 'half'], ['zzz', 'kept as it stands']]);
    const page = 'Before.\n' + p + '\nAfter.';
    const s1 = F.setFigureAttrs(page, 'Before.\n'.length, { alt: 'Two gulls', note: 'A note' });
    const r1 = F.readFigures(s1)[0];
    ok('C1 a patch lays over what is there: the new keys are in, the old one stays, a key it does not know stays in place, the words round it are the same', get(r1, 'alt') === 'Two gulls' && get(r1, 'note') === 'A note' && get(r1, 'fit') === 'half' && get(r1, 'zzz') === 'kept as it stands' && s1.startsWith('Before.\n') && s1.endsWith('\nAfter.'), { s1 });
    const s2 = F.setFigureAttrs(s1, 'Before.\n'.length, { fit: null, alt: '' });
    const r2 = F.readFigures(s2)[0];
    ok('C2 null or an empty value takes a key off; the others stay', get(r2, 'fit') === undefined && get(r2, 'alt') === undefined && get(r2, 'note') === 'A note' && get(r2, 'zzz') === 'kept as it stands');
    const t = F.makeTable(['a', 'b'], [['1', '2']], 'cap');
    const pageT = 'x\n' + t + '\ny';
    const t1 = F.setFigureAttrs(pageT, 2, { note: 'Hello there' });
    ok('C3 a table gets a saved line, and takes it off again to be byte for byte what it was', F.readFigures(t1)[0]?.attrs.length === 1 && t1.split('\n')[2] === '{note=Hello%20there}' && F.setFigureAttrs(t1, 2, { note: null }) === pageT, { t1 });
    const t2 = F.setFigureAttrs(t1, 2, { note: 'Changed' });
    ok('C4 a change of a block\'s Note rewrites that one line, never a second one; its rows are untouched', t2.split('\n').filter((l) => l.startsWith('{')).length === 1 && J(F.readFigures(t2)[0].rows) === J([['1', '2']]));
    ok('C5 refused (nothing changed, null): a place with no figure, a key that is not 1 to 12 lower-case letters, a fit that is not full, two-thirds or half, a fit on a table, cols on a picture or a table', F.setFigureAttrs(page, 0, { note: 'x' }) === null && F.setFigureAttrs(page, 8, { Note: 'x' }) === null && F.setFigureAttrs(page, 8, { fit: 'third' }) === null
      && F.setFigureAttrs(pageT, 2, { fit: 'half' }) === null && F.setFigureAttrs(page, 8, { cols: 'a,b' }) === null && F.setFigureAttrs(pageT, 2, { cols: 'a,b' }) === null);
    const ch = 'q\n' + F.makeChart('line', ROWS, 'c', [['colour', 'clay']]) + '\nz';
    const c1 = F.setFigureAttrs(ch, 2, { cols: F.colsValue('Month', 'Sales') });
    ok('C6 a chart takes its two column names and keeps its colour', J(F.colsOf(F.readFigures(c1)[0])) === J(['Month', 'Sales']) && get(F.readFigures(c1)[0], 'colour') === 'clay');
    ok('C7 every change keeps a block\'s own lines: after any of the above every figure still reads, in the same number, with the same rows', [s1, s2, t1, t2, c1].every((x) => F.readFigures(x).length === 1));
  });

  step('D', () => {
    const t = F.makeTable(['a'], [['1']], 'Costs', [['note', 'Secret note about the quay']]);
    const p = F.makePicture('ab12cd34', 10, 10, 'Gulls', [['alt', 'Secret description of gulls'], ['note', 'Secret picture note']]);
    const page = ['Words.', p, t, 'End.'].join('\n');
    const e = F.forEgressText(page);
    ok('D1 the AI is sent "[Figure 1]" and "[Table 1]" and nothing inside: no Note, no Description, no caption', e === 'Words.\n[Figure 1]\n[Table 1]\nEnd.', { e });
    const found = F.searchableRuns(page).filter((r) => r.kind !== 'plain').map((r) => page.slice(r.start, r.end));
    ok('D2 Find does not offer a Note, a Description, a width or a column name', !found.some((w) => /Secret|half|cols|note|alt|%/.test(w)) && found.includes('Gulls') && found.includes('Costs'), { found });
    ok('D3 the name of the Page, Recent and the word count (stripFigures) never show a saved fact', !F.stripFigures(page).includes('Secret') && F.nameSource(page) === 'Words.');
    const loud = F.makePicture('ab12cd34', 10, 10, 'x', [['note', 'file:zz99yy88 and file:ab12cd34']]);
    ok('D4 Rule B: a Note that says file:<id> still leaves one `file:` in the line, the picture\'s own, and the sweep names one file', (loud.match(/file:/g) ?? []).length === 1 && J(F.filesNamed(loud)) === J(['ab12cd34']), { loud });
    const segs = F.segments(page);
    ok('D5 Free Write and the phone still get each figure as one closed block, lossless', segs.map((s) => s.text).join('') === page && segs.filter((s) => s.kind === 'figure').length === 2);
    ok('D6 a split or a move never lands inside a block with a saved line', F.snapOutOfFigure(page, page.indexOf('{note=') + 3) === page.indexOf('```figure:table'));
  });

  step('E', () => {
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const pool = ['', ' ', 'a', 'b c', '{', '}', '%', '%41', ':', '|', '\\', '"', 'é', '日本', 'file:aa11bb22', '=', ',', '\t'];
    const word = () => Array.from({ length: Math.floor(rnd() * 6) }, () => pool[Math.floor(rnd() * pool.length)]).join('');
    let bad = null;
    for (let k = 0; k < 300 && !bad; k += 1) {
      const attrs = [['note', word()], ['alt', word()]].filter(([, v]) => v.trim() !== '');
      const want = attrs.map(([a, v]) => [a, v.replace(/\s*[\r\n]+\s*/g, ' ').trim()]);
      const forms = [F.makePicture('ab12cd34', 5, 6, word(), attrs), F.makeTable(['a'], [['1']], word(), attrs), F.makeChart('dots', ROWS, word(), attrs)];
      for (const t of forms) {
        const r = t ? F.readFigures(t)[0] : null;
        if (!r || J(r.attrs.map(([a, v]) => [a, v.trim()]).sort()) !== J(want.map(([a, v]) => [a, v.trim()]).sort())) { bad = { t, attrs, got: r?.attrs }; break; }
      }
    }
    ok('E1 300 random saved facts (braces, percents, colons, pipes, quotes, a file: name, tabs) round trip through every maker', !bad, bad);
  });
  return out;
}

const MUTANTS = [
  ['a comma in a column name is written as itself (the names are not encoded by themselves)', mut('export const colsValue = (a: string, b: string): string => `${enc(a)},${enc(b)}`;', 'export const colsValue = (a: string, b: string): string => `${oneLine(a)},${oneLine(b)}`;'), /^A3\b/],
  ['a value is written raw (nothing encoded)', mut('const enc = (s: string): string => encodeURIComponent(oneLine(s));', 'const enc = (s: string): string => oneLine(s);'), /^A1\b|^E1\b|^D4\b/],
  ['the reader counts the saved line as a row', mut('const off = aline ? 1 : 0;', 'const off = 0;'), /^A2\b|^A3\b|^C3\b/],
  ['a change drops the keys it does not know', mut('const next: Attr[] = f.attrs.filter(([k]) => !(k in patch)).map(([k, v]) => [k, v] as Attr);', 'const next: Attr[] = f.attrs.filter(([k]) => !(k in patch) && ["fit","alt","note","cols","colour"].includes(k)).map(([k, v]) => [k, v] as Attr);'), /^C1\b/],
  ['a picture\'s saved facts are not read', mut("attrs: pm[5] ? attrsOf(pm[5]) : [] });", "attrs: [] });"), /^A1\b|^C1\b/],
  ['a width that is not a fit is taken', mut("if ('fit' in patch && patch.fit && (f.kind !== 'picture' || !(FITS as readonly string[]).includes(patch.fit))) return null;", ''), /^C5\b/],
  ['an empty block line is left when the last fact goes', mut("const line = a.length ? [`{${attrText(a)}}`] : [];", "const line = [`{${attrText(a)}}`];"), /^C3\b/],
  ['a saved line with an upper-case key is read', mut('const ATTR_LINE = /^\\{([a-z]{1,12}=', 'const ATTR_LINE = /^\\{([a-zA-Z]{1,12}='), /^B3\b/],
];

const base = await checks(REAL);
for (const [name, pass, detail] of base) { total += 1; if (!pass) failed += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : '  ' + J(detail ?? {})}`); }
for (const [what, src, re] of MUTANTS) {
  const res = await checks(src);
  const red = res.some(([name, pass]) => re.test(name) && !pass);
  total += 1; if (!red) failed += 1;
  console.log(`${red ? 'PASS' : 'FAIL'}  mutant lands and turns its check red: ${what}${red ? '' : '  ' + J(res.filter(([, p]) => !p).map(([nm]) => nm.slice(0, 30)))}`);
}
console.log(`\nFIGURES-F4-DEC23 VERIFY: ${failed ? `FAIL - ${failed}/${total} failed` : `PASS (${total} checks)`}`);
process.exit(failed ? 1 : 0);
