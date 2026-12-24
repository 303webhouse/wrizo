// THE CONTINUITY CHECK'S OWN HALF, NOTHING SENT (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 2). Browserless: the real store/continuityRead.ts bundled with esbuild.
// Pure: which Cards would be read when she presses, and the guard on what comes back. No AI, no server road and no sending; the privacy sentence is Nick's to rule. Nothing is written.
//   C1  every Board's Cards are read, on three Boards under two Pages, words and fields together; the Trash, a Card with nothing in it and a Board's own tools are not
//   C2  at most 200 Cards: with 340 it says "200 of 340"; the 200 are those this Page names, then those they link to, then the others, each in the order her Boards give them
//   C3  a Card over 2,000 characters is read up to there and counted as cut short; the others are not
//   C4  no Cards: it says so, and nothing would go
//   C5  the count shown before the press is exactly what goes: the items, the count and what is sent are one list
//   C6  the guard keeps a pair whose two lines are both found letter for letter, in this Page or in a Card's words or field, and gives places and a kind
//   C7  the guard drops a pair with a kind not on the list, a line not found, a line found only in a Card that was not sent or beyond the 2,000, a line that differs in a capital, and a pair of one place
//   C8  any sentence that isn't hers is dropped: what comes back is a kind and two places, never a word of the answer's own; an answer that is not the shape drops whole
//   C9  reading writes nothing
//   C10 200 Cards of 2,000 characters and a 50,000-word Page are planned and guarded quickly (the middle of five runs under 250 ms)
// SUCCESSORS (Fable, Dec 23, 7:24 pm; continuity-build-brief-dec23.md): the kinds are STUDIO's six; a pair holds two or three places, at least one on the Page and at least one in a Card; a pair is { kind, places }.
//   C11 the kinds are Kin, Age, Date, Place, Name, Rule, however the answer writes their capitals, and no other
//   C12 a link field goes as the name of what it points to; one whose Card is gone to the Trash stays out
//   C13 Both Right is remembered: the pair stays away until one of its lines changes, each has its own way back, and what is kept is her lines' places and letters and when she pressed
//   C14 two devices: joined pair by pair, the newer press wins, whichever way round
//   C15 a pair whose line she has changed is no longer shown, and one she only moved within its Section still is
//
// Run:  node apps/desktop/scripts/harness/continuity-read-unit.mjs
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
const WANT = 18;
if (!fs.existsSync(path.join(SRC, 'store', 'continuityRead.ts'))) {
  console.log('FAIL  src/store/continuityRead.ts does not exist yet\n\nCONTINUITY-READ-UNIT VERIFY: FAIL - 1/1 failed');
  process.exit(1);
}
const res = await build({ stdin: { contents: "export * from './store/continuityRead'; export { setCitePrinter, citePrinted } from './store/citeMarks';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));

const T = '2026-04-01T00:00:00.000Z';
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.3, h: 0.12, z: 1, text, updatedAt: T, ...extra });
const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
const KINDS = [def('person', 'Person', [{ id: 'alsocalled', name: 'Also Called', type: 'text' }, { id: 'age', name: 'Age', type: 'text' }])];
const P = (id, name, fields) => card(id, name, { cardKind: 'person', ...(fields ? { fields } : {}) });
const link = (id, a, b) => ({ id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, connA: a, connB: b });
const board = (id, ...boxes) => ({ id, name: id, boxes: [...boxes, ...KINDS] });
const run = (label, fn) => { try { const [pass, detail] = fn(); ok(label, pass, detail); } catch (e) { ok(label, false, `threw: ${e && e.message}`); } };
const page = (...texts) => texts.map((text, i) => ({ id: `s${i + 1}`, text }));
const ids = (plan) => plan.items.map((i) => i.card);
const KIND = (m.KINDS && m.KINDS[0]) || 'age';

run('C1: every Board\'s Cards are read, words and fields together; not the Trash, not an empty Card, not a Board\'s own tools', () => {
  const boards = [board('a', P('m', 'Maren Oake\nShe keeps the lamp.', { age: '34' }), card('e', ''), { ...card('t', 'Gone'), deletedAt: T }), board('b', card('h', 'Harbour\nAlways cold.')), board('c', card('q', 'Tess\nThe ferryman.'))];
  const plan = m.planRead(boards, page('Maren came down.'));
  const first = plan.items.find((i) => i.card === 'm');
  return [plan.total === 3 && plan.sent === 3 && J(ids(plan).sort()) === J(['h', 'm', 'q']) && !!first && first.text.includes('She keeps the lamp.') && first.text.includes('Age: 34'), J([plan.total, plan.sent, ids(plan), first && first.text])];
});
run('C2: at most 200: with 340, "200 of 340"; those this Page names, then those they link to, then the others', () => {
  const cards = Array.from({ length: 340 }, (_, i) => card(`c${i}`, `Person${i}\nWords ${i}.`));
  const links = [link('l1', 'c300', 'c250'), link('l2', 'c339', 'c5')];
  const boards = [board('a', ...cards, ...links)];
  const plan = m.planRead(boards, page('Person320 met Person300 near the quay.'));
  const got = ids(plan);
  const head = got.slice(0, 4);
  return [plan.total === 340 && plan.sent === 200 && got.length === 200 && J(head) === J(['c300', 'c320', 'c250', 'c0']) && !got.includes('c339') && new Set(got).size === 200, J([plan.total, plan.sent, head, got.length])];
});
run('C3: a Card over 2,000 characters is read up to there and counted as cut short', () => {
  const long = 'Long\n' + 'word '.repeat(600);
  const boards = [board('a', card('l', long), card('s', 'Short\nA line.'))];
  const plan = m.planRead(boards, page('Nothing named.'));
  const l = plan.items.find((i) => i.card === 'l'), s = plan.items.find((i) => i.card === 's');
  return [!!l && !!s && l.text.length === 2000 && l.cut === true && s.cut === false && plan.cutShort === 1, J([l && l.text.length, l && l.cut, s && s.cut, plan.cutShort])];
});
run('C4: no Cards: it says so, and nothing would go', () => {
  const plan = m.planRead([board('a')], page('A page.'));
  const none = m.planRead([], page('A page.'));
  return [plan.total === 0 && plan.sent === 0 && plan.none === true && none.none === true && plan.items.length === 0, J([plan, none.none])];
});
run('C5: the count shown is exactly what goes', () => {
  const cards = Array.from({ length: 230 }, (_, i) => card(`c${i}`, `Name${i}\nAbout ${i}.`));
  const plan = m.planRead([board('a', ...cards)], page('Name7.'));
  const sent = m.sentOf ? m.sentOf(plan) : plan.items.map((i) => i.text);
  return [plan.sent === plan.items.length && plan.sent === sent.length && plan.sent === 200 && J(sent) === J(plan.items.map((i) => i.text)), J([plan.sent, plan.items.length, sent.length])];
});
// SUCCESSORS of C6, C7, C7b and C8 (the shape of a pair changed). The former lines, verbatim:
//> const guardBoards = [board('a', P('m', 'Maren Oake', { age: '34' }), card('h', 'Harbour\nThe harbour is shut in winter.'))];
//> const guardPage = page('Maren Oake is thirty-four. Later she says she is fifty.');
//> run('C6: the guard keeps a pair whose lines are both found letter for letter, with places and a kind', () => {
//>   const plan = m.planRead(guardBoards, guardPage);
//>   const got = m.guardAnswer({ pairs: [{ kind: KIND, a: 'Maren Oake is thirty-four.', b: 'Age: 34', why: 'She cannot be both.' }] }, plan, guardPage);
//>   const a = got[0] && got[0].a, b = got[0] && got[0].b;
//>   return [got.length === 1 && got[0].kind === KIND && !!a && a.in === 'page' && a.section === 's1' && a.at === 0 && a.end === 'Maren Oake is thirty-four.'.length && !!b && b.in === 'card' && b.card === 'm', J(got)];
//> });
//> run('C7: the guard drops what it cannot place', () => {
//>   const plan = m.planRead(guardBoards, guardPage);
//>   const g = (pairs) => m.guardAnswer({ pairs }, plan, guardPage).length;
//>   const good = { kind: KIND, a: 'Maren Oake is thirty-four.', b: 'she says she is fifty.' };
//>   const counts = [
//>     g([good]),
//>     g([{ ...good, kind: 'mood' }]),
//>     g([{ ...good, a: 'Maren Oake is thirty-five.' }]),
//>     g([{ ...good, a: 'maren oake is thirty-four.' }]),
//>     g([{ ...good, a: 'Maren Oake is thirty-four.', b: 'Maren Oake is thirty-four.' }]),
//>     g([{ ...good, b: 'A line from nowhere at all.' }]),
//>   ];
//>   return [J(counts) === J([1, 0, 0, 0, 0, 0]), J(counts)];
//> });
//> run('C7b: a line found only in a Card that was not sent, or beyond the 2,000, is dropped', () => {
//>   const cards = Array.from({ length: 205 }, (_, i) => card(`c${i}`, `Name${i}\nA fact about number ${i} of them all.`));
//>   const tail = 'x '.repeat(1100) + 'The hidden sentence lives out here.';
//>   const boards = [board('a', card('z', 'Zed\n' + tail), ...cards)];
//>   const pg = page('Name3 is here.');
//>   const plan = m.planRead(boards, pg);
//>   const unsent = m.guardAnswer({ pairs: [{ kind: KIND, a: 'A fact about number 3 of them all.', b: 'A fact about number 204 of them all.' }] }, plan, pg).length;
//>   const sentOne = m.guardAnswer({ pairs: [{ kind: KIND, a: 'A fact about number 3 of them all.', b: 'A fact about number 4 of them all.' }] }, plan, pg).length;
//>   const beyond = m.guardAnswer({ pairs: [{ kind: KIND, a: 'A fact about number 3 of them all.', b: 'The hidden sentence lives out here.' }] }, plan, pg).length;
//>   return [unsent === 0 && sentOne === 1 && beyond === 0 && ids(plan).length === 200, J([unsent, sentOne, beyond, ids(plan).length])];
//> });
//> run('C8: nothing that is not hers comes back; an answer of the wrong shape drops whole', () => {
//>   const plan = m.planRead(guardBoards, guardPage);
//>   const got = m.guardAnswer({ pairs: [{ kind: KIND, a: 'Maren Oake is thirty-four.', b: 'she says she is fifty.', why: 'SECRET EXPLANATION', note: 'also this' }], summary: 'MORE' }, plan, guardPage);
//>   const shapes = [null, undefined, 'text', 7, [], {}, { pairs: 'x' }, { pairs: [null, 3, 'x', { kind: KIND }] }].map((a) => m.guardAnswer(a, plan, guardPage).length);
//>   const leaked = J(got).includes('SECRET') || J(got).includes('also this') || J(got).includes('MORE');
//>   return [got.length === 1 && !leaked && J(Object.keys(got[0]).sort()) === J(['a', 'b', 'kind']) && J(shapes) === J([0, 0, 0, 0, 0, 0, 0, 0]), J([Object.keys(got[0] || {}), shapes, leaked])];
//> });
const guardBoards = [board('a', P('m', 'Maren Oake', { age: '34' }), card('h', 'Harbour\nThe harbour is shut in winter.'))];
const guardPage = page('Maren Oake is thirty-four. Later she says she is fifty.');
const where = (pair) => pair.places.map((p) => (p.in === 'page' ? `page ${p.section} ${p.at}` : `card ${p.card}`));
const g = (lines, plan, pg, kind = 'age') => m.guardAnswer({ pairs: [{ kind, lines }] }, plan, pg);
run('C6: the guard keeps a pair of one line on the Page and one in a Card, both letter for letter, with places and a kind', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const got = g(['Maren Oake is thirty-four.', 'Age: 34'], plan, guardPage);
  const a = got[0] && got[0].places[0], b = got[0] && got[0].places[1];
  return [got.length === 1 && got[0].kind === 'age' && !!a && a.in === 'page' && a.section === 's1' && a.at === 0 && a.end === 26 && a.line === 'Maren Oake is thirty-four.' && !!b && b.in === 'card' && b.card === 'm' && b.line === 'Age: 34', J(got)];
});
run('C7: the guard drops what it cannot place, and a pair without a line on the Page or without one in a Card', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const good = ['Maren Oake is thirty-four.', 'Age: 34'];
  const counts = [
    g(good, plan, guardPage).length,
    g(good, plan, guardPage, 'mood').length,
    g(['Maren Oake is thirty-five.', 'Age: 34'], plan, guardPage).length,
    g(['maren oake is thirty-four.', 'Age: 34'], plan, guardPage).length,
    g(['Age: 34', 'Age: 34'], plan, guardPage).length,
    g(['Maren Oake is thirty-four.', 'A line from nowhere at all.'], plan, guardPage).length,
    g(['Maren Oake is thirty-four.', 'she says she is fifty.'], plan, guardPage).length,   // two lines of the Page and none of a Card
    g(['Age: 34', 'The harbour is shut in winter.'], plan, guardPage).length,             // two lines of Cards and none of the Page
    g(['Maren Oake is thirty-four.'], plan, guardPage).length,
    g(['Maren Oake is thirty-four.', 'she says she is fifty.', 'Age: 34', 'The harbour is shut in winter.'], plan, guardPage).length,
  ];
  const three = g(['Maren Oake is thirty-four.', 'she says she is fifty.', 'Age: 34'], plan, guardPage);
  return [J(counts) === J([1, 0, 0, 0, 0, 0, 0, 0, 0, 0]) && three.length === 1 && three[0].places.length === 3, J([counts, three.map(where)])];
});
run('C7b: a line found only in a Card that was not sent, or beyond the 2,000, is dropped', () => {
  const cards = Array.from({ length: 205 }, (_, i) => card(`c${i}`, `Name${i}\nA fact about number ${i} of them all.`));
  const tail = 'x '.repeat(1100) + 'The hidden sentence lives out here.';
  const boards = [board('a', card('z', 'Zed\n' + tail), ...cards)];
  const pg = page('Name3 is here, and a fact of the Page.');
  const plan = m.planRead(boards, pg);
  const unsent = g(['a fact of the Page.', 'A fact about number 204 of them all.'], plan, pg).length;
  const sentOne = g(['a fact of the Page.', 'A fact about number 4 of them all.'], plan, pg).length;
  const beyond = g(['a fact of the Page.', 'The hidden sentence lives out here.'], plan, pg).length;
  return [unsent === 0 && sentOne === 1 && beyond === 0 && ids(plan).length === 200, J([unsent, sentOne, beyond, ids(plan).length])];
});
run('C8: nothing that is not hers comes back; an answer of the wrong shape drops whole', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const got = m.guardAnswer({ pairs: [{ kind: 'age', lines: ['Maren Oake is thirty-four.', 'Age: 34'], why: 'SECRET EXPLANATION', note: 'also this' }], summary: 'MORE' }, plan, guardPage);
  const shapes = [null, undefined, 'text', 7, [], {}, { pairs: 'x' }, { pairs: [null, 3, 'x', { kind: 'age' }, { kind: 'age', lines: 'x' }] }].map((a) => m.guardAnswer(a, plan, guardPage).length);
  const leaked = J(got).includes('SECRET') || J(got).includes('also this') || J(got).includes('MORE');
  return [got.length === 1 && !leaked && J(Object.keys(got[0]).sort()) === J(['kind', 'places']) && J(shapes) === J([0, 0, 0, 0, 0, 0, 0, 0]), J([Object.keys(got[0] || {}), shapes, leaked])];
});
run('C9: reading writes nothing', () => {
  const boards = [board('a', P('m', 'Maren Oake', { age: '34' }), card('h', 'Harbour'))];
  const pg = page('Maren Oake is thirty-four.');
  const before = J([boards, pg]);
  const plan = m.planRead(boards, pg);
  g(['Maren Oake is thirty-four.', 'Age: 34'], plan, pg);
  return [J([boards, pg]) === before, ''];
});
run('C10: 200 Cards of 2,000 characters and a 50,000-word Page are planned and guarded quickly', () => {
  const cards = Array.from({ length: 200 }, (_, i) => card(`c${i}`, `Person${i}\n` + `Fact${i} is true and the harbour waits. `.repeat(50)));
  const boards = [board('a', ...cards)];
  const words = Array.from({ length: 50000 }, (_, i) => (i % 400 === 0 ? `Person${(i / 400) % 200}` : 'quiet')).join(' ');
  const pg = page(words.slice(0, words.length / 2), words.slice(words.length / 2));
  const times = [];
  for (let i = 0; i < 5; i += 1) {
    const from = performance.now();
    const plan = m.planRead(boards, pg);
    g(['quiet quiet quiet', 'Fact77 is true and the harbour waits.'], plan, pg);
    times.push(performance.now() - from);
  }
  const mid = times.sort((a, b) => a - b)[2];
  return [mid < 250, `${Math.round(mid)} ms`];
});

run('C11: the kinds are STUDIO\'s six, however the answer writes their capitals, and no other', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const lines = ['Maren Oake is thirty-four.', 'Age: 34'];
  const got = ['Kin', 'AGE', 'date', 'Place', 'name', 'Rule', 'appearance', 'event', 'relationship', ''].map((k) => g(lines, plan, guardPage, k)[0]?.kind ?? null);
  return [J(m.KINDS) === J(['kin', 'age', 'date', 'place', 'name', 'rule']) && J(got) === J(['kin', 'age', 'date', 'place', 'name', 'rule', null, null, null, null]), J([m.KINDS, got])];
});
run('C12: a link field goes as the name of what it points to; one gone to the Trash stays out', () => {
  const links = { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'home', name: 'Home', type: 'link' }, { id: 'boat', name: 'Boat', type: 'link' }, { id: 'born', name: 'Born In', type: 'link' }] } };
  const boards = [
    { id: 'a', name: 'People', boxes: [card('m', 'Maren', { cardKind: 'person', fields: { home: { e: 'b', b: 'q' }, boat: { e: 'b', b: 'gone' }, born: { e: 'page-1' } } }), links] },
    { id: 'b', name: 'Places', boxes: [card('q', 'The Quay\nStone.'), { ...card('gone', 'Curlew'), deletedAt: T }] },
  ];
  const plain = m.planRead(boards, page('x')).items.find((i) => i.card === 'm');
  const told = m.planRead(boards, page('x'), (v) => (v.e === 'page-1' ? 'Chapter One' : null)).items.find((i) => i.card === 'm');
  return [!!plain && plain.text === 'Maren\nHome: The Quay' && !!told && told.text === 'Maren\nHome: The Quay\nBorn In: Chapter One', J([plain && plain.text, told && told.text])];
});
const NOW = '2026-12-23T12:00:00.000Z', LATER = '2026-12-23T13:00:00.000Z', LAST = '2026-12-23T14:00:00.000Z';
run('C13: Both Right is remembered until a line changes, each has its own way back, and only places, letters and the time are kept', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const [pair] = g(['Maren Oake is thirty-four.', 'Age: 34'], plan, guardPage);
  const [other] = g(['she says she is fifty.', 'Age: 34'], plan, guardPage);
  const kept = m.bothRight([], pair, NOW);
  const shown = m.notCleared([pair, other], kept);
  // the same two lines, found again after she has written above them: still cleared; a letter changed: back
  const moved = page('New first words. Maren Oake is thirty-four. Later she says she is fifty.');
  const again = g(['Maren Oake is thirty-four.', 'Age: 34'], m.planRead(guardBoards, moved), moved);
  const changed = page('Maren Oake is thirty-three. Later she says she is fifty.');
  const anew = g(['Maren Oake is thirty-three.', 'Age: 34'], m.planRead(guardBoards, changed), changed);
  const back = m.bringBack(kept, kept[0].key, LATER);
  const keys = Object.keys(kept[0]).sort(), line = kept[0].lines[0];
  return [shown.length === 1 && m.notCleared(again, kept).length === 0 && m.notCleared(anew, kept).length === 1 && m.notCleared([pair], back).length === 1 && kept.length === 1 && back.length === 1
    && J(keys) === J(['at', 'cleared', 'key', 'kind', 'lines']) && kept[0].at === NOW && kept[0].cleared === true && back[0].cleared === false && line.line === 'Maren Oake is thirty-four.' && !('at' in line) && !('end' in line), J([shown.length, keys, kept[0]])];
});
run('C14: two devices: joined pair by pair, the newer press wins, whichever way round', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const [p1] = g(['Maren Oake is thirty-four.', 'Age: 34'], plan, guardPage), [p2] = g(['she says she is fifty.', 'Age: 34'], plan, guardPage);
  const one = m.bothRight([], p1, NOW);
  const here = m.bringBack(one, one[0].key, LAST), there = m.bothRight(m.bothRight(one, p1, LATER), p2, LATER);
  const ab = m.joinKept(here, there), ba = m.joinKept(there, here);
  const tie = m.joinKept(m.bothRight([], p1, NOW), m.bringBack(one, one[0].key, NOW));
  return [J(ab) === J(ba) && ab.length === 2 && m.notCleared([p1], ab).length === 1 && m.notCleared([p2], ab).length === 0 && tie.length === 1 && tie[0].cleared === false && J(m.joinKept(ab, ab)) === J(ab), J([ab.map((k) => [k.cleared, k.at]), tie.map((k) => k.cleared)])];
});
run('C15: a pair whose line she has changed is shown no longer; one only moved in its Section still is, at its new place', () => {
  const plan = m.planRead(guardBoards, guardPage);
  const pairs = [...g(['Maren Oake is thirty-four.', 'Age: 34'], plan, guardPage), ...g(['she says she is fifty.', 'Age: 34'], plan, guardPage)];
  const now = page('Then: Maren Oake is thirty-four. Later she says she is forty.');
  const left = m.stillFound(pairs, m.planRead(guardBoards, now), now);
  return [left.length === 1 && left[0].places[0].at === 6 && left[0].places[0].line === 'Maren Oake is thirty-four.', J(left.map(where))];
});

run('C17: her Page goes through the one door (Fable, Dec 24): a table as its label with no row raw, a picture with no file name, a cite as it prints and never as its code', () => {
  m.setCitePrinter((id, p) => `(${id === 'src1' ? 'Oake' : id}${p ? `, ${p}` : ''})`);
  const [a] = m.pageSent(page('They reached Varn at dusk [@src1].\n```figure:table Cargo\n| Port | Tonnes |\n| --- | --- |\n| Orrin | 12 |\n```\n![Dawn](file:ab12cd34){w=10 h=10}\nThe end.'));
  return [a.id === 's1' && a.text.includes('dusk (Oake).') && a.text.includes('[Table 1]') && !/Orrin|file:|\[@/.test(a.text) && a.text.includes('The end.'), J(a.text)];
});

run('C18: a line that went out with its cite printed is found, and stands in the answer as she wrote it; her other lines are found as before', () => {
  m.setCitePrinter(() => '(Oake)');
  const boards = [board('a', P('v', 'Varn\nIt was noon when they came to Varn.'))], pg = page('First words here.\nThey reached Varn at dusk [@src1].\nLast words here.');
  const plan = m.planRead(boards, pg);
  const got = m.guardAnswer({ pairs: [{ kind: KIND, lines: ['They reached Varn at dusk (Oake).', 'It was noon when they came to Varn.'] }] }, plan, pg);
  const at = got[0]?.places.find((x) => x.in === 'page');
  return [got.length === 1 && !!at && at.line === 'They reached Varn at dusk [@src1].' && pg[0].text.slice(at.at, at.end) === at.line && m.stillFound(got, plan, pg).length === 1 && m.guardAnswer({ pairs: [{ kind: KIND, lines: ['They reached Varn at dawn (Oake).', 'It was noon when they came to Varn.'] }] }, plan, pg).length === 0, J(got)];
});

const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
console.log(`\nCONTINUITY-READ-UNIT VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
process.exit(failed ? 1 : 0);
