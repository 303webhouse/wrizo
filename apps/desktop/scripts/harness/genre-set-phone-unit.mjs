// THE PHONE KEEPS A PLAN'S GENRE TAG (VISUAL-B, Dec 10; step 4 slice S4, plan line 4: the phone reads no Board settings, so it must carry them through a save it makes). The phone writes a Board in one
// way: it adds a Card (mobile/addNote.ts). Browserless: that real file, with the real store/planSet.ts and the Board's own merge, over an in-memory store. A KEEP guard: it holds on the tip, so its red is the mutant.
//
// NOTE     a note from the phone on a tagged Plan: the settings entry is byte for byte as it was, every row too, and the one new Card is hers, not one of the set's rows
// PHOTO    a photo from the phone: the same
// BEHIND   the phone's copy is behind the desk (the desk added a set row since): merged either way round, the desk's newer tag stays. Which Cards a two-sided merge keeps is the Board's own older rule
//          (a live Card only the losing side has is not carried), which is why mobile/sendNote syncs before it writes; it is not this check's business
// TWICE    the same note arriving again writes nothing
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/genre-set-phone-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (t) => t.replace(/\r\n?/g, '\n');
const J = (s) => JSON.stringify(s);
const clone = (s) => JSON.parse(J(s));

const STUBS = {
  persistence: `const S = () => globalThis.__phone;
export const getJournalEntry = (id) => { const r = S().rows.find((x) => x.id === id && !x.deletedAt); return r ? JSON.parse(JSON.stringify(r)) : null; };
export const getJournalEntries = () => S().rows.filter((x) => !x.deletedAt).map((x) => JSON.parse(JSON.stringify(x)));
export const getJournalEntryIncludingDeleted = (id) => getJournalEntry(id);
export const saveJournalEntry = (e) => { const s = S(); s.saves += 1; const row = JSON.parse(JSON.stringify(e)); const i = s.rows.findIndex((x) => x.id === row.id); if (i >= 0) s.rows[i] = row; else s.rows.push(row); };`,
  pageDefaults: 'export const bornPageSettings = () => ({});',
  mobileBoard: "export const homeForPhoto = () => { throw new Error('this photo has its Board'); };",
};

let nonce = 0;
async function load(overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './mobile/addNote';\nexport * from './store/planSet';\nexport { mergeBoxLists } from './store/boxTombstones';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'phone', setup(b) {
      b.onResolve({ filter: /(store\/persistence|store\/pageDefaults|\.\/mobileBoard)$/ }, (a) => ({ path: a.path.split('/').pop(), namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, (a) => ({ contents: STUBS[a.path], loader: 'js' }));
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(SRC, args.path).split('\\').join('/');
        const text = noCR(fs.readFileSync(args.path, 'utf8'));
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const T1 = '2026-01-01T00:00:00.000Z';
const card = (id, text, y) => ({ id, kind: 'text', x: 0.1, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: T1 });
const TAG = { id: 'mystery', rows: ['s1', 's2'] };
const PLAN = () => [card('own', 'My own row', 0.1), card('s1', 'Crime', 0.25), card('s2', 'Flaw', 0.4), { id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'plan', planSet: clone(TAG), updatedAt: T1 }];
const phone = () => { globalThis.__phone = { saves: 0, rows: [{ id: 'b', text: 'The Plan', pageType: 'board', projectId: null, source: 'page', boxes: PLAN(), createdAt: T1, updatedAt: T1 }] }; return globalThis.__phone; };
const note = (extra = {}) => ({ id: 'n1', text: 'a thought on the bus', madeAt: T1, to: { kind: 'board', id: 'b' }, ...extra });
const metaOf = (boxes) => boxes.find((b) => b.kind === 'board-meta') ?? null;
const others = (boxes) => boxes.filter((b) => b.id !== 'n1');

function suite(m) {
  const out = {};
  const keep = (k, pass, detail) => { out[k] = { pass: !!pass, detail: J(detail ?? null).slice(0, 600) }; };
  const added = (k, extra) => {
    const s = phone();
    const r = m.addNote(note(extra));
    const boxes = s.rows[0].boxes;
    const mine = boxes.find((b) => b.id === 'n1');
    keep(k, r === 'added' && J(others(boxes)) === J(PLAN()) && J(m.planSetOf(boxes)) === J(TAG) && mine?.text === 'a thought on the bus' && (!extra.file || mine.file === extra.file), { r, meta: metaOf(boxes), n: boxes.length });
    return s;
  };
  const s = added('NOTE', {});
  const fromPhone = clone(s.rows[0].boxes);
  added('PHOTO', { file: 'f1', tall: 1 });

  const desk = m.withPlanSet(PLAN().concat([card('s3', 'Clue', 0.55)]), 'mystery', ['s3'], () => 'no');
  const merged = [m.mergeBoxLists(desk, fromPhone), m.mergeBoxLists(fromPhone, desk)];
  keep('BEHIND', merged.every((x) => J(m.planSetOf(x)) === J({ id: 'mystery', rows: ['s1', 's2', 's3'] })),{ a: metaOf(merged[0]), b: metaOf(merged[1]) });

  const t = phone();
  m.addNote(note());
  const before = J(t.rows);
  const second = m.addNote(note());
  keep('TWICE', second === 'already' && t.saves === 1 && J(t.rows) === before, { second, saves: t.saves });
  return out;
}

const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${detail}]`}`); };
const LABEL = {
  NOTE: 'a note from the phone: the settings and every row are as they were, the tag stays, the new Card is hers',
  PHOTO: 'a photo from the phone: the same',
  BEHIND: 'the phone is behind the desk: merged either way, the desk\'s newer tag stays',
  TWICE: 'the same note arriving again writes nothing',
};
let real = {};
try { real = suite(await load()); } catch (e) { console.log(`the suite could not run: ${String(e.message || e).slice(0, 300)}`); }
for (const [k, label] of Object.entries(LABEL)) ok(`${k} ${label}`, real[k]?.pass, real[k]?.detail ?? 'did not run');

// a mutant must land and turn its check red
const MUTANT = [['the phone saving the Board without its settings entry: NOTE goes red', 'NOTE', 'mobile/addNote.ts', 'boxes: all.concat([card])', "boxes: all.filter((b) => b.kind !== 'board-meta').concat([card])"],
  ['the desk writing the tag without a stamp: BEHIND goes red', 'BEHIND', 'store/planSet.ts', 'updatedAt: new Date().toISOString(), planSet', 'planSet']];
for (const [name, law, file, from, to] of MUTANT) {
  let landed = false, red = false;
  try {
    const r = suite(await load({ [file]: (t) => { landed = t.includes(from); return t.split(from).join(to); } }));
    red = r[law] && !r[law].pass;
  } catch { /* the suite could not run */ }
  ok(`MUTANT ${name}`, landed && red, landed ? 'the check stayed green' : 'the mutant did not land');
}

const passed = checks.filter(Boolean).length;
console.log(passed === checks.length ? `\nGENRE-SET-PHONE-UNIT VERIFY: PASS (${checks.length} checks)` : `\nGENRE-SET-PHONE-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
