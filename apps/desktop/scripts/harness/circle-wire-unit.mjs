// WEAVE: THE WIRING OF WORKSHOP'S RIGHT SIDE, BROWSERLESS (Fable, Dec 30, 10:56 pm and Jan 1, 2:19 am). circle/source.ts, circle/readExport.ts and the builders' stand-in, bundled with esbuild.
//   E1  what is sent holds only what the export contract names (read from docs/contracts/export-v1-draft0.md itself)
//   E2  her settings, her Tutor talk and her sessions never travel, whatever the Page carries
//   E3  one `work.id` for every Section, each in its place; the same words give the same revision, other words another
//   E4  a Board and a script go as what they are
//   S1  the side opens from the stand-in: her pen, her circle, its table, in Read's order
//   S2  a writer who has not come in sees no circle
//   S3  a Page she sent says where and since when, and its comments come with their answers
//   S4  Read out of reach refuses; a circle that has closed to her is dropped; Read's 409 reads as not come in
//   S5  a blind circle's pages carry no handle and no name
//   S6  one import for each Section; when one fails, what went is said and nothing after it is sent
//   S7  an invitation is taken as a link or as its key, and nothing else
//   P1  a page's words are read as Read's desk reads them, each line with its place, so that an anchor holds (Fable, Jan 1: slice C)
//   P2  what she is half way through is kept under its own key, and sign-out forgets it
//   A1  the anchors answer a few cases exactly as Read's own anchors.ts answered them (Read's commit c7d54d0), so the two cannot drift apart unseen
//   F1  the two files shared with Read are Read's, byte for byte
//   F2  the anchor functions and the reading of a page's words are Read's lines, by the fingerprints they state
// Run: node apps/desktop/scripts/harness/circle-wire-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const J = (s) => JSON.stringify(s);
const checks = [], WANT = 18;
const ok = (name, pass, detail) => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || detail === undefined ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const done = () => { const n = checks.filter(Boolean).length, clean = n === WANT && checks.length === WANT; console.log(`\nCIRCLE-WIRE-UNIT VERIFY: ${clean ? 'PASS' : 'FAIL'} - ${n} of ${checks.length}, ${WANT} expected`); process.exit(clean ? 0 : 1); };

const store = {};
globalThis.localStorage = new Proxy({ getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } }, { ownKeys: () => Reflect.ownKeys(store), getOwnPropertyDescriptor: (_, k) => (k in store ? { value: store[k], enumerable: true, configurable: true } : undefined) });
let M;
try {
  const res = await build({ stdin: { contents: "export * from './circle/source'; export * from './circle/readExport'; export { standIn } from './circle/standin'; export * from './circle/memory'; export * from './circle/anchors';", resolveDir: SRC, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], define: { 'process.env.NODE_ENV': '"production"' } });
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) { ok('E1 there is a module to ask', false, String(e?.message || e).split('\n')[0]); done(); }

const doc = fs.readFileSync(path.join(DESKTOP, '..', '..', 'docs', 'contracts', 'export-v1-draft0.md'), 'utf8');
const part = (from, to) => doc.slice(doc.indexOf(from), doc.indexOf(to));
const envelope = [...part('## 1. The envelope', '## 2. `piece`').matchAll(/^\s+"(\w+)":/gm)].map((m) => m[1]);
const fields = [...part('## 2. `piece`', '### The text dialect').matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]);
const dirty = { id: 's1', text: 'A line.\n\nAnother.', pageSettings: { name: 'secret' }, tutor: { turns: ['x'] }, sessionId: 'z', strokes: [], importedAt: undefined };
const one = await M.readExport({ section: dirty, title: 'One', words: 3, work: { id: 'w', title: 'The Page', position: 0 }, at: '2027-01-01T00:00:00.000Z' });
ok('E1 only the contract\'s fields are sent', envelope.length === 6 && fields.length >= 8 && J(Object.keys(one).sort()) === J([...envelope].sort()) && Object.keys(one.piece).every((k) => fields.includes(k)) && one.piece.body.dialect === 'wrizo-page/1' && one.piece.body.text === dirty.text, [envelope, Object.keys(one), Object.keys(one.piece)]);
ok('E2 no settings, Tutor talk or sessions', !/secret|"tutor"|"sessions"|"settings"|pageSettings|sessionId|turns/.test(J(one)), one);
const two = await M.readExport({ section: { ...dirty, id: 's2' }, title: 'Two', words: 3, work: { id: 'w', title: 'The Page', position: 1 }, at: one.exportedAt });
const other = await M.readExport({ section: { ...dirty, text: 'Other.' }, title: 'One', words: 1, at: one.exportedAt });
ok('E3 one work, each in its place; the revision follows the words', two.work.id === one.work.id && two.work.position === 1 && two.piece.revision === one.piece.revision && other.piece.revision !== one.piece.revision && /^sha256:[0-9a-f]{64}$/.test(one.piece.revision) && !('work' in other), [one.piece.revision, other.piece.revision]);
const board = await M.readExport({ section: { id: 'b', text: '', pageType: 'board', boxes: [{ id: 'x' }] }, title: 'B', words: 0, at: one.exportedAt });
const script = await M.readExport({ section: { id: 'c', text: '', pageType: 'script', script: { scenes: [] } }, title: 'S', words: 0, at: one.exportedAt });
ok('E4 a Board goes with its boxes, a script with its script', board.piece.kind === 'board' && board.piece.boxes.length === 1 && !board.piece.body && script.piece.kind === 'script' && !!script.piece.script && !script.piece.body, [board.piece, script.piece]);

const at = { pageId: 'p', sectionId: 'p', text: 'She wrote.' };
const open = async (key, fault) => { store['wrizo-circle'] = key; if (fault) store['wrizo-circle-fault'] = fault; else delete store['wrizo-circle-fault']; return M.loadShop(M.standIn(at), at, 0); };
const s1 = await open('1');
const c = s1.circles[0];
ok('S1 her pen, her circle, six people, the table in the order sent', s1.pen === 'Mara Quay' && c?.people.length === 6 && c.people.some((p) => p.id === 'you') && J(c.sheets.map((s) => s.title)) === J(['The Cooper’s Yard', 'Instructions for Leaving a Rented Room', 'Salt Year', 'What the Ferryman Kept']) && s1.sent === null && s1.comments.length === 0, s1);
const s2 = await open('new');
ok('S2 not come in: no pen, no circle', s2.pen === null && s2.circles.length === 0, s2);
const s3 = await open('sent');
ok('S3 where it went, since when, changed since, and an answer with its comment', s3.sent?.circle === 'night-ferry' && s3.sent.day === '2026-12-28' && s3.sent.changed === true && s3.comments.length === 4 && s3.comments.find((m) => m.id === 'c3')?.answer === 'I cut it. You were right.' && s3.comments.find((m) => m.id === 'c3')?.by === null, [s3.sent, s3.comments]);
const down = await open('1', 'down').then(() => null, (e) => e.why), gone = await open('1', 'gone'), arrive = await open('1', 'arrive');
ok('S4 out of reach refuses; a closed circle is dropped; a 409 is not come in', down === 'out' && gone.circles.length === 0 && gone.pen === 'Mara Quay' && arrive.pen === null, [down, gone, arrive]);
const blind = M.circleOf({ id: 'g', name: 'B', law: { reviewMode: 'blind' }, round: null, can: [], members: [{ name: 'Quiet Lantern', handle: 'h1', you: true }, { name: 'Pale Oar', handle: 'h2' }] }, { pieces: [{ id: 'p1', title: 'T', byline: { kind: 'scriptor' }, firstLines: 'x', unread: true }, { id: 'p2', title: 'U', byline: { kind: 'you' } }] });
ok('S5 blind: no handle, no name on a page', blind.names === 'blind' && blind.sheets[0].by === 'seat-0' && blind.sheets[1].by === 'you' && !blind.sheets[1].asks && !blind.people.some((p) => p.id === blind.sheets[0].by), blind);
const asked = [];
const failing = async (method, route, body) => { asked.push(body.export.piece.id); return asked.length === 2 ? { status: 422, body: { error: 'import_refused', message: 'Readers in that guild listen; they do not post.' } } : { status: 200, body: {} }; };
const sections = ['a', 'b', 'c'].map((id) => ({ section: { id, text: id }, title: id.toUpperCase(), words: 1, at: one.exportedAt }));
const failed = await M.sendSections(failing, sections, 'g', '').then(() => null, (e) => e);
ok('S6 one import for each Section; a refusal says what went and stops', J(asked) === J(['a', 'b']) && J(failed?.went) === J(['A']) && /listen/.test(failed?.said ?? ''), [asked, failed?.went, failed?.said]);
const key = 'an-example-invitation-key-0000';
ok('S7 a link or a key, and nothing else', M.tokenFrom(`https://wrizo.test/#invite=${key}`) === key && M.tokenFrom(`https://read.test/#/join/${key}`) === key && M.tokenFrom(` ${key} `) === key && M.tokenFrom('come and join us') === null && M.tokenFrom('https://wrizo.test/') === null);
M.rememberCircle('writer-a', true);
const hers = M.knownCircle('writer-a'), anothers = M.knownCircle('writer-b');
M.forgetCircle();
ok('S8 this browser remembers she is in a circle for her alone, and forgets', hers && !anothers && !M.knownCircle('writer-a'), [hers, anothers]);
const leafOf = { id: 'p1', title: 'T', byline: { kind: 'writer' }, handle: 'h', firstLines: '', pieceKind: 'board', readPath: '/#/piece/p1?room=g' };
const there = M.sheetOf(leafOf, 0, 'https://read.test'), nowhere = M.sheetOf(leafOf, 0, ''), page = M.sheetOf({ ...leafOf, pieceKind: 'page' }, 0, 'https://read.test');
ok('S9 a Board is opened on Read at the path Read sends; with no address for Read there is no link', there.kind === 'board' && there.url === 'https://read.test/#/piece/p1?room=g' && nowhere.kind === 'board' && !nowhere.url && !page.kind && !page.url, [there, nowhere, page]);
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(SRC, 'circle', f))).digest('hex');
ok('F1 paste.ts is Read\'s, byte for byte (docs/contracts/shared-files.md in Read)', sha('paste.ts') === 'd15d09c6698f5d8bd96410f5f3ad95f1fcc86266a7a29acc10db3f35ee834884', sha('paste.ts'));
const words = '# Salt\n\nThe **bell** came \\* first.\n\tThen a door.', read = M.parasOf?.(words, 'Salt');
const made = read && M.anchorOf(read.text, read.text.indexOf('bell'), read.text.indexOf('bell') + 4);
ok('P1 marks and the title heading off; every line where it says it is; an anchor found again', !!read && read.text === 'The bell came * first.\n\tThen a door.' && read.paras.every((p) => read.text.slice(p.at, p.at + p.text.length) === p.text && p.runs.map((r) => r.text).join('') === p.text) && read.paras[0].runs.some((r) => r.b && r.text === 'bell') && J(M.findAnchor(read.text, made.anchor)) === J({ start: 4, end: 8 }), [read, made]);
const d = { said: [{ id: 1, at: 0, to: 3, anchor: { quote: 'The', before: '', after: '' }, body: '' }], whole: '', signed: true };
M.keepDraft?.('a|c|p|r', d); const back = M.draftOf?.('a|c|p|r'), stranger = M.draftOf?.('b|c|p|r'), keys = Object.keys(store).filter((k) => k.startsWith('wrizo-circle-draft:')); M.forgetDrafts?.();
ok('P2 kept under her own key; another writer starts clean; forgotten', J(back) === J(d) && stranger?.said.length === 0 && keys.length === 1 && M.draftOf?.('a|c|p|r').said.length === 0, [back, stranger, keys]);
const T = 'The bell rang.\nThe door stayed shut, and the bell rang again.\n\tNobody came.';
const theirsOf = [[0, 8, 'The bell', '', ' rang.\nThe door stayed shut, and the bel', 0, 8], [4, 14, 'bell rang.', 'The ', '\nThe door stayed shut, and the bell rang', 4, 14], [14, 24, 'The door', 'The bell rang.\n', ' stayed shut, and the bell rang again.\n\t', 15, 23], [48, 61, 'l rang again.', ' rang.\nThe door stayed shut, and the bel', '\n\tNobody came.', 48, 61], [60, 75, '.\n\tNobody came.', 'oor stayed shut, and the bell rang again', '', 60, 75], [3, 5, 'b', 'The ', 'ell rang.\nThe door stayed shut, and the ', 4, 5]];
const found = [['bell rang', 'and the ', ' again.', 45, 54], ['bell rang', 'The ', '.\nThe door', 4, 13], ['bell rang', 'zzz', 'zzz'], ['Nobody came.', '', '', 63, 75], ['the ferry', '', '']];
const cut = theirsOf.map(([a, b]) => M.anchorOf?.(T, a, b)), places = found.map(([quote, before, after]) => M.findAnchor?.(T, { quote, before, after }));
ok('A1 cut and found as Read cuts and finds', J(cut) === J(theirsOf.map(([, , quote, before, after, start, end]) => ({ anchor: { quote, before, after }, span: { start, end } }))) && J(places) === J(found.map(([, , , start, end]) => (start === undefined ? null : { start, end }))), [cut, places]);
const body = (f) => (fs.existsSync(path.join(SRC, 'circle', f)) ? fs.readFileSync(path.join(SRC, 'circle', f), 'utf8') : ''), hash = (x) => crypto.createHash('sha256').update(x).digest('hex');
const anchors = body('anchors.ts'), reader = body('readText.ts');
const lines = anchors.slice(anchors.indexOf('after: string }\n\n') + 'after: string }\n\n'.length, -1);
const theirs = reader.split('\n').slice(2).join('\n').replace("const ALLOWED_LINK_SCHEMES = [\"https\", \"http\", \"mailto\"] as const;   // Read's contracts/links.ts, in place of its import\n", 'import { ALLOWED_LINK_SCHEMES } from "@wrizo/contracts/links";\n');
const stated = (x) => /sha256(?: of those lines[^:]*:)? ?([0-9a-f]{64})/.exec(x)?.[1];
ok('F2 anchors.ts and readText.ts are Read\'s lines, by their stated fingerprints', !!stated(anchors) && hash(lines) === stated(anchors) && !!stated(reader) && hash(theirs) === stated(reader), [stated(anchors), hash(lines), stated(reader), hash(theirs)]);
done();
