// WHERE DID I SAY THAT?, TIP 1: EVERY MENTION OF ONE CARD (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5). Browserless: the real store/mentions.ts bundled with esbuild.
// Pure: a Card's name, its Also Called and the first names her Names tab allows, looked for through her Pages in order (each Page's Sections in order), prose and scripts. Each mention comes back with her whole
// sentence letter for letter, the Page and Section it is on, and where it is. Not read here: the Trash, her notes, a Section that builds itself (the caller hands over only what is read). Nothing is written.
//   W1  a character named in three sentences on two Pages: three slips, each her whole sentence, each with its Page and Section (STUDIO's case)
//   W2  the order: her Pages as given, each Page's Sections as given, each Section's text first to last
//   W3  a name that is also a common word shows what the plain search finds and claims nothing more (a Card called Will: "Will you come?" and not "the will")
//   W4  Also Called counts; a whole word; "Jonah's" is Jonah and Jonahson is not
//   W5  a first name the Names tab allows is a slip and says it is a part; one another Card holds is not
//   W6  the same places as the Names tab's own count: one way to find a name (storyNames's places, for the same Card)
//   W7  a longer name of another Card wins where they overlap ("Maren Oake" is not also "Oake")
//   W8  her whole sentence, letter for letter: curly quotes kept, a closing quote kept, a question mark, a line's end, and the sentence is a slice of her words
//   W9  where a stop is not an end: "Mr. Oake", a single initial, a lower-case word after "?" and a closing quote
//   W10 a script: action, dialogue, a scene heading and a parenthetical are read; a character's cue is not, and a struck line is not; the slip names the element and stands in its words
//   W11 a Card that is not named in her words gives nothing; no Pages gives nothing
//   W12 reading writes nothing: her Pages and the Card are as they were
//   W13 300,000 words in sixty Sections are read quickly (the middle of five runs under 100 ms)
// UNDER THE SCREEN (tip 3):
//   W14 one row for each Person and Place Card, with how many of her lines name it and on how many Pages; a row counts just what the Card's own reading finds
//   W15 one line for each sentence, however many times it names her Card, with every name in it marked
//   W16 the rows of 60 Cards in 300,000 words are worked out quickly (the middle of five runs under 1,000 ms)
//
// Run:  node apps/desktop/scripts/harness/where-said-unit.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${String(detail).slice(0, 900)}]` : ''}`); };
const J = (v) => JSON.stringify(v);
const WANT = 17;
if (!fs.existsSync(path.join(SRC, 'store', 'mentions.ts'))) {
  console.log('FAIL  src/store/mentions.ts does not exist yet\n\nWHERE-SAID-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/mentions'; export { storyNames, findNames } from './store/storyNames';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const KINDS = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }]), def('house', 'House'), def('studio-place', 'Place')];
const board = (id, ...boxes) => ({ id, name: id, boxes: [...boxes, ...KINDS] });
const P = (id, name, also) => card(id, name, { cardKind: 'person', ...(also ? { fields: { alsocalled: also } } : {}) });
const L = (id, name) => card(id, name, { cardKind: 'studio-place' });
const H = (id, name) => card(id, name, { cardKind: 'house' });
const page = (id, ...sections) => ({ id, sections: sections.map((s, i) => (typeof s === 'string' ? { id: `${id}.s${i + 1}`, text: s } : s)) });
const el = (id, t, text, extra = {}) => ({ id, t, text, ...extra });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const of = (boards, boardId, cardId, pages) => { const f = m.cardForms(boards, boardId, cardId); return f ? m.mentionsOf(f.card, pages, f.others) : null; };
const said = (slips) => slips.map((s) => s.sentence);

run('W1: a character named in three sentences on two Pages gives three slips, each her whole sentence and its Page', () => {
  const bs = [board('a', P('m', 'Maren Oake'))];
  const pages = [
    page('p1', 'The quay was empty. Maren Oake came down at dusk, carrying the lamp. Nobody spoke to her. Later Maren Oake went home.'),
    page('p2', 'Rain all night.\nThe ferry horn sounded, and Maren Oake did not look up.'),
  ];
  const got = of(bs, 'a', 'm', pages);
  const want = [['p1', 'p1.s1', 'Maren Oake came down at dusk, carrying the lamp.'], ['p1', 'p1.s1', 'Later Maren Oake went home.'], ['p2', 'p2.s1', 'The ferry horn sounded, and Maren Oake did not look up.']];
  return [!!got && J(got.map((s) => [s.page, s.section, s.sentence])) === J(want), J(got && got.map((s) => [s.page, s.section, s.sentence]))];
});
run('W2: her Pages as given, each Page\'s Sections as given, each Section first to last', () => {
  const bs = [board('a', P('t', 'Tess'))];
  const pages = [page('b', 'Tess one. Tess two.', 'Tess three.'), page('a', 'Tess four.')];
  const got = of(bs, 'a', 't', pages);
  return [!!got && J(got.map((s) => [s.page, s.section, s.at])) === J([['b', 'b.s1', 0], ['b', 'b.s1', 10], ['b', 'b.s2', 0], ['a', 'a.s1', 0]]), J(got && got.map((s) => [s.page, s.section, s.at]))];
});
run('W3: a name that is also a common word shows what the plain search finds, and nothing more', () => {
  const bs = [board('a', P('w', 'Will'))];
  const got = of(bs, 'a', 'w', [page('p', 'Will you come? The will was read aloud. "Is it will or Will?" asked Tess.')]);
  return [!!got && J(said(got)) === J(['Will you come?', '"Is it will or Will?" asked Tess.']), J(got && said(got))];
});
run('W4: Also Called counts; a whole word; "Jonah\'s" is Jonah and Jonahson is not', () => {
  const bs = [board('a', P('j', 'Jonah Brey', 'Jonah, the Heron'))];
  const got = of(bs, 'a', 'j', [page('p', 'Jonah\'s boat was late. The Heron waved. Jonahson did not. A heron flew past. Mary-Jonah left.')]);
  return [!!got && J(said(got)) === J(['Jonah\'s boat was late.', 'The Heron waved.']), J(got && said(got))];
});
run('W5: a first name the Names tab allows is a slip that says it is a part; one another Card holds is not', () => {
  const bs = [board('a', P('m', 'Maren Oake'), P('o', 'Sela Oake'))];
  const got = of(bs, 'a', 'm', [page('p', 'Maren Oake spoke first. Then Maren said no. Oake never came.')]);
  return [!!got && J(got.map((s) => [s.sentence, !!s.part])) === J([['Maren Oake spoke first.', false], ['Then Maren said no.', true]]), J(got && got.map((s) => [s.sentence, s.part]))];
});
run('W6: the same places as the Names tab\'s own count', () => {
  const bs = [board('a', P('m', 'Maren Oake', 'Mare'), L('h', 'Harbour'), H('x', 'House of Oake'))];
  const texts = ['Maren Oake walked the Harbour. Mare said the House of Oake was shut.', 'At the harbour, Mare; at the Harbour, Maren Oake.'];
  const view = m.storyNames(bs, texts.map((text, i) => ({ id: `s${i + 1}`, text })));
  const pages = texts.map((text, i) => ({ id: `p${i + 1}`, sections: [{ id: `s${i + 1}`, text }] }));
  const forPerson = of(bs, 'a', 'm', pages).filter((s) => !s.part), forPlace = of(bs, 'a', 'h', pages);
  const names = (row) => row.places.map((p) => [p.section, p.at, p.end]);
  const mine = (slips) => slips.map((s) => [s.section, s.at, s.end]);
  return [J(mine(forPerson)) === J(names(view.characters[0])) && J(mine(forPlace)) === J(names(view.locations[0])) && forPerson.length === 4 && forPlace.length === 2, J([mine(forPerson), names(view.characters[0]), mine(forPlace), names(view.locations[0])])];
});
run('W7: a longer name of another Card wins where they overlap', () => {
  const bs = [board('a', P('o', 'Oake'), P('m', 'Maren Oake'))];
  const got = of(bs, 'a', 'o', [page('p', 'Maren Oake spoke. Oake did not.')]);
  return [!!got && J(said(got)) === J(['Oake did not.']), J(got && said(got))];
});
run('W8: her whole sentence, letter for letter', () => {
  const bs = [board('a', P('t', 'Tess'))];
  const text = '“Where is Tess?” he asked. Tess… said nothing!\nTess? Nobody knew.  “She left,” Tess whispered.';
  const got = of(bs, 'a', 't', [page('p', text)]);
  const slices = got && got.every((s) => text.slice(s.from, s.to) === s.sentence && s.from <= s.at && s.end <= s.to && text.slice(s.at, s.end) === 'Tess');
  return [!!got && !!slices && J(said(got)) === J(['“Where is Tess?” he asked.', 'Tess… said nothing!', 'Tess?', '“She left,” Tess whispered.']), J(got && said(got))];
});
run('W9: where a stop is not an end', () => {
  const bs = [board('a', P('o', 'Oake'))];
  const got = of(bs, 'a', 'o', [page('p', 'He met Mr. Oake at the quay. J. R. Oake was there too. “Is it Oake?” she said. Then Oake left at 3.30 p.m. and never came back.')]);
  return [!!got && J(said(got)) === J(['He met Mr. Oake at the quay.', 'J. R. Oake was there too.', '“Is it Oake?” she said.', 'Then Oake left at 3.30 p.m. and never came back.']), J(got && said(got))];
});
run('W10: a script: action, dialogue, a scene heading and a parenthetical are read; a cue and a struck line are not', () => {
  const bs = [board('a', P('m', 'Maren'), L('h', 'Harbour'))];
  const elements = [
    el('e1', 'scene', 'EXT. HARBOUR - DAY'), el('e2', 'action', 'Maren hauls the net. The Harbour is still.'), el('e3', 'character', 'MAREN'), el('e4', 'paren', '(to Maren, low)'),
    el('e5', 'dialogue', 'Not today, Maren. Not ever.'), el('e6', 'action', 'Maren was cut.', { struck: true }),
  ];
  const pages = [{ id: 'sc', sections: [{ id: 'sc.1', elements }] }];
  const person = of(bs, 'a', 'm', pages), place = of(bs, 'a', 'h', pages);
  const inEl = (slips) => slips.every((s) => { const e = elements.find((x) => x.id === s.element); return e && e.text.slice(s.at, s.end).toLowerCase() === s.sentence.slice(s.at - s.from, s.end - s.from).toLowerCase(); });
  return [!!person && !!place && J(person.map((s) => [s.element, s.sentence])) === J([['e2', 'Maren hauls the net.'], ['e4', '(to Maren, low)'], ['e5', 'Not today, Maren.']]) && J(place.map((s) => [s.element, s.sentence])) === J([['e1', 'EXT. HARBOUR - DAY'], ['e2', 'The Harbour is still.']]) && inEl(person) && inEl(place), J([person && person.map((s) => [s.element, s.sentence]), place && place.map((s) => [s.element, s.sentence])])];
});
run('W11: a Card that is not named gives nothing; no Pages gives nothing', () => {
  const bs = [board('a', P('m', 'Maren Oake'))];
  const none = of(bs, 'a', 'm', [page('p', 'Nobody here.')]);
  const empty = of(bs, 'a', 'm', []);
  const missing = m.cardForms(bs, 'a', 'nope');
  return [J(none) === '[]' && J(empty) === '[]' && missing === null, J([none, empty, missing])];
});
run('W12: reading writes nothing', () => {
  const bs = [board('a', P('m', 'Maren Oake', 'Mare'))];
  const pages = [page('p', 'Maren Oake and Mare.'), { id: 'q', sections: [{ id: 'q.1', elements: [el('e1', 'action', 'Maren Oake waits.')] }] }];
  const before = J([bs, pages]);
  const f = m.cardForms(bs, 'a', 'm');
  m.mentionsOf(f.card, pages, f.others);
  return [J([bs, pages]) === before, ''];
});
run('W13: 300,000 words in sixty Sections are read quickly', () => {
  const names = Array.from({ length: 60 }, (_, i) => `Name${String.fromCharCode(65 + (i % 26))}${i}`);
  const bs = [board('a', ...names.map((n, i) => P(`c${i}`, n)))];
  const sections = Array.from({ length: 60 }, (_, s) => ({ id: `s${s}`, text: Array.from({ length: 5000 }, (_, i) => (i % 25 === 0 ? `${names[(i + s) % 60]} said so.` : 'The harbour was quiet.')).join(' ') }));
  const f = m.cardForms(bs, 'a', 'c7');
  const times = [];
  let n = 0;
  for (let i = 0; i < 5; i += 1) { const from = performance.now(); n = m.mentionsOf(f.card, [{ id: 'p', sections }], f.others).length; times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[2];
  return [n > 0 && mid < 100, `${n} slips, ${Math.round(mid)} ms`];
});

// SUCCESSOR (continuity-build-brief-dec23.md, 7:35 pm: a first name is counted once she has pressed Count Them Too, as in the Names tab). The former check, verbatim:
//> run('W14: one row for each Person and Place, with the lines that name it and the Pages they are on, as the Card\'s own reading finds them', () => {
//>   const bs = [board('a', P('m', 'Maren Oake', 'Mare'), P('s', 'Sela'), L('h', 'Harbour'), H('x', 'Oake'), card('n', 'A note about Maren'))];
//>   const pages = [page('p1', 'Maren Oake saw the Harbour. Maren, said Sela. Mare and Maren Oake left.'), page('p2', 'The Harbour was shut.', 'Sela waited by the Harbour. Sela waited.'), page('p3', 'Nothing.')];
//>   const rows = m.mentionRows(bs, pages, 'p2');
//>   const got = rows.map((r) => [r.name, r.kind, r.lines, r.pages, r.firstHere !== null]).sort();
//>   const want = [['Harbour', 'place', 3, 2, true], ['Maren Oake', 'person', 3, 1, false], ['Sela', 'person', 3, 2, true]];
//>   const agree = rows.every((r) => m.linesOf(of(bs, r.board, r.card, pages)).length === r.lines);
//>   return [J(got) === J(want) && agree, J([got, agree])];
//> });
run('W14: one row for each Person and Place, counted as the Names tab counts: the Card\'s name and Also Called, never a first name alone', () => {
  const bs = [board('a', P('m', 'Maren Oake', 'Mare'), P('s', 'Sela'), L('h', 'Harbour'), H('x', 'Oake'), card('n', 'A note about Maren'))];
  const pages = [page('p1', 'Maren Oake saw the Harbour. Maren, said Sela. Mare and Maren Oake left.'), page('p2', 'The Harbour was shut.', 'Sela waited by the Harbour. Sela waited.'), page('p3', 'Nothing.')];
  const rows = m.mentionRows(bs, pages, 'p2');
  const got = rows.map((r) => [r.name, r.kind, r.lines, r.pages, r.firstHere !== null]).sort();
  const want = [['Harbour', 'place', 3, 2, true], ['Maren Oake', 'person', 2, 1, false], ['Sela', 'person', 3, 2, true]];
  const agree = rows.every((r) => { const f = m.cardForms(bs, r.board, r.card); return m.linesOf(m.mentionsOf({ name: f.card.name, also: f.card.also }, pages, [...f.others, ...f.card.parts])).length === r.lines; });
  return [J(got) === J(want) && agree, J([got, agree])];
});
run('W17: the sentence search finds what the whole text would: a name after a title\'s stop, at a sentence\'s start, across many sentences', () => {
  const bs = [board('a', P('m', 'Mr. Oake'), P('t', 'Tess'))];
  const text = 'Then Mr. Oake came. Tess left. A long line with nobody in it. TESS! "Tess," he said. Nobody. Mr. Oake.';
  const pages = [page('p', text)];
  const oake = of(bs, 'a', 'm', pages).map((s) => [s.at, s.sentence]), tess = of(bs, 'a', 't', pages).map((s) => s.sentence);
  const whole = m.findNames(text, ['Mr. Oake', 'Tess']).map((f) => f.at).sort((a, b) => a - b);
  const mine = [...of(bs, 'a', 'm', pages), ...of(bs, 'a', 't', pages)].map((s) => s.at).sort((a, b) => a - b);
  return [J(mine) === J(whole) && J(tess) === J(['Tess left.', 'TESS!', '"Tess," he said.']) && oake.length === 2, J([mine, whole, oake, tess])];
});
run('W15: one line for each sentence, with every name in it marked', () => {
  const bs = [board('a', P('m', 'Maren Oake', 'Mare'))];
  const pages = [page('p', 'Mare, said Mare, and Maren Oake heard. Later Maren slept.')];
  const lines = m.linesOf(of(bs, 'a', 'm', pages));
  const marked = lines.map((l) => [l.sentence, l.marks.map(([a, b]) => l.sentence.slice(a, b))]);
  return [J(marked) === J([['Mare, said Mare, and Maren Oake heard.', ['Mare', 'Mare', 'Maren Oake']], ['Later Maren slept.', ['Maren']]]) && lines[1].part === true && lines[0].part === false, J([marked, lines.map((l) => l.part)])];
});
run('W16: the rows of 60 Cards in 300,000 words', () => {
  const names = Array.from({ length: 60 }, (_, i) => `Name${i}x`);
  const bs = [board('a', ...names.map((n, i) => P(`c${i}`, n)))];
  const sections = Array.from({ length: 60 }, (_, s) => ({ id: `s${s}`, text: Array.from({ length: 5000 }, (_, i) => (i % 25 === 0 ? `${names[(i / 25 + s) % 60]} said so.` : 'The harbour was quiet.')).join(' ') }));
  const times = [];
  let n = 0;
  for (let i = 0; i < 5; i += 1) { const from = performance.now(); n = m.mentionRows(bs, [{ id: 'p', sections }], 'p').filter((r) => r.lines > 0).length; times.push(performance.now() - from); }
  const mid = times.sort((a, b) => a - b)[2];
  return [n === 60 && mid < 1000, `${n} rows, ${Math.round(mid)} ms`];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nWHERE-SAID-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
