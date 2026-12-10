// TRUST, T1 (the notes brief of Dec 9; Fable, 4:53 pm): a tag is read from a Card's words. The REAL store/cardTags.ts, bundled; no browser.
//
//   U1  both stored forms read: what she types ("\#idea" at a line's start, "\_") and the phone's or an older copy's bare words
//   U2  what is a tag and what is not: "#ch3", "#place/gate"; never "#1", "C#sharp", "a#b", a web address's "#part", or a heading's "# "
//   U3  formatting: the tag is what the Card shows; formatting marks are no part of it
//   U4  rewriting or removing a tag changes only what the chip shows, stores the new words as typing would, and moves no other character
//   U5  her tags: case is one tag, spelled as on the most recently changed Board; the count is Cards
//   U6  what never counts: a Page's words, a Board's name, a ported Card, a removed Card, a removed Board, the Trash; a photo's caption does
//   U7  one tag's Cards come as (Board, Card) pairs with where it sits in the stored words
//   U8  nothing on a Page asks: no file of the Page or its editor reads this module
//
// Run: node scripts/harness/card-tags-unit.mjs (from apps/desktop; on Actions via harness.yml). Exit 1 on any failure.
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
  process.stdout.write(`\nCARD-TAGS VERIFY: ${failed ? 'FAIL' : 'PASS'}${failed ? ` - ${failed}/${checks.length} failed` : ` (${checks.length} checks)`}\n`);
  process.exit(failed ? 1 : 0);
};

if (!fs.existsSync(path.join(SRC, 'store/cardTags.ts'))) {
  for (const n of ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8']) ok(`${n}: there is no tag reader (src/store/cardTags.ts)`, false);
  done();
}

const ls = new Map();
globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), get length() { return ls.size; }, key: (i) => [...ls.keys()][i] ?? null };
const entry = ["export * from './store/cardTags';", "export { cache } from './store/persistence/core';"].join(NL);
const built = await esbuild.build({ stdin: { contents: entry, resolveDir: SRC, sourcefile: 'entry-tags.ts', loader: 'ts' }, bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent', define: { 'process.env.NODE_ENV': '"production"' } });
const m = await import('data:text/javascript;base64,' + Buffer.from(built.outputFiles[0].text).toString('base64'));

const read = (words) => m.tagsIn(words).map((t) => t.tag);

// U1
{
  const typed = `${B}#idea at the gate #Place and ${B}#odren${B}_two`;
  const bare = '#idea at the gate #Place and\n#odren_two';
  ok('U1 both stored forms read', J(read(typed)) === J(['idea', 'Place', 'odren_two']) && J(read(`${B}#odren${B}_two`)) === J(['odren_two']) && J(read(bare)) === J(['idea', 'Place', 'odren_two']), J({ typed: read(typed), bare: read(bare) }));
}
// U2
{
  const yes = ['#ch3', '#place/gate', '(#idea)', '"#idea"', '“#idea', '> #idea', '- #idea', '## #title', '#a-b', '#café'];
  const no = ['#1', 'C#sharp', 'a#b', 'http://a.test/page#part', '# Heading', '## Heading', 'item #', '##'];
  const missed = yes.filter((s) => read(s).length !== 1);
  const taken = no.filter((s) => read(s).length !== 0);
  ok('U2 what is a tag and what is not', !missed.length && !taken.length && J(read('#place/gate.')) === J(['place/gate']), J({ missed, taken }));
}
// U3
{
  const bold = '**#odren** here';
  const half = 'at #od**ren** now';
  const shown = (words, t) => t.parts.map(([a, b]) => words.slice(a, b)).join('');
  const t1 = m.tagsIn(bold)[0]; const t2 = m.tagsIn(half)[0];
  ok('U3 formatting marks are no part of the tag', t1?.tag === 'odren' && shown(bold, t1) === '#odren' && t2?.tag === 'odren' && shown(half, t2) === '#odren', J({ t1, t2 }));
}
// U4
{
  const typed = `${B}#idea first\nthen #idea again, 2 ${B}* 3`;
  const both = m.tagsIn(typed);
  const renamed = m.rewriteTag(m.rewriteTag(typed, both[1], '#place_gate'), both[0], '#place_gate');
  const want = `${B}#place${B}_gate first\nthen #place${B}_gate again, 2 ${B}* 3`;
  const removed = m.rewriteTag(typed, both[1], '');
  const bold = '**#idea** stays';
  ok('U4 rewriting and removing change only what the chip shows', renamed === want && J(read(renamed)) === J(['place_gate', 'place_gate'])
    && removed === `${B}#idea first\nthen  again, 2 ${B}* 3` && m.rewriteTag(bold, m.tagsIn(bold)[0], '#gate') === '**#gate** stays', J({ renamed, removed }));
}
// U5, U6, U7
{
  const card = (id, text, over = {}) => ({ id, kind: 'text', text, x: 0, y: 0, w: 0.2, h: 0.1, z: 0, ...over });
  const board = (id, boxes, over = {}) => ({ id, pageType: 'board', text: 'A board named #boardname', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', boxes, ...over });
  m.cache.journalEntries.length = 0;
  m.cache.journalEntries.push(
    board('b-old', [card('c1', '#Idea twice #idea'), card('c2', 'a #gate'), card('c3', '#ported', { sourceEntryId: 'p1' }), card('c4', '#gone', { deletedAt: '2026-12-02T00:00:00.000Z' }), card('c5', 'a photo of the #gate', { file: 'file:x' }),
      { id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0 }]),
    board('b-new', [card('c6', 'later #IDEA')], { updatedAt: '2026-12-05T00:00:00.000Z' }),
    board('b-dead', [card('c7', '#dead')], { deletedAt: '2026-12-03T00:00:00.000Z' }),
    board('b-trash', [card('c8', '#trashed'), { id: 'meta', kind: 'board-meta', systemKind: 'trash', x: 0, y: 0, w: 0, h: 0, z: 0 }]),
    { id: 'p1', pageType: 'page', text: 'a page says #pageword', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-06T00:00:00.000Z' },
  );
  const tags = m.herTags();
  const idea = tags.find((t) => t.key === 'idea');
  // PARKED (Fable, Dec 10, 9:25 am: "one spelling for a tag everywhere: the spelling most of its Cards use; on a tie, the first met"), the old line verbatim:
  //   ok('U5 case is one tag, spelled as on the most recently changed Board; the count is Cards', idea?.tag === 'IDEA' && idea.count === 2 && J([...idea.boards].sort()) === J(['b-new', 'b-old']), J(tags));
  // SUCCESSOR (one Card says "#Idea ... #idea" and a later Board's Card "#IDEA": a tie, so the first met):
  ok('U5 case is one tag, spelled as the first met when no spelling leads; the count is Cards', idea?.tag === 'Idea' && idea.count === 2 && J([...idea.boards].sort()) === J(['b-new', 'b-old']), J(tags));
  {
    const kept = [...m.cache.journalEntries];
    m.cache.journalEntries.length = 0;
    m.cache.journalEntries.push(board('s1', [card('a', '#Ch3'), card('b', '#ch3')]), board('s2', [card('c', '#ch3 #CH3'), card('d', '#Oak'), card('e', '#oak')], { updatedAt: '2026-12-09T00:00:00.000Z' }));
    const spelt = Object.fromEntries(m.herTags().map((t) => [t.key, t.tag]));
    const typing = m.tagsFor('s1', 'a', '#Ch3 and #ch', 9).find((t) => t.key === 'ch3');
    ok('U5b the spelling most Cards use wins, each Card counted once for each way it writes it; the "#" list says the same', spelt.ch3 === 'ch3' && spelt.oak === 'Oak' && typing?.tag === 'ch3' && typing.count === 3, J({ spelt, typing }));
    m.cache.journalEntries.length = 0;
    m.cache.journalEntries.push(...kept);
  }
  ok('U6 only text Cards of her own count: a photo caption does; Page words, Board names, ported, removed and Trash do not', J(tags.map((t) => `${t.key}:${t.count}`)) === J(['gate:2', 'idea:2']), J(tags));
  const pairs = m.cardsWithTag('#Idea');
  ok('U7 one tag\'s Cards as (Board, Card) pairs with where it sits', J(pairs.map((p) => [p.boardId, p.boxId, p.at.length])) === J([['b-old', 'c1', 2], ['b-new', 'c6', 1]]) && J([pairs[0].at[0].from, pairs[0].at[0].to]) === J([0, 5]), J(pairs));
}
// U8
{
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
  const readers = walk(SRC).filter((f) => /from '[^']*\/cardTags'|import\('[^']*\/cardTags'\)/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(SRC, f).split(path.sep).join('/'));
  const onThePage = readers.filter((f) => /^pages\/|ForwardOnlyEditor|freeWriteHost|^store\/persistence\//.test(f));
  ok('U8 nothing on a Page asks for tags', readers.length > 0 && onThePage.length === 0, J({ readers, onThePage }));
}
// U9 - T2: the tag being typed at the caret
{
  const at = (words, caret = words.length) => (m.typingTag ? m.typingTag(words, caret) : undefined);
  const q = (words, caret) => at(words, caret)?.query ?? null;
  const picked = (words, caret, tag) => { const f = at(words, caret); return f ? m.rewriteTag(words, f, tag) : null; };
  const r = {
    bare: q('a #'), typed: q(`${B}#od`), inside: q('a #odea', 5), digit: q('a #1'), glued: q('a#b'), none: q('plain words'),
    bold: picked('**#od**', 5, '#odren'), start: picked(`${B}#od`, 4, '#odren'), mid: picked('a #o and more', 4, '#oak'),
  };
  ok('U9 the tag being typed: "#" and what follows it, ending at the caret; picking replaces only it',
    J(r) === J({ bare: '', typed: 'od', inside: null, digit: null, glued: null, none: null, bold: '**#odren**', start: `${B}#odren`, mid: 'a #oak and more' }), J(r));
}
// U10 - T2: what the list is made from, inside one Card
{
  const card = (id, text) => ({ id, kind: 'text', text, x: 0, y: 0, w: 0.2, h: 0.1, z: 0 });
  m.cache.journalEntries.length = 0;
  m.cache.journalEntries.push({ id: 'b1', pageType: 'board', text: 'b', source: 'page', createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', boxes: [card('c1', '#odren #oak'), card('c2', '#odren'), card('mine', '#odren #od')] });
  const words = '#odren #od';   // the Card in front of her, the second tag being typed
  const all = m.tagsFor ? m.tagsFor('b1', 'mine', words, 7) : [];
  const got = all.map((t) => `${t.key}:${t.count}`);
  const offer = m.offerTags ? m.offerTags(all, 'od') : null;
  ok('U10 other Cards from the cache, this one from the words in front of her, without the tag she is typing',
    J(got) === J(['odren:3', 'oak:1']) && J(offer?.tags.map((t) => t.key)) === J(['odren']) && offer.fresh === true && m.offerTags(all, 'ODREN').fresh === false && m.offerTags(all, '').fresh === false, J({ got, offer }));
}
done();
