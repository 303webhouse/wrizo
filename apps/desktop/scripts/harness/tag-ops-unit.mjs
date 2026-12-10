// TUTOR-B, T3 (the notes brief of Dec 9; Fable, 4:53 pm): Rename and Merge rewrite a tag in her words, with one Undo. The REAL store/tagOps.ts, bundled; no browser.
//
//   O1  Rename rewrites the tag in every Card that says it, on every Board, in both stored forms; bold and italic stay on their words; no other character moves
//   O2  Rename to a tag she already has is a Merge: one tag after, and the count is Cards
//   O3  Undo puts every Card back exactly, words and marks
//   O4  Undo refuses when a Card's words have changed since, and writes nothing
//   O5  a name that is no tag ("1", "two words", nothing) is refused and nothing is written
//   O6  only the words of Cards that say the tag are written: other Cards, removed Cards, ported Cards, the Trash and Pages are untouched
//   O7  the list of tags is built once and kept until a Board changes: saving a Page's words does not read the Cards again
//   O8  nothing on a Page asks: no file of the Page or its editor reads the tag modules
//
// Run: node scripts/harness/tag-ops-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '..', '..', 'src');
const require = createRequire(import.meta.url);
const esbuild = createRequire(require.resolve('vite'))('esbuild');
const NL = String.fromCharCode(10);
const B = String.fromCharCode(92);   // the backslash typing stores

const checks = [];
const ok = (name, pass, detail) => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const done = () => {
  for (const c of checks) process.stdout.write(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass || !c.detail ? '' : '  ' + c.detail}\n`);
  const failed = checks.filter((c) => !c.pass).length;
  process.stdout.write(`\nTAG-OPS VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
  process.exit(failed ? 1 : 0);
};

if (!fs.existsSync(path.join(SRC, 'store/tagOps.ts'))) {
  for (const n of ['O1', 'O2', 'O3', 'O4', 'O5', 'O6', 'O7', 'O8']) ok(`${n}: there is no way to rename a tag (src/store/tagOps.ts)`, false);
  done();
}

const ls = new Map();
globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
const entry = ["export * from './store/tagOps';", "export { herTags } from './store/cardTags';", "export { cache } from './store/persistence/core';"].join(NL);
const built = await esbuild.build({ stdin: { contents: entry, resolveDir: SRC, sourcefile: 'entry-tag-ops.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' } });
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));

const AT = '2026-12-01T00:00:00.000Z';
const card = (id, text, over = {}) => ({ id, kind: 'text', text, x: 0, y: 0, w: 0.2, h: 0.1, z: 0, ...over });
const board = (id, boxes, over = {}) => ({ id, pageType: 'board', text: `Board ${id}`, source: 'page', createdAt: AT, updatedAt: AT, boxes, ...over });
const seed = () => {
  m.cache.journalEntries.length = 0;
  m.cache.journalEntries.push(
    board('a', [
      card('a1', `${B}#idea at gate`, { textMarks: [{ start: 10, end: 14, b: true }] }),
      card('a2', '**#Idea** and #idea, 2 * 3'),
      card('a3', 'no tag here'),
      card('a4', '#idea thrown away', { deletedAt: AT }),
      card('a5', '#idea from a Page', { sourceEntryId: 'p1' }),
    ]),
    board('b', [card('b1', 'a #idea and a #thought'), card('b2', '#thought alone')]),
    board('t', [card('t1', '#idea in the Trash'), { id: 'meta', kind: 'board-meta', systemKind: 'trash', x: 0, y: 0, w: 0, h: 0, z: 0 }]),
    { id: 'p1', pageType: 'page', text: 'a page says #idea', source: 'page', createdAt: AT, updatedAt: AT },
  );
};
const box = (b, id) => m.cache.journalEntries.find((e) => e.id === b).boxes.find((x) => x.id === id);
const words = () => Object.fromEntries(m.cache.journalEntries.flatMap((e) => (e.boxes ? e.boxes.filter((x) => x.kind === 'text').map((x) => [x.id, x.text]) : [[e.id, e.text]])).sort(([a], [b]) => a.localeCompare(b)));

// O1, O6
seed();
const before = words();
const marksBefore = J(box('a', 'a1').textMarks);
const step = m.renameTag('idea', 'place_gate');
const after = words();
const P = `place${B}_gate`;
ok('O1 every Card that says it, both stored forms, bold on its words, no other character moved',
  after.a1 === `${B}#${P} at gate` && after.a2 === `**#${P}** and #${P}, 2 * 3` && after.b1 === `a #${P} and a #thought`
  && step?.cards.length === 3 && (() => { const mk = box('a', 'a1').textMarks?.[0]; return !!mk && after.a1.slice(mk.start, mk.end) === 'gate'; })(),
  J({ a1: after.a1, a2: after.a2, b1: after.b1, marks: box('a', 'a1').textMarks }));
const untouched = ['a3', 'a4', 'a5', 'b2', 't1', 'p1'].filter((id) => after[id] !== before[id]);
ok('O6 nothing else is written: other, removed and ported Cards, the Trash and Pages', !!step && untouched.length === 0 && !!box('a', 'a4').deletedAt, J({ untouched }));

// O3
const undone = step ? m.undoTag(step) : false;
ok('O3 Undo puts every Card back exactly', undone === true && J(words()) === J(before) && J(box('a', 'a1').textMarks) === marksBefore, J({ undone, marks: box('a', 'a1').textMarks }));

// O4
seed();
const s4 = m.renameTag('idea', 'gate');
if (s4) box('b', 'b1').text += ' and more';
const mid = J(words());
const refused = s4 ? m.undoTag(s4) : null;
ok('O4 Undo refuses when the words changed since, writing nothing', refused === false && J(words()) === mid, J({ refused }));

// O2
seed();
m.renameTag('idea', 'Thought');
const tags = m.herTags();
ok('O2 renaming to a tag she has is a Merge: one tag, counted by Cards', J(tags.map((t) => `${t.key}:${t.count}`)) === J(['thought:4']), J(tags));

// O5
seed();
const was = J(words());
const bad = ['1', 'two words', '', '#', 'a.b'].filter((n) => m.renameTag('idea', n) !== null);
ok('O5 a name that is no tag is refused and nothing is written', bad.length === 0 && J(words()) === was && m.tagName('#Place/gate') === 'Place/gate' && m.tagName(' ch3 ') === 'ch3', J({ bad }));

// O7
seed();
const one = m.tagList();
m.cache.journalEntries[3] = { ...m.cache.journalEntries[3], text: 'the page saved again', updatedAt: '2026-12-08T00:00:00.000Z' };
const two = m.tagList();
m.cache.journalEntries[1] = { ...m.cache.journalEntries[1], boxes: [...m.cache.journalEntries[1].boxes, card('b3', '#fresh')] };
const three = m.tagList();
ok('O7 the list is kept until a Board changes', one === two && three !== two && three.some((t) => t.key === 'fresh'), J({ same: one === two, three: three.map((t) => t.key) }));

// O8
{
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
  const readers = walk(SRC).filter((f) => /from '[^']*\/tagOps'/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(SRC, f).split(path.sep).join('/'));
  const onThePage = readers.filter((f) => /^pages\/PageEditor|^pages\/pageEditor\/|ForwardOnlyEditor|freeWriteHost|^store\/persistence\//.test(f));
  ok('O8 nothing on a Page asks for tags', readers.length > 0 && onThePage.length === 0, J({ readers, onThePage }));
}
done();
