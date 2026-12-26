// SCENE NUMBERS IN A SCREENPLAY'S FILES (EXPORT, L124; Fable, Dec 26: "a screenplay's Export has no Scene Numbers. A row under Script: Off · Left · Both Sides. Counted as the file is made, from
// the headings that go out; nothing is stored on her script and nothing changes on her Page. In the PDF at both margins in her script's own letters, in Final Draft and Fountain as those files
// carry them. A scene she typed a number into keeps hers. It is an Export choice, so it is kept with the others."). The writers with no browser; the window: export-scene-numbers-live-dec26.mjs.
//   SN1   Off (premise): no number stands in a margin, Final Draft has no Number, and Fountain keeps a typed "#12A#" as words
//   SN2   Left: each heading numbered at the left margin on its own line, through the whole script in order; a blank heading is not yet a scene; nothing at the right
//   SN3   Both: the same number at both margins
//   SN4   a number she typed (#12A# at the end, or 7 before INT) is that scene's: in the margins, out of the heading; the others keep their places in the count
//   SN5   This Page counts its own headings from 1
//   SN6   a stage play is not numbered (it has its own "SCENE n")
//   SN7   Final Draft: Number="n" on each Scene Heading
//   SN8   Fountain: #n# at the end of each heading
//   SN9   nothing is stored on her script
//   SN10  the choice is kept with her other picks; what is not Left or Both Sides reads as not set
// Run: node scripts/harness/export-scene-numbers-unit-dec26.mjs (from apps/desktop; browserless: needs no box turn)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const SRC = path.join(DESKTOP, 'src');
const J = (v) => JSON.stringify(v);
const NAMES = ['SN1', 'SN2', 'SN3', 'SN4', 'SN5', 'SN6', 'SN7', 'SN8', 'SN9', 'SN10'];
let count = 0, fails = 0;
const ok = (name, pass, detail = '') => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };
const done = () => { const good = !fails && count === NAMES.length; console.log(good ? `\nEXPORT-SCENE-NUMBERS-UNIT-DEC26 VERIFY: PASS (${count} checks)` : `\nEXPORT-SCENE-NUMBERS-UNIT-DEC26 VERIFY: FAIL - ${fails} failed of ${count} (${NAMES.length} expected)`); process.exit(good ? 0 : 1); };

// ---- the fixture: a screenplay of two Sections with a Title Page and a prose note between, and a stage play
const el = (id, t, text) => ({ id, t, text });
const scene = (heading, ...body) => ({ id: heading.id, heading, body });
const row = (id, projectId, n, more) => ({ id, projectId, text: '', orderIndex: n, createdAt: `2026-01-0${n + 1}`, updatedAt: `2026-01-0${n + 1}`, ...more });
const section = (id, projectId, n, name, scenes, more = {}) => row(id, projectId, n, { pageType: 'script', pageSettings: { name, ...more }, script: { scenes } });
const store = {
  projects: [{ id: 'p1', title: 'Salt Road' }, { id: 'p2', title: 'The Gate' }],
  entries: [
    row('tp', 'p1', 0, { pageType: 'manuscript', text: '\n>< Salt Road\n>< by\n>< Nan Odile', pageSettings: { template: 'title' } }),
    section('s1', 'p1', 1, 'One', [
      scene(el('h1', 'scene', 'INT. HARBOR - DAY'), el('a1', 'action', 'The boat leaves.')),
      scene(el('h2', 'scene', 'EXT. QUAY - NIGHT #12A#'), el('a2', 'action', 'Nobody waits.')),
      scene(el('hb', 'scene', ''), el('a9', 'action', 'A line with no heading over it.')),
      scene(el('h3', 'scene', '7 INT. ROOM'), el('a3', 'action', 'She sleeps.'))]),
    row('notes', 'p1', 2, { pageType: 'manuscript', text: 'Notes for later.' }),
    section('s2', 'p1', 3, 'Two', [
      scene(el('h4', 'scene', 'EXT. HILL - DAWN'), el('a4', 'action', 'Light comes up.')),
      scene(el('h5', 'scene', 'INT. CAVE'), el('a5', 'action', 'It drips.'))]),
    section('g1', 'p2', 0, 'Act', [scene(el('g1h', 'scene', 'The garden.'), el('g1a', 'action', 'A bench.'))], { scriptForm: 'stage' }),
  ],
};
const asSeeded = J(store.entries);
globalThis.__numbersStore = store;
const STUB = `
const S = globalThis.__numbersStore;
const one = (id) => S.entries.find((e) => e.id === id && !e.deletedAt);
module.exports = {
  getJournalEntry: one, peekJournalEntry: one, getJournalEntries: () => S.entries, peekJournalEntries: () => S.entries, getDeletedEntries: () => [],
  getProject: (id) => S.projects.find((p) => p.id === id),
  getBinderPages: (pid) => S.entries.filter((e) => e.projectId === pid && !e.deletedAt),
  isAutoSet: () => false, getSystemKind: () => undefined, storedRowToken: () => ({ row: null, at: null }), generateId: () => 'x',
  saveJournalEntry: (e) => { S.entries = S.entries.map((r) => (r.id === e.id ? e : r)); },
};`;
globalThis.window = globalThis; globalThis.document = { documentElement: { getAttribute: () => null, setAttribute: () => {} }, addEventListener: () => {}, removeEventListener: () => {} };
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const fontFile = (spec) => path.join(DESKTOP, 'node_modules', spec.replace(/\?url$/, ''));
const bundle = async (contents) => {
  const res = await build({
    stdin: { contents, resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'silent', loader: { '.css': 'empty' },
    plugins: [{ name: 'stubs', setup(b) {
      b.onResolve({ filter: /(^|\/)persistence(\/entries)?$/ }, () => ({ path: 'store', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: STUB, loader: 'js' }));
      b.onResolve({ filter: /\?url$/ }, (a) => ({ path: a.path, namespace: 'url' })); b.onLoad({ filter: /.*/, namespace: 'url' }, (a) => ({ contents: `module.exports = ${J(fontFile(a.path))};`, loader: 'js' }));
      b.onResolve({ filter: /\?worker$/ }, (a) => ({ path: a.path, namespace: 'none' }));
      b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'module.exports = {};', loader: 'js' })); } }],
  });
  const m = { exports: {} };
  new Function('require', 'module', 'exports', res.outputFiles[0].text)(require, m, m.exports);
  return m.exports;
};
globalThis.fetch = async (file) => ({ ok: true, arrayBuffer: async () => { const b = fs.readFileSync(file); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });

let P, X, M;
try {
  P = await bundle("export { scriptPdf } from './store/scriptPdf';");
  X = await bundle("export { scriptFile } from './store/scriptExport';");
  M = await bundle("export { keptPicks } from './reorg/exportMemory';");
} catch (e) { for (const n of NAMES) ok(n, false, String(e?.message ?? e).slice(0, 300)); done(); }

// ---- reading the laid PDF: her words stand from 108 points in to 540; a number in a margin stands outside that
const flat = (r) => r.pages.flatMap((runs, p) => runs.map((x) => ({ p, x: x.x, y: x.y, text: x.text })));
const outside = (r) => flat(r).filter((x) => x.x < 107 || x.x > 541);
const headings = (r) => flat(r).filter((x) => x.x >= 107 && /^(?:\d+ )?(?:INT|EXT)\b|^THE GARDEN/.test(x.text));
const atSide = (r, side) => headings(r).map((h) => [h.text, outside(r).filter((m) => m.p === h.p && Math.abs(m.y - h.y) < 0.01 && (side === 'left' ? m.x < 107 : m.x > 541)).map((m) => m.text).join('|') || null]);
const WHOLE = [['INT. HARBOR - DAY', '1'], ['EXT. QUAY - NIGHT', '12A'], ['INT. ROOM', '7'], ['EXT. HILL - DAWN', '4'], ['INT. CAVE', '5']];
const pdf = (id, scope, sides) => P.scriptPdf(id, scope, undefined, sides);

const off = await pdf('s1', 'script', undefined), offFdx = X.scriptFile('s1', 'fdx').content, offFountain = X.scriptFile('s1', 'fountain').content;
ok('SN1 Off (premise): no number in a margin, no Number in Final Draft, and Fountain keeps a typed "#12A#" as words',
  outside(off).length === 0 && !offFdx.includes('Number=') && offFountain.includes('EXT. QUAY - NIGHT \\#12A\\#') && offFountain.includes('.7 INT. ROOM') && !/ #[0-9A-Za-z]+#$/m.test(offFountain),
  { outside: outside(off), fountain: offFountain.slice(0, 500) });

const left = await pdf('s1', 'script', 'left'), both = await pdf('s1', 'script', 'both');
const plain = (r) => headings(r).map((h) => h.text);
ok('SN2 Left: each heading numbered at the left margin on its own line, through the whole script; a blank heading is not a scene; nothing at the right',
  J(atSide(left, 'left').map((x) => x[1])) === J(WHOLE.map((x) => x[1])) && outside(left).every((m) => m.x < 107) && outside(left).length === 5, { left: atSide(left, 'left'), outside: outside(left) });
ok('SN3 Both Sides: the same number at both margins, on its heading\'s own line', J(atSide(both, 'left')) === J(atSide(both, 'right')) && J(atSide(both, 'right').map((x) => x[1])) === J(WHOLE.map((x) => x[1])) && outside(both).length === 10, { left: atSide(both, 'left'), right: atSide(both, 'right') });
ok('SN4 a typed number is that scene\'s: in the margins, out of the heading; the others keep their places', J(atSide(left, 'left')) === J(WHOLE) && J(plain(left)) === J(WHOLE.map((x) => x[0])), { left: atSide(left, 'left') });

const one = await pdf('s2', 'page', 'left');
ok('SN5 This Page counts its own headings from 1', J(atSide(one, 'left')) === J([['EXT. HILL - DAWN', '1'], ['INT. CAVE', '2']]), { one: atSide(one, 'left') });

const play = await pdf('g1', 'script', 'both'), playFdx = X.scriptFile('g1', 'fdx', 'both').content, playFountain = X.scriptFile('g1', 'fountain', 'both').content;
ok('SN6 a stage play is not numbered', outside(play).length === 0 && headings(play).length === 1 && !playFdx.includes('Number=') && !/ #[0-9A-Za-z]+#$/m.test(playFountain), { outside: outside(play), playFountain });

const fdx = X.scriptFile('s1', 'fdx', 'left').content;
const got = [...fdx.matchAll(/<Paragraph Type="Scene Heading"(?: Number="([^"]*)")?>\s*<Text>([^<]*)<\/Text>/g)].map((m) => [m[2], m[1] ?? null]);
ok('SN7 Final Draft: Number on each Scene Heading, her typed one as hers', J(got) === J(WHOLE) && X.scriptFile('s1', 'fdx', 'both').content === fdx, { got });

const fountain = X.scriptFile('s1', 'fountain', 'both').content;
const lines = fountain.split('\n').filter((l) => /^\.?(?:\d+ )?(?:INT|EXT)\b/.test(l));
ok('SN8 Fountain: #n# at the end of each heading, her typed one as hers', J(lines) === J(WHOLE.map(([h, n]) => `${h} #${n}#`)) && X.scriptFile('s1', 'fountain', 'left').content === fountain, { lines });

ok('SN9 nothing is stored on her script', J(store.entries) === asSeeded, { now: J(store.entries).slice(0, 300) });

const kept = (v) => M.keptPicks(v).sceneNumbers;
ok('SN10 the choice is kept with her other picks; what is not Left or Both Sides reads as not set', kept({ sceneNumbers: 'left' }) === 'left' && kept({ sceneNumbers: 'both' }) === 'both' && kept({ sceneNumbers: 'right' }) === undefined && kept({ sceneNumbers: true }) === undefined && J(M.keptPicks({ sceneNumbers: 'both', caps: true })) === J({ caps: true, sceneNumbers: 'both' }), { a: M.keptPicks({ sceneNumbers: 'left' }) });
done();
