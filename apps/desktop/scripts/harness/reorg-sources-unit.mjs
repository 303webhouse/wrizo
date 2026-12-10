// THE PLAN TAB AND SOURCES (Nick's Nov 30 review, nov30-review-plan.md section 10; the Wrizors' frames menus-cleanup-*-v1.png and sources-icons-v1.png; Fable, Nov 30, 3:00 pm). BROWSERLESS: no browser, no box turn.
// The real sourceKinds.ts is transpiled and run; the Plan tab, the list, the icons and the words are read as text. Each law is given a mutant that must LAND and turn its own check red.
//   KINDS    five kinds in Nick's order: Boards, Cards, Documents, Images, Linked Pages
//   GROUPS   every row of every owner (a Section, or the Doc itself) is filed under its kind; the Plan Board is not listed under Boards, its cards stay under Cards; every other connected board is listed; an empty kind is not drawn
//   COUNT    "Sources (n)" counts what is listed
//   MEMORY   each group starts closed; what she opened is remembered on this device; junk in the store reads as nothing open
//   ICONS    the five drawings are the Wrizors' paths, byte for byte (menus-build.py P['src-board'] to P['src-linked'])
//   TOP      the Plan tab's top row holds two icons only, full screen and split screen
//   MARK     the Plan Board is named at the head of the Plan with the Plan flag, the Walk beside it (with ?plans=1 beside Presets: Fable, Dec 9); no other board's cards are listed in the Plan
//   WORDS    the new words are lexicon keys
// Run: node scripts/harness/reorg-sources-unit.mjs   (from apps/desktop)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => { try { return lf(fs.readFileSync(new URL('../../src/' + p, import.meta.url), 'utf8')); } catch { return ''; } };
const J = (v) => JSON.stringify(v);
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
function load(src) {
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const SRC = {
  kinds: rd('reorg/backMenu/sourceKinds.ts'), list: rd('reorg/backMenu/SourceList.tsx'), icons: rd('reorg/backMenu/sourceIcons.tsx'),
  plan: rd('reorg/backMenu/BackPlan.tsx'), panel: rd('components/ConnectionsDrawerPanel.tsx'), chrome: rd('store/lexicon/canonical/chrome.ts'),
};
const PATHS = {
  boards: '<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6" y="7" width="5" height="4"/><rect x="13" y="7" width="5" height="3"/><rect x="13" y="12" width="5" height="5"/><rect x="6" y="13" width="5" height="4"/>',
  cards: '<rect x="5" y="6" width="14" height="13" rx="1.2"/><path d="M8 10h8M8 13h6"/><path d="M8 3.5h10.5a1.5 1.5 0 0 1 1.5 1.5v10"/>',
  documents: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15h6M9 18h4"/>',
  images: '<rect x="3.5" y="5" width="17" height="14" rx="1"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/>',
  linked: '<path d="M7 3h7l4 4v8"/><path d="M14 3v4h4"/><path d="M7 3v8"/><path d="M11 20a3 3 0 0 1-4.2-4.2l1.6-1.6M13 14a3 3 0 0 1 4.2 4.2l-1.6 1.6M10 17l4-1"/>',
};

// ---- the fixture: two owners and the Doc itself ----
const row = (key, group, entryId, extra = {}) => ({ key, group, entryId, title: key, place: '', placeDiffers: false, ...extra });
const card = (key, entryId, boxId, hide) => ({ key, kind: 'card', row: row(key, 'Cards', entryId, { boxId }), ...(hide ? { hideId: boxId } : {}) });
const board = (boardId, own, items = [], head) => ({ key: 'board:' + boardId, kind: 'board', boardId, own, title: boardId, items, ...(head ? { head: row('h:' + boardId, 'Boards', boardId, { linkId: 'L' + boardId }) } : {}) });
const pages = (...items) => ({ key: 'pages', kind: 'pages', own: false, title: '', items });
const source = (key, id) => ({ key, kind: 'source', row: row(key, 'Sources', id) });
const linked = (key, id) => ({ key, kind: 'page', row: row(key, 'Pages', id) });
const OWNED = [
  { owner: 'p1', groups: [board('plan', true, [card('c-plan', 'plan', 'a', true)]), board('x', false, [], true), board('y', false, [card('c-y', 'y', 'y1')]), pages(source('doc1', 'd1'), linked('ln1', 'p9')), { key: 'tags', kind: 'tags', own: false, title: '', items: [], tags: [{ key: 't1', entryId: 'e', title: 'T', tag: 'a', place: '', placeDiffers: false }] }] },
  { owner: 'p2', groups: [board('plan2', true, [card('c-plan2', 'plan2', 'b', true)]), pages(linked('ln2', 'p8'))] },
  { owner: 'doc', groups: [board('z', false, [], true), pages(source('doc2', 'd2'))] },
];
const shape = (secs) => secs.map((s) => [s.kind, s.entries.map((e) => e.owner + ':' + (e.item ? e.item.key : e.board.boardId))]);
const WANT = [
  ['boards', ['p1:x', 'p1:y', 'p2:plan2', 'doc:z']],
  ['cards', ['p1:c-plan', 'p1:c-y', 'p2:c-plan2']],
  ['documents', ['p1:doc1', 'doc:doc2']],
  ['linked', ['p1:ln1', 'p2:ln2']],
];
const fakeStore = (seed = {}) => { const m = new Map(Object.entries(seed)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };

const LAWS = {
  KINDS: (src) => { const K = load(src.kinds); return [J(K.SOURCE_KINDS) === J(['boards', 'cards', 'documents', 'images', 'linked']), J(K.SOURCE_KINDS)]; },
  GROUPS: (src) => { const K = load(src.kinds); const got = shape(K.sourceSectionsOf(OWNED, 'plan')); return [J(got) === J(WANT), J(got)]; },
  COUNT: (src) => { const K = load(src.kinds); const n = K.sourceCount(K.sourceSectionsOf(OWNED, 'plan')); return [n === 11, String(n)]; },
  MEMORY: (src) => {
    const K = load(src.kinds); const s = fakeStore();
    const fresh = [...K.readOpenKinds(s)];
    K.writeOpenKinds(s, new Set(['cards', 'linked']));
    const back = [...K.readOpenKinds(s)];
    const junk = [...K.readOpenKinds(fakeStore({ [K.OPEN_KEY]: '{oops' }))].length + [...K.readOpenKinds(fakeStore({ [K.OPEN_KEY]: '["nope",3]' }))].length;
    const none = [...K.readOpenKinds(null)].length;
    return [fresh.length === 0 && J(back) === J(['cards', 'linked']) && junk === 0 && none === 0, J({ fresh, back, junk, none })];
  },
  ICONS: (src) => { const miss = Object.entries(PATHS).filter(([, p]) => !src.icons.includes(p)).map(([k]) => k); return [miss.length === 0, 'missing: ' + J(miss)]; },
  TOP: (src) => {
    const body = noComments(src.plan);
    const head = /<div className="wz-plan-top" data-plan-top="">([\s\S]*?)<\/div>/.exec(body);
    const buttons = head ? (head[1].match(/<button\b/g) || []).length : 0;
    const first = body.indexOf('data-plan-top') > 0 && body.indexOf('data-plan-top') < body.indexOf('data-plan-include');
    return [!!head && buttons === 2 && /data-plan-full=""/.test(head[1]) && /data-plan-split=""/.test(head[1]) && first, J({ buttons, first })];
  },
  MARK: (src) => {
    const body = noComments(src.plan);
    const hero = body.indexOf('data-plan-board='), walk = body.indexOf('{!plans && walk}'), include = body.indexOf('data-plan-include');
    const ok = hero > 0 && /data-plan-flag/.test(body) && walk > hero && walk < include && /data-plan-walk/.test(body) && /beside: walk/.test(body) && !/data-plan-group|connectedBoardIds/.test(body);
    return [ok, J({ hero, walk, include })];
  },
  WORDS: (src) => {
    const want = ["reorgSourcesDocuments: 'Documents',", "reorgSourcesImages: 'Images',", "reorgSourcesLinked: 'Linked Pages',", "reorgPlanSplit: 'Split screen',"];
    const miss = want.filter((w) => !src.chrome.includes(w));
    const used = ['reorgSourcesDocuments', 'reorgSourcesImages', 'reorgSourcesLinked', 'reorgPlanSplit'].filter((k) => !(src.list + src.plan).includes(k));
    return [miss.length === 0 && used.length === 0 && /<SourceList\b/.test(noComments(src.panel)), J({ miss, used })];
  },
};
const NAMES = {
  KINDS: "five kinds in Nick's order: Boards, Cards, Documents, Images, Linked Pages",
  GROUPS: 'every row is filed under its kind; the Plan Board is not under Boards and its cards stay under Cards; every other connected board is listed; an empty kind is not drawn',
  COUNT: '"Sources (n)" counts what is listed (11 here)',
  MEMORY: 'each group starts closed; what she opened is remembered on this device; junk reads as nothing open',
  ICONS: "the five drawings are the Wrizors' paths, byte for byte",
  TOP: "the Plan tab's top row holds two icons only, full screen and split screen, above everything else",
  MARK: 'the Plan Board heads the Plan with the Plan flag and the Walk beside it (with ?plans=1 the Walk is beside Presets); no other board is listed in the Plan',
  WORDS: 'the new words are lexicon keys, and the Sources tab draws the grouped list',
};

let n = 0, bad = 0;
const ok = (pass, name, detail = '') => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(detail).slice(0, 700)}]`}`); };
const run = (law, src) => { try { return LAWS[law](src); } catch (e) { return [false, String(e && e.message ? e.message : e)]; } };
for (const law of Object.keys(LAWS)) { const [pass, detail] = run(law, SRC); ok(pass, `${law} ${NAMES[law]}`, detail); }

const swap = (file, a, b) => ({ ...SRC, [file]: SRC[file].split(a).join(b) });
const MUTANTS = [
  ['the Plan Board is listed under Boards again', 'GROUPS', () => swap('kinds', 'boardId !== planBoardId', 'boardId !== null')],
  ['what she opened is not remembered', 'MEMORY', () => swap('kinds', 'store.setItem(', 'void (')],
  ['a drawing is redrawn', 'ICONS', () => swap('icons', 'M8 10h8M8 13h6', 'M8 10h8M8 13h7')],
  ['a third button joins the top row', 'TOP', () => swap('plan', 'data-plan-top="">', 'data-plan-top=""><button type="button">x</button>')],
  ['the Plan flag goes', 'MARK', () => swap('plan', 'data-plan-flag', 'data-plan-x')],
];
for (const [label, law, make] of MUTANTS) {
  const m = make();
  const landed = J(m) !== J(SRC);
  const [pass] = run(law, m);
  ok(landed && !pass, `MUTANT ${label}: ${law} goes red`, landed ? '' : 'the mutant did not land');
}

console.log(bad === 0 ? `\nREORG-SOURCES-UNIT VERIFY: PASS (${n} checks)` : `\nREORG-SOURCES-UNIT VERIFY: FAIL - ${bad}/${n} failed`);
process.exit(bad === 0 ? 0 : 1);
