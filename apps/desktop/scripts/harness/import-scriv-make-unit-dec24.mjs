// EXPORT: A SCRIVENER PROJECT, MADE (Fable's scrivener-import-brief-dec24.md). The real maker (store/importFile/scrivMake.ts) over the real store, on the sample project (helpers/scriv-sample.mjs), in Node:
// no browser, signed out (so a picture is counted and its caption kept, not stored).
//   M1  into a Project of hers: a new Page of it named for her project, its Sections in the binder's order, names and levels, words and all
//   M2  her comments are marks on their own words, with what she said
//   M3  the Plan of that Page has a row a Section, nested as they are, each tied to its Section
//   M4  her World's Boards (a Person, a Place), the Notes Board, the research document as a Page
//   M5  nothing of hers that was there is touched; no more than one empty line together
//   M6  Undo sends to the Trash all it made, and only that
//   M7  with no Project chosen it makes one, named for her project (a second time, with a number), and Undo takes the Project back too
//   M8  a comment too long for its place is kept whole in the Notes
// Run: node scripts/harness/import-scriv-make-unit-dec24.mjs   (from apps/desktop; browserless: needs no box turn). IMPORT_SRC=<a src folder> reads another tree's code (the red run).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { parseXml } from '../mini-xml.mjs';
import { NAME, NOTES, sample, SYNOPSES, WORDS } from './helpers/scriv-sample.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(HERE, '..', '..');
const SRC = process.env.IMPORT_SRC ? path.resolve(process.env.IMPORT_SRC) : path.join(DESKTOP, 'src');
const esbuild = createRequire(createRequire(path.join(DESKTOP, 'package.json')).resolve('vite'))('esbuild');
const J = JSON.stringify;
const NAMES = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'];
const checks = new Map();
const ok = (name, pass, detail) => { checks.set(name, !!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const check = async (name, run) => { try { await run(); } catch (e) { ok(name, false, String((e && e.stack) || e).slice(0, 700)); } };

// the few things of a browser the store looks for when it loads
const held = new Map();
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (k) => held.get(k) ?? null, setItem: (k, v) => held.set(k, String(v)), removeItem: (k) => held.delete(k), clear: () => held.clear(), key: (i) => [...held.keys()][i] ?? null, get length() { return held.size; } };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.document = { documentElement: { setAttribute() {}, removeAttribute() {}, getAttribute: () => null }, addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' };
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};

let M;
try {
  const res = await esbuild.build({
    stdin: { contents: "export * as S from './store/importFile/scriv'; export * as K from './store/importFile/scrivMake'; export * as P from './store/persistence'; export * as R from './store/importFile/scrivRtf';", resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent', nodePaths: [path.join(DESKTOP, 'node_modules')], loader: { '.css': 'empty' }, external: ['@fontsource/*'],
    define: { 'import.meta.env.DEV': 'false', 'import.meta.env.PROD': 'true', 'import.meta.env.MODE': '"production"' },
  });
  M = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
} catch (e) {
  for (const n of NAMES) ok(n, false, `there is no Scrivener maker in ${SRC}: ${String(e.message).slice(0, 200)}`);
  console.log(`IMPORT-SCRIV-MAKE-UNIT VERIFY: FAIL - 0 of ${NAMES.length} checks ran`);
  process.exit(1);
}
const { S, K, P, R } = M;

const files = () => [...sample(3)].map(([p, bytes]) => Object.defineProperty(new File([bytes], p.slice(p.lastIndexOf('/') + 1)), 'webkitRelativePath', { value: p }));
const read = async () => S.readProject({ kind: 'files', files: files() }, { parse: parseXml });
const planned = (project) => S.planScriv(project, new Map(project.folders.map((f) => [f.key, f.guess])), false);
const tick = async () => {};
const names = { notes: 'Notes', research: 'Research' };
const all = () => [...P.getJournalEntries(), ...P.getDeletedEntries()];
const byId = (id) => all().find((e) => e.id === id);
/** A record as it stands, to know it again untouched. */
const snap = () => new Map([...all().map((e) => [`e:${e.id}`, J(e)]), ...P.getProjects().map((p) => [`p:${p.id}`, J(p)]), ...P.getDrawers().map((d) => [`d:${d.id}`, J(d)])]);
const sectionsOf = (made) => made.entryIds.map(byId).filter((e) => e.pageType === 'manuscript').sort((a, b) => a.orderIndex - b.orderIndex);
const plain = (t) => t.replace(/\[\^[\w-]+\]/g, '').replace(/^#+ /gm, '').replace(/[*_]/g, '');

// a Project of hers with a Page in it, before anything is opened
const herDrawer = P.createDrawer('Her Project');
const herDoc = P.createProject('Her Novel', 'creative');
P.saveProject({ ...herDoc, drawerId: herDrawer.id });
P.saveJournalEntry({ id: 'hers-1', text: 'Words of her own.', projectId: herDoc.id, pageType: 'manuscript', source: 'page', origin: 'project', createdAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-01T00:00:00.000Z' });
P.flushNow();

let project, plan, made, before, secs;
await check('M1', async () => {
  project = await read();
  plan = planned(project);
  before = snap();
  made = await K.makeScriv(project, plan, herDoc.id, names, tick);
  secs = sectionsOf(made);
  const set = P.getProject(made.setIds[0]);
  const got = secs.map((e) => [e.pageSettings?.name, e.pageSettings?.level ?? 0, e.projectId === set?.id, !!e.importedAt, e.orderIndex]);
  const want = [['Chapter One', 0], ['The Letter', 1], [SYNOPSES.untitled, 1], ['Unwritten', 0], ['Typed Notes', 0]].map(([n, l], i) => [n, l, true, true, i]);
  ok('M1', made.drawerId === herDrawer.id && !made.newDrawer && set?.title === NAME && set?.drawerId === herDrawer.id && J(got) === J(want)
    && secs[0].text === WORDS.chapter && plain(secs[1].text).startsWith(WORDS.letter.join('\n\n')) && secs[3].text === '' && made.openId === secs[0].id,
  { drawer: made.drawerId === herDrawer.id, title: set?.title, got, texts: secs.map((s) => s.text) });
});
const marksOf = (e) => (e.pageSettings?.marks ?? []).map((m) => [m.q, m.note, m.c]);
await check('M2', async () => {
  ok('M2', J(marksOf(secs[1])) === J([['blue wax', NOTES.comment, 1]]) && J(marksOf(secs[4])) === J([['waited', NOTES.typedComment, 1]]), { letter: marksOf(secs[1]), typed: marksOf(secs[4]) });
});
await check('M3', async () => {
  const boardId = made.entryIds.find((id) => byId(id)?.pageType === 'board' && byId(id)?.pageLinks?.length);
  const board = byId(boardId);
  const boxes = (board?.boxes ?? []).filter((b) => b.kind === 'text').sort((a, b) => a.seq - b.seq);
  const ties = boxes.map((b) => board.pageLinks.find((l) => l.aBoxId === b.id)?.bEntryId);
  // PARKED (EXPORT, Dec 24: an untitled document's card says its synopsis once). The line as it stood, verbatim:
  //> ok('M3', J(boxes.map((b) => b.text)) === J([`Chapter One\n${SYNOPSES.chapter}`, `The Letter\n${SYNOPSES.letter}`, `${SYNOPSES.untitled}\n${SYNOPSES.untitled}`, 'Unwritten', 'Typed Notes'])
  ok('M3', J(boxes.map((b) => b.text)) === J([`Chapter One\n${SYNOPSES.chapter}`, `The Letter\n${SYNOPSES.letter}`, SYNOPSES.untitled, 'Unwritten', 'Typed Notes'])
    && J(ties) === J(secs.map((s) => s.id)) && boxes[1].parentId === boxes[0].id && boxes[2].parentId === boxes[0].id && !boxes[3].parentId,
  { rows: boxes.map((b) => [b.text, b.parentId]), ties });
});
await check('M4', async () => {
  const boards = made.entryIds.map(byId).filter((e) => e.pageType === 'board' && !e.pageLinks?.length);
  const cards = (name) => (boards.find((b) => b.text === name)?.boxes ?? []).filter((b) => b.kind === 'text').map((b) => [b.text.split('\n')[0], b.cardKind ?? '']);
  const pages = made.entryIds.map(byId).filter((e) => e.pageType === 'research' || e.pageType === 'note').map((e) => [e.pageSettings?.name, e.pageType]);
  const people = cards('Characters'), places = cards('Places'), notes = cards('Notes');
  ok('M4', J(boards.map((b) => b.text).sort()) === J(['Characters', 'Notes', 'Places']) && J(people) === J([['Ada Marsh', 'person']]) && places.length === 1 && places[0][0] === 'The Lighthouse' && /place/i.test(places[0][1])
    && J(notes.map((n) => n[0])) === J(['The Letter', 'Tide Tables']) && J(pages) === J([['Tide Tables', 'research']]) && made.lostPictures === 0 && made.refs.length === 0,
  { boards: boards.map((b) => b.text), people, places, notes, pages, lost: made.lostPictures });
});
await check('M5', async () => {
  const after = snap();
  const changed = [...before].filter(([k, v]) => after.get(k) !== v).map(([k]) => k);
  const gaps = made.entryIds.map(byId).filter((e) => e.pageType !== 'board' && /\n\n\n|^\n|\n$/.test(e.text)).map((e) => e.text);
  ok('M5', changed.length === 0 && gaps.length === 0, { changed, gaps });
});
await check('M6', async () => {
  const was = [...made.entryIds];
  await K.undoScriv(made);
  const live = P.getJournalEntries().map((e) => e.id);
  const gone = was.filter((id) => live.includes(id));
  const sets = made.setIds.filter((id) => P.getProjects().some((p) => p.id === id && !p.deletedAt));
  const hers = !!byId('hers-1') && !byId('hers-1').deletedAt && P.getProjects().some((p) => p.id === herDoc.id && !p.deletedAt) && P.getDrawers().some((d) => d.id === herDrawer.id && !d.deletedAt);
  ok('M6', gone.length === 0 && sets.length === 0 && hers, { gone, sets, hers });
});
await check('M7', async () => {
  const one = await K.makeScriv(project, plan, '', names, tick);
  const two = await K.makeScriv(project, plan, '', names, tick);
  const d1 = P.getDrawers().find((d) => d.id === one.drawerId), d2 = P.getDrawers().find((d) => d.id === two.drawerId);
  await K.undoScriv(two);
  const still = P.getDrawers().filter((d) => !d.deletedAt).map((d) => d.name);
  ok('M7', one.newDrawer && two.newDrawer && d1?.name === NAME && !!d2 && d2.name !== NAME && d2.name.startsWith(NAME) && still.includes(NAME) && !still.includes(d2.name)
    && one.entryIds.every((id) => !byId(id).deletedAt) && two.entryIds.every((id) => byId(id).deletedAt),
  { first: d1?.name, second: d2?.name, still });
});
await check('M8', async () => {
  const long = `${'Why blue? '.repeat(70).trim()}.`;
  const p = planned(project);
  p.sections[1].comments[0] = long;
  const third = await K.makeScriv(project, p, herDoc.id, names, tick);
  const s = sectionsOf(third)[1];
  const notes = third.entryIds.map(byId).find((e) => e.pageType === 'board' && e.text === 'Notes');
  const kept = (notes?.boxes ?? []).some((b) => b.text === `The Letter\n\n${long}`);
  const note = s.pageSettings?.marks?.[0]?.note ?? '';
  ok('M8', long.length > 500 && note.length === 500 && note.endsWith('…') && long.startsWith(note.slice(0, -1)) && kept, { n: note.length, kept });
});

const passed = NAMES.filter((n) => checks.get(n)).length;
console.log(passed === NAMES.length ? `IMPORT-SCRIV-MAKE-UNIT VERIFY: PASS (${passed} checks)` : `IMPORT-SCRIV-MAKE-UNIT VERIFY: FAIL - ${NAMES.length - passed} of ${NAMES.length} failed`);   // the suite reads this form of verdict (Fable, Dec 25); it said `VERDICT PASS n/n`
process.exit(passed === NAMES.length ? 0 : 1);
