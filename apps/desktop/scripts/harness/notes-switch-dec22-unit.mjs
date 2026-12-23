// TRUST, Dec 22 (Fable, 5:32 pm: "Build 6 now": footnotes to endnotes and back, every Section in one act). The pure half: reorg/footnotes.ts `switchNotes(text, to)`, on one Section's words.
// A footnote is [^label] with "[^label]: note" at the Section's end; a label "e1" is an endnote (export puts it at the Doc's end). The switch only renames labels: not one other character of hers may move.
// Browserless. Run (from apps/desktop): node scripts/harness/notes-switch-dec22-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const ts = createRequire(path.join(DESKTOP, 'package.json'))('typescript');
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const dir = path.join(DESKTOP, '.notes-switch-harness-scratch');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
try {
  fs.writeFileSync(path.join(dir, 'footnotes.mjs'), ts.transpileModule(fs.readFileSync(path.join(DESKTOP, 'src', 'reorg', 'footnotes.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 } }).outputText);
  const F = await import('file://' + path.join(dir, 'footnotes.mjs').replace(/\\/g, '/'));
  const sw = (t, to) => F.switchNotes(t, to);
  const words = (t) => t.replace(/\[\^[\w-]+\]/g, '[^]');   // everything but the labels
  const noted = (t) => F.readNotes(t).notes.map((n) => [n.endnote, n.text]);

  const feet = 'One[^1] two[^2].\n\n[^1]: First.\n[^2]: Second.';
  const ends = sw(feet, 'endnote');
  ok('N1 every footnote becomes an endnote, markers and note lines together', ends === 'One[^e1] two[^e2].\n\n[^e1]: First.\n[^e2]: Second.', ends);
  ok('N2 and back to footnotes, to the letter', sw(ends, 'footnote') === feet, sw(ends, 'footnote'));
  const mixed = 'A[^1] b[^e1] c[^2].\n\n[^1]: foot one\n[^e1]: end one\n[^2]: foot two';
  const all = sw(mixed, 'endnote');
  ok('N3 where both kinds stand, the endnote keeps its label and the footnotes take free ones', all === 'A[^e2] b[^e1] c[^e3].\n\n[^e2]: foot one\n[^e1]: end one\n[^e3]: foot two', all);
  ok('N4 each note keeps its words and its place in the list', JSON.stringify(noted(all)) === JSON.stringify([[true, 'foot one'], [true, 'end one'], [true, 'foot two']]) && words(all) === words(mixed), noted(all));
  const back = sw(all, 'footnote');
  ok('N5 and every one back to footnotes', noted(back).every(([e]) => !e) && words(back) === words(mixed) && new Set(F.readNotes(back).notes.map((n) => n.label)).size === 3, back);
  const spaced = 'Line[^1].\n\n\n[^1]: kept\n\n[^e1]: also';
  ok('N6 her blank lines and spacing are not touched', words(sw(spaced, 'endnote')) === words(spaced), sw(spaced, 'endnote'));
  const typed = 'Not a note \\[^1] and a real one[^2].\n\n[^2]: n';
  ok('N7 an escaped marker she typed stays as typed', sw(typed, 'endnote') === 'Not a note \\[^1] and a real one[^e1].\n\n[^e1]: n', sw(typed, 'endnote'));
  const lone = 'No note for this[^9], one for that[^1].\n\n[^1]: n';
  ok('N8 a marker with no note keeps its label, and no new one takes it', sw(lone, 'endnote') === 'No note for this[^9], one for that[^e1].\n\n[^e1]: n', sw(lone, 'endnote'));
  const named = 'Named[^src] here.\n\n[^src]: by hand';
  ok('N9 a label she typed herself switches too', sw(named, 'endnote') === 'Named[^e1] here.\n\n[^e1]: by hand', sw(named, 'endnote'));
  ok('N10 with nothing to switch, the very same words come back', sw(feet, 'footnote') === feet && sw('No notes at all [^ ] here', 'endnote') === 'No notes at all [^ ] here' && sw('', 'endnote') === '');
  const twice = 'A[^1] again[^1].\n\n[^1]: cited twice';
  ok('N11 a note cited twice keeps both citations on its new label', sw(twice, 'endnote') === 'A[^e1] again[^e1].\n\n[^e1]: cited twice', sw(twice, 'endnote'));
} catch (e) {
  ok('the walk finished', false, e && e.stack ? e.stack.split('\n').slice(0, 4).join(' | ') : String(e));
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
for (const c of checks) console.log((c.pass ? 'PASS ' : 'FAIL ') + c.name + (c.pass ? '' : ' | ' + c.detail.slice(0, 300))); // eslint-disable-line no-console
const failed = checks.filter((c) => !c.pass).length;
const short = checks.length < EXPECTED;
console.log(!failed && !short
  ? `\nNOTES-SWITCH-DEC22-UNIT VERIFY: PASS (${checks.length} checks)`
  : `\nNOTES-SWITCH-DEC22-UNIT VERIFY: FAIL - ${failed}/${checks.length} failed${short ? ` (only ${checks.length} of ${EXPECTED} ran)` : ''}`);
process.exit(!failed && !short ? 0 : 1);
