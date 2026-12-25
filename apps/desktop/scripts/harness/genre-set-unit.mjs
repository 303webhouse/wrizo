// A GENRE SET'S TAG, THE SAVED PART (VISUAL-B, Dec 9; step 4 slice S4; Nick, Dec 9: one genre tag per Plan, no mark on a row; Fable, 8:48 and 9:36 pm). Browserless: the real store/planSet.ts, planPresets.ts, the
// lexicon and the Board's own merge (store/boxTombstones.ts), bundled with esbuild. Red first.
//
// SET      one placeholder set, "Mystery": four rows and three grey questions, in the lexicon; it is NOT one of the Plan structures, so the Guide, the front door and Compare Structures never offer it
// WRITE    the tag is one field on the Plan Board's own settings entry, { id, rows }: it is stamped, every other setting and every row is as it was, and a Board with no settings entry gets one
// AGAIN    the same set loaded again keeps all its rows under the one tag; another set takes the tag (one per Plan) and the first set's rows stay as ordinary rows
// OLDER    the merge (settings are one entry): an OLDER save of the settings from another device does not take the tag, whichever side wins the entry
// LATER    a LATER save of the settings from a device that never saw the tag takes it, and every row and every word is still there (Fable, 9:36 pm: held, not assumed)
//
// Run (repo root; the Actions harness):  node apps/desktop/scripts/harness/genre-set-unit.mjs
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

let nonce = 0;
async function load(overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './store/planSet';\nexport { mergeBoxLists, liveBoxes } from './store/boxTombstones';\nexport * from './reorg/backMenu/planPresets';\nexport { CANONICAL_CHROME } from './store/lexicon/canonical/chrome';`, resolveDir: SRC, loader: 'ts' },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    nodePaths: [path.join(DESKTOP, 'node_modules')],
    plugins: [{ name: 'ov', setup(b) {
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(SRC, args.path).split('\\').join('/');
        const text = noCR(fs.readFileSync(args.path, 'utf8'));
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const T1 = '2026-01-01T00:00:00.000Z', T3 = '2099-01-01T00:00:00.000Z';
const card = (id, text) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text });
const meta = (extra = {}) => ({ id: 'm', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, ...extra });
const metaOf = (boxes) => boxes.find((b) => b.kind === 'board-meta') ?? null;

function suite(m) {
  const out = {};
  const keep = (k, pass, detail) => { out[k] = { pass: !!pass, detail: J(detail ?? null).slice(0, 600) }; };

  const sets = m.GENRE_SETS ?? [];
  const word = (k) => m.CANONICAL_CHROME[k] ?? null;
  const mys = sets.find((s) => s.id === 'mystery');
  const rows = (mys?.rows ?? []).map((r) => [word(r.title), r.prompt ? word(r.prompt) : null, r.depth]);
  // PARKED (PRESETS-B, Dec 24: six more genre sets beside Mystery; Fable, 1:31 pm). The former lines, verbatim:
  //>keep('SET', sets.length === 1 && mys?.set === true && word(mys.name) === 'Mystery' && J(rows) === J([
  //>['A Crime Breaks the Ordinary', 'What is taken, and who notices first?', 0],
  //>['The Detective’s Flaw Shown', 'What does your detective refuse to see?', 0],
  //>['Every Clue in Plain Sight', null, 0],
  //>['The False Solution', 'Which wrong answer would a careful reader also reach?', 0],
  //>]) && !(m.PLAN_PRESETS ?? []).some((p) => p.id === 'mystery' || p.set), { n: sets.length, name: mys && word(mys.name), rows });
  keep('SET', sets.length === 7 && sets[0] === mys && mys?.set === true && word(mys.name) === 'Mystery' && J(rows) === J([
    ['A Crime Breaks the Ordinary', 'What is taken, and who notices first?', 0],
    ['The Detective’s Flaw Shown', 'What does your detective refuse to see?', 0],
    ['Every Clue in Plain Sight', null, 0],
    ['The False Solution', 'Which wrong answer would a careful reader also reach?', 0],
  ]) && !(m.PLAN_PRESETS ?? []).some((p) => sets.some((g) => g.id === p.id) || p.set)
    && J(sets.slice(1).map((g) => word(g.name))) === J(['Romance', 'Fantasy', 'Science Fiction', 'Thriller', 'Horror', 'Historical'])
    && sets.slice(1).every((g) => g.set === true && g.rows.length >= 6 && g.rows.length <= 9 && g.rows.every((r) => r.depth === 0 && !!word(r.title) && /\?$/.test(word(r.prompt) ?? '') && !/\b(she|her|hers)\b/i.test(`${word(r.title)} ${word(r.prompt)}`))), { n: sets.length, names: sets.map((g) => word(g.name)), rows: sets.map((g) => g.rows.length) });

  const base = [card('own', 'My own row'), meta({ boardKind: 'plan', updatedAt: T1 }), card('s1', 'Crime'), card('s2', 'Flaw')];
  const frozen = J(base);
  const w = m.withPlanSet ? m.withPlanSet(base, 'mystery', ['s1', 's2'], () => 'new') : [];
  const wm = metaOf(w);
  const bare = m.withPlanSet ? m.withPlanSet([card('s1', 'Crime')], 'mystery', ['s1'], () => 'new') : [];
  keep('WRITE', J(m.planSetOf?.(w)) === J({ id: 'mystery', rows: ['s1', 's2'] }) && wm?.boardKind === 'plan' && wm.id === 'm' && wm.updatedAt > T1
    && J(w.filter((b) => b.kind !== 'board-meta')) === J(base.filter((b) => b.kind !== 'board-meta')) && J(base) === frozen
    && metaOf(bare)?.id === 'new' && !!metaOf(bare)?.updatedAt && J(m.planSetOf?.(bare)) === J({ id: 'mystery', rows: ['s1'] }) && m.planSetOf?.([card('x', 'x')]) === null, { wm, bare: metaOf(bare) });

  const again = m.withPlanSet ? m.withPlanSet([...w, card('s3', 'Clue')], 'mystery', ['s3'], () => 'no') : [];
  const other = m.withPlanSet ? m.withPlanSet(again, 'another', ['own'], () => 'no') : [];
  keep('AGAIN', J(m.planSetOf?.(again)) === J({ id: 'mystery', rows: ['s1', 's2', 's3'] }) && J(m.planSetOf?.(other)) === J({ id: 'another', rows: ['own'] })
    && other.filter((b) => b.kind === 'text').length === 4, { again: metaOf(again)?.planSet, other: metaOf(other)?.planSet });

  // device A holds the tagged Plan; device B holds the same rows
  const words = (boxes) => boxes.filter((b) => b.kind === 'text').map((b) => b.text).sort();
  const olderB = base.map((b) => (b.kind === 'board-meta' ? { ...b, homeView: 'open', updatedAt: T1 } : b));
  const o1 = m.mergeBoxLists(w, olderB), o2 = m.mergeBoxLists(olderB, w);
  keep('OLDER', !!m.planSetOf?.(o1) && !!m.planSetOf?.(o2), { o1: metaOf(o1), o2: metaOf(o2) });
  const laterB = base.map((b) => (b.kind === 'board-meta' ? { ...b, homeView: 'open', updatedAt: T3 } : b));
  const l1 = m.mergeBoxLists(w, laterB), l2 = m.mergeBoxLists(laterB, w);
  keep('LATER', !!m.planSetOf?.(w) && [l1, l2].every((x) => m.planSetOf?.(x) === null && metaOf(x)?.homeView === 'open' && J(words(x)) === J(words(w))), { l1: metaOf(l1), l2: metaOf(l2), words: words(l2) });
  return out;
}

const checks = [];
const ok = (name, pass, detail = '') => { checks.push(!!pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${detail}]`}`); };
const LABEL = {
  SET: 'one placeholder set, "Mystery", four rows and three questions; it is not one of the Plan structures',
  WRITE: 'the tag is one stamped field on the settings entry; every other setting and row is as it was',
  AGAIN: 'the same set again keeps all its rows under one tag; another set takes the tag and the first rows stay',
  OLDER: 'an older save of the settings from another device does not take the tag, whichever side wins',
  LATER: 'a later save from a device that never saw the tag takes the tag, and every row and word is still there',
};
let real = {};
try { real = suite(await load()); } catch (e) { console.log(`the suite could not run: ${String(e.message || e).slice(0, 300)}`); }
for (const [k, label] of Object.entries(LABEL)) ok(`${k} ${label}`, real[k]?.pass, real[k]?.detail ?? 'did not run');

// a mutant must land and turn its check red
const MUTANT = [['the tag written without a stamp: OLDER goes red', 'OLDER', 'store/planSet.ts', 'updatedAt: new Date().toISOString(), planSet', 'planSet']];
for (const [name, law, file, from, to] of MUTANT) {
  let landed = false, red = false;
  try {
    const r = suite(await load({ [file]: (t) => { landed = t.includes(from); return t.split(from).join(to); } }));
    red = r[law] && !r[law].pass;
  } catch { /* not built yet */ }
  ok(`MUTANT ${name}`, landed && red, landed ? 'the check stayed green' : 'the mutant did not land');
}

const passed = checks.filter(Boolean).length;
console.log(passed === checks.length ? `\nGENRE-SET-UNIT VERIFY: PASS (${checks.length} checks)` : `\nGENRE-SET-UNIT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
