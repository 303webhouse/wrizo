// EXPORT: IMPORT A FOLDER OF NOTES, WHAT IT WOULD MAKE (Fable's links-web-index-brief-dec24.md, section E). The real store/notesFolder.ts, pure. No browser.
//   N1  what is taken: Markdown and plain text; a picture is named and left; a hidden folder (.obsidian, .trash) is not read
//   N2  a short note is a Card, on a Board for its folder; one of 1,000 words or more, or in Drafts, is a Page
//   N3  the folders People, Characters, Places, Locations, Houses give their Cards that kind, the nearest winning
//   N4  aliases are Also Called; tags stay as #tags in her words (not said twice); other front matter is kept as lines
//   N5  [[links]] that find a note are connections, said once, and her words keep the plain name; path, name and the one beside her
//   N6  a link that finds nothing is listed and her words keep it; a picture set in a note is not a missing note
//   N7  a heading that only says the note's own name is not said twice
//   N8  2,000 notes are planned in well under a second
//   N9  ==x== in a Page's words is a highlight, the signs taken out; code, addresses, %%x%% and a row of === stay as written (Fable, Dec 27, 12:34 am)
// Run: node scripts/harness/notes-folder-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9'];
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };

const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}

const long = Array.from({ length: 1005 }, (_, i) => `w${i}`).join(' ');
const FILES = [
  { path: 'People/Maren Vale.md', text: '---\naliases: [The Harbourmaster, Mar]\ntags:\n  - varn\n  - harbour\nborn: 1802\n"odd line\n---\n# Maren Vale\nShe keeps [[Places/The Ninth Berth|the berth]]. #varn\nWith [[Jory]] and [[Jory]] again.\n![[maren.png]]' },
  { path: 'People/Jory.md', text: 'Jory knows [[maren vale]] and [[The Count]] and [[Nobody Here]].' },
  { path: 'People/Minor/Hesper.md', text: 'Hesper rows.' },
  { path: 'Places/The Ninth Berth.md', text: 'Below the steps. See [[Places/The Ninth Berth]] and [[Drafts/Chapter One]].' },
  { path: 'Drafts/Chapter One.md', text: 'The water was in the kitchen.' },
  { path: 'Ideas/Long.txt', text: long },
  { path: 'The Count.md', text: 'A tally. [[#Later]]' },
  { path: 'Houses/Vale.md', text: 'Old house.' },
  { path: 'People/portrait.png', text: '' },
  { path: '.obsidian/app.json', text: '{}' },
  { path: '.trash/Gone.md', text: 'gone' },
];

try {
  const N = load(path.join(SRC, 'store', 'notesFolder.ts'));
  const plan = N.planNotes('Varn', FILES);
  const by = (p) => plan.notes.find((n) => n.path === p);
  const id = (p) => by(p)?.id;

  ok('N1 what is taken: notes only; a picture is named and left, a hidden folder not read', J(plan.notes.map((n) => n.path).sort()) === J(['Drafts/Chapter One.md', 'Houses/Vale.md', 'Ideas/Long.txt', 'People/Jory.md', 'People/Maren Vale.md', 'People/Minor/Hesper.md', 'Places/The Ninth Berth.md', 'The Count.md']) && J(plan.left) === J(['People/portrait.png']), [plan.notes.map((n) => n.path), plan.left]);

  ok('N2 a short note is a Card on its folder\'s Board; a long one or one in Drafts is a Page',
    J(plan.boards.map((b) => [b.folder, b.name, b.notes.map((i) => plan.notes[i].name)])) === J([['', 'Varn', ['The Count']], ['Houses', 'Houses', ['Vale']], ['People', 'People', ['Jory', 'Maren Vale']], ['People/Minor', 'Minor', ['Hesper']], ['Places', 'Places', ['The Ninth Berth']]])
    && J(plan.pages.map((i) => plan.notes[i].path)) === J(['Drafts/Chapter One.md', 'Ideas/Long.txt']) && by('Drafts/Chapter One.md').draft === true && by('Ideas/Long.txt').draft === false,
    [plan.boards, plan.pages.map((i) => plan.notes[i].path)]);

  ok('N3 the folder names give the kind, the nearest winning', J(['People/Maren Vale.md', 'People/Minor/Hesper.md', 'Places/The Ninth Berth.md', 'Houses/Vale.md', 'The Count.md', 'Drafts/Chapter One.md'].map((p) => by(p).cardKind)) === J(['person', 'person', 'place', 'house', null, null]), plan.notes.map((n) => [n.path, n.cardKind]));

  const m = by('People/Maren Vale.md');
  ok('N4 aliases are Also Called; tags stay as #tags, not twice; other front matter is kept as lines', J(m.also) === J(['The Harbourmaster', 'Mar']) && m.text.startsWith('born: 1802\n"odd line\n\n') && m.text.endsWith('\n\n#harbour') && (m.text.match(/#varn/g) || []).length === 1 && !/alias|tags:/i.test(m.text), [m.also, m.text]);

  const pairs = plan.links.map(([a, b]) => [plan.notes[a].name, plan.notes[b].name].sort().join('+')).sort();
  ok('N5 links that find a note are connections, said once, and her words keep the plain name', J(pairs) === J(['Chapter One+The Ninth Berth', 'Jory+Maren Vale', 'Jory+The Count', 'Maren Vale+The Ninth Berth']) && m.text.includes('She keeps the berth. #varn\nWith Jory and Jory again.') && by('People/Jory.md').text.startsWith('Jory knows maren vale and The Count'), [pairs, m.text, by('People/Jory.md').text]);

  ok('N6 a link to nothing is listed and kept; a picture in a note is not a missing note', J(plan.dangling.map((d) => [plan.notes[d.from].name, d.to])) === J([['Jory', 'Nobody Here']]) && by('People/Jory.md').text.includes('[[Nobody Here]]') && m.text.includes('![[maren.png]]') && by('The Count.md').text.includes('[[#Later]]'), [plan.dangling, by('The Count.md').text]);

  ok('N7 a heading that only says the note\'s name is not said twice', !m.text.includes('# Maren Vale'), m.text);

  const many = Array.from({ length: 2000 }, (_, i) => ({ path: `Folder ${i % 20}/Note ${i}.md`, text: `---\ntags: [a]\n---\nA line about [[Note ${(i * 7) % 2000}]] and [[Note ${(i + 1) % 2000}]].` }));
  const t0 = Date.now();
  const big = N.planNotes('Big', many);
  const ms = Date.now() - t0;
  ok('N8 2,000 notes are planned in under a second', ms < 1000 && big.notes.length === 2000 && big.boards.length === 20 && big.links.length > 3000 && big.dangling.length === 0 && N.planBytes(big) > 1_000_000, [ms, big.boards.length, big.links.length, big.dangling.length, N.planBytes(big)]);
  const hl = N.takeHighlights ? N.takeHighlights('A ==tide== and ==two words== `==code==` https://x.test/a?q==b== %%aside%%\n=====\nlast ==one==') : null;
  ok('N9 ==x== is a highlight; code, addresses, %%x%% and a row of === stay', !!hl && hl.text === 'A tide and two words `==code==` https://x.test/a?q==b== %%aside%%\n=====\nlast one' && J(hl.spans.map(([a, b]) => hl.text.slice(a, b))) === J(['tide', 'two words', 'one']) && N.takeHighlights('==a== ==b==', 1).text === 'a ==b==', hl);
} catch (e) {
  ok('the planner loads', false, String(e && e.stack || e));
}

const passed = checks.filter(Boolean).length;
console.log(passed === checks.length && checks.length === NAMES.length ? `\nNOTES-FOLDER-UNIT VERIFY: PASS (${checks.length} checks)` : `\nNOTES-FOLDER-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
process.exit(passed === checks.length && checks.length === NAMES.length ? 0 : 1);
