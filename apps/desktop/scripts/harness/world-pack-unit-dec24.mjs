// THE WORLD PACK, ITS READING (EXPORT; next-wave-brief-dec24.md section 4). The real modules, no browser: the Boards that go in and their order, each Card's lines and words, what stays out (the Tutor's words,
// her #tags, the Trash, empty Cards, the preset's unanswered questions), portraits standing beside people, the family chart's drawing. Run (from apps/desktop): node scripts/harness/world-pack-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 9;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const stubs = { core: { cache: { journalEntries: [] } }, systemBoards: { getSystemKind: () => null } };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}

const WP = path.join(SRC, 'store', 'worldPack.ts');
if (!fs.existsSync(WP)) { console.log('FAIL W0: there is no store/worldPack.ts'); console.log(`VERDICT: FAIL (1 of 1 failed)`); process.exit(1); }
const lib = load(WP);
const { readLead } = load(path.join(SRC, 'store', 'markRuns.ts'));
const words = { event: 'Event', when: 'When', timeline: 'Timeline', field: 'Field', connected: 'Connected To', chart: 'Family Tree' };
const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const f = (id, name, type = 'text', to) => ({ id, name, type, ...(to ? { to } : {}) });
const link = (a, b) => ({ id: `c-${a}-${b}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: a, connB: b });
const person = def('person', 'Person', [f('alsocalled', 'Also Called'), f('parent', 'Parent', 'link', 'person'), f('partner', 'Partner', 'link', 'person'), f('house', 'House', 'link', 'house'), f('born', 'Born'), f('portrait', 'Portrait', 'link'), f('bio', 'Biography', 'link', 'page'), { id: 'old', name: 'Old Line', type: 'text', hidden: true }]);
const house = def('house', 'House', [f('crest', 'Crest', 'link'), f('seat', 'Seat', 'link')]);
const place = def('studio-place', 'Place', [f('size', 'Size'), f('picture', 'Picture', 'link')]);
const to = (e, b) => (b ? { e, b } : { e });
const boards = [
  { id: 'plan', name: 'The Plan', boxes: [{ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan' }, card('p1', 'Act one')] },
  { id: 'rules', name: 'Rules', boxes: [card('r1', 'The Tithe\nSalt is owed at midwinter. #law\n#secret', { textMarks: [{ start: 18, end: 22, b: true }] }), card('r2', ''), card('r3', 'Said by the Tutor', { talk: true }), card('r4', 'gone', { deletedAt: '2026-01-01' })] },
  { id: 'time', name: 'Timeline', boxes: [card('t1', 'The flood takes the mill', { fields: { when: 'Year 412' } }), card('t2', '', { deckStep: { deck: 'timeline', step: 's1' }, prompt: 'What happened first?' })] },
  { id: 'ppl', name: 'People and Houses', boxes: [person, house,
    card('maren', 'Maren Vell\nHarbourmaster of Varn.', { cardKind: 'person', fields: { born: '389', house: to('ppl', 'vell'), portrait: to('ppl', 'photo'), bio: to('pg'), old: 'not shown' } }),
    card('jory', 'Jory Vell', { cardKind: 'person', fields: { parent: to('ppl', 'maren'), born: '411' } }),
    card('oda', 'Oda Fen', { cardKind: 'person', fields: { partner: to('ppl', 'maren'), portrait: to('ppl', 'talked') } }),
    card('vell', 'House Vell', { cardKind: 'house', fields: { crest: to('ppl', 'crest') } }),
    card('photo', '', { file: 'file:pm' }), card('crest', '', { file: 'file:cr' }), card('talked', '', { file: 'file:tk', talk: true }),
    link('jory', 'vell'), link('jory', 'maren')] },
  { id: 'map', name: 'The Salt Road', boxes: [{ id: 'mm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', land: { held: '{"z":""}', at: '2026-01-01' } }, place, card('varn', 'Varn #harbour', { cardKind: 'studio-place', fields: { size: 'town' } }), card('scale', 'THE COLD SEA #scale')] },
  { id: 'spots', name: 'Places', boxes: [place, card('fen', 'The Fen', { cardKind: 'studio-place' })] },
];
const input = { boards, words, pageName: (id) => (id === 'pg' ? 'Maren, a Life' : null), links: [['ppl/oda', 'spots/fen'], ['ppl/maren', 'plan/p1']] };
const read = lib.packBoards(input);
const by = (id) => read.find((b) => b.id === id);
ok('W1: the Boards go in the file\'s order (the Map, People and Houses, Places, the Timeline, the rest); the Plan stays out', J(read.map((b) => [b.id, b.sort])) === J([['map', 'map'], ['ppl', 'people'], ['spots', 'places'], ['time', 'timeline'], ['rules', 'other']]), read.map((b) => [b.id, b.sort]));
ok('W2: each Board counts the Cards that go: none of the Tutor\'s words, no empty Card, no Card in the Trash, no preset question still waiting; a Map\'s #scale words are its picture\'s', J(read.map((b) => b.cards.map((c) => c.id))) === J([['varn'], ['maren', 'jory', 'oda', 'vell'], ['fen'], ['t1'], ['r1']]), read.map((b) => b.cards.map((c) => c.id)));
const rules = by('rules').cards[0];
const stars = lib.cardLines('- a *star* and [a] #law', undefined);
ok('W3: her words keep their marks and lose their #tags; a line that was only tags goes with them; a star or a dash she typed stays the letter she typed', rules.name === 'The Tithe' && rules.words === 'Salt is **owed** at midwinter.'
  && J(stars) === J([{ raw: '- a *star* and [a]', dialect: '\\- a \\*star\\* and \\[a\\]' }]), [rules, stars]);
const maren = by('ppl').cards[0], jory = by('ppl').cards[1], time = by('time').cards[0];
ok('W4: her lines say what a link points at (a Card by its name, a Page by its name), a removed line stays hidden; the Board\'s drawn lines are said once; an event says When first',
  J(maren.lines) === J([['House', 'House Vell', ['ppl/vell']], ['Born', '389'], ['Biography', 'Maren, a Life']]) && J(jory.lines) === J([['Parent', 'Maren Vell', ['ppl/maren']], ['Born', '411'], ['Connected To', 'House Vell', ['ppl/vell']]]) && J(time.lines) === J([['When', 'Year 412']]), [maren.lines, jory.lines, time.lines]);
ok('W4b: a line drawn across two Boards is said on both its Cards; one to the Plan is not', J(by('ppl').cards[2].lines.at(-1)) === J(['Connected To', 'The Fen', ['spots/fen']]) && J(by('spots').cards[0].lines) === J([['Connected To', 'Oda Fen', ['ppl/oda']]]) && !J(maren.lines).includes('Act one'), [by('ppl').cards[2].lines, by('spots').cards[0].lines]);
ok('W5: a portrait is the person\'s, a crest the House\'s picture, and a picture of the Tutor\'s is never taken', maren.portrait === 'file:pm' && !by('ppl').cards[2].portrait && J(by('ppl').cards[3].pictures) === J(['file:cr']), [maren.portrait, by('ppl').cards[2], by('ppl').cards[3]]);
const strip = (l) => l.slice(readLead(l, { lists: true }).length).replace(/[*_~]/g, '');
const fw = { picture: 'Picture', missing: 'Missing' };
const src = lib.packSource(by('ppl'), null, fw, strip);
ok('W6: with a portrait among them every person stands beside a place (empty for one without), the House as her words and its crest',
  J(src.figures.map((x) => [x.kind, x.id ?? '', x.alt])) === J([['portrait', 'pm', 'Maren Vell'], ['portrait', '', 'Jory Vell'], ['portrait', '', 'Oda Fen'], ['picture', 'cr', 'House Vell']]) && src.figures[0].said === '**Maren Vell**\nHouse: House Vell\nBorn: 389\nBiography: Maren, a Life'
  && src.src.includes('**House Vell**\n') && src.src.includes('Harbourmaster of Varn.'), [src.figures.map((x) => [x.kind, x.id, x.alt, x.said]), src.src]);
const svg = lib.familySvg(boards[3]);
ok('W7: the family chart is drawn with the names, the House and Born under them, and the lines', !!svg && ['>Maren Vell<', '>Jory Vell<', '>Oda Fen<', '>House Vell · 389<', '<path d="M '].every((s) => svg.includes(s)) && !svg.includes('Tutor'), svg?.slice(0, 900));
ok('W8: with nobody joined to anybody there is no chart', lib.familySvg(boards[5]) === null && lib.familySvg({ id: 'x', name: 'x', boxes: [person, card('a', 'A', { cardKind: 'person' })] }) === null);

const failed = checks.filter((c) => !c).length;
console.log(`VERDICT: ${failed || checks.length !== EXPECTED ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length}, expected ${EXPECTED})`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
