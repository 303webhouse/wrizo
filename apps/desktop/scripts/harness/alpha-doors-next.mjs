// TRUST, the doors and modes tip, INERT (Fable, Dec 13, 8:35 pm: "the doors and modes tip (inert, the accepted list)"; the words are the list Nick ruled on Q14, Dec 12). THE SECOND LIST: apps/server/src/alphaDoors.ts and apps/desktop/src/store/alphaDoors.ts each gain ALPHA_DOORS_NEXT, ten more words the Alpha record WILL be able to note once the turn-on tip merges them into ALPHA_DOORS. Until then NOTHING USES IT: not the server's record, not the app's, not the dashboard's wall or counts.
//   N1  both sides hold the same second list: exactly these ten words, each of the form kind:word in lower case (mode, top, back, ink, split)
//   N2  no word is on both lists, none twice on either
//   N3  THE SERVER AS SHIPPED keeps the shipped words and drops every one of the ten (alphaNoteDoors, on a stand-in database that says yes to everything else)
//   N4  THE APP AS SHIPPED queues the shipped words and drops every one of the ten
//   N5  MERGED (the turn-on, as a copy: the two lists made one) both sides keep all ten, and still drop anything else: a different case, a space, a bare prefix, an empty word, a number
//   N6  nothing but the two door files names the second list: the wall and the counts of the dashboard know only the shipped one
// Mutants (each asserted to have LANDED and to turn its own check red): MN1 the server's record accepts the second list; MN2 the app's store accepts it; MN3 a second-list word also put on the shipped list; MN4 the app's copy of the second list loses a word; MN5 the wall's door parts take the second list; MN6 the server's merged list accepts any word that starts with mode:.
// Run: node scripts/harness/alpha-doors-next.mjs   (from apps/desktop)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => { const u = new URL(`../../../../${rel}`, import.meta.url); return existsSync(u) ? lf(readFileSync(u, 'utf8')) : null; };
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text, mods = {}) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  const req = (p) => { if (!(p in mods)) throw new Error('unstubbed import ' + p); return mods[p]; };
  new Function('require', 'module', 'exports', out)(req, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const WORDS = ['mode:freewrite', 'mode:draft', 'mode:revise', 'mode:workshop', 'mode:publish', 'top:search', 'back:sources', 'back:feedback', 'ink:studio', 'split:open'];
const OTHER = ['Mode:draft', 'mode:Draft', 'mode:draft ', ' mode:draft', 'mode:', 'mode', 'top:', 'mode:free-write', 'search', 'new:Blank', '', 'x'.repeat(200)];
const NAMES = [
  'N1 both sides hold the same second list: exactly the ten words, each kind:word in lower case',
  'N2 no word is on both lists, none twice on either',
  'N3 the server as shipped keeps the shipped words and drops all ten',
  'N4 the app as shipped queues the shipped words and drops all ten',
  'N5 merged (the turn-on, as a copy): both sides keep all ten and still drop anything else',
  'N6 nothing but the two door files names the second list: the dashboard\'s wall and counts know only the shipped one',
  'MN1 (mutant) the server\'s record accepts the second list: N3 turns red (LANDED)',
  'MN2 (mutant) the app\'s store accepts the second list: N4 turns red (LANDED)',
  'MN3 (mutant) a second-list word also on the shipped list: N2 turns red (LANDED)',
  'MN4 (mutant) the app\'s copy loses a word: N1 turns red (LANDED)',
  'MN5 (mutant) the wall\'s door parts take the second list: N6 turns red (LANDED)',
  'MN6 (mutant) the merged server accepts anything that starts with mode: N5 turns red (LANDED)',
];

const base = {
  sDoors: read('apps/server/src/alphaDoors.ts'),
  dDoors: read('apps/desktop/src/store/alphaDoors.ts'),
  sRec: read('apps/server/src/alphaRecord.ts'),
  dRec: read('apps/desktop/src/store/alphaRecord.ts'),
  wall: read('apps/server/src/dashWall.ts'),
  counts: read('apps/server/src/dashCounts.ts'),
  rows: read('apps/server/src/dashRows.ts'),
  legal: read('apps/desktop/src/store/legalRoutes.ts'),
};

// a stand-in database: the one writer may note doors, nothing is used up, and every door inserted is remembered
function pool() {
  const inserted = [];
  const client = {
    release() {},
    async query(sql, params) {
      if (/insert into alpha_events/.test(sql)) { inserted.push(...params[1]); return { rows: [], rowCount: params[1].length }; }
      if (/select id from users/.test(sql)) return { rows: [{ id: 'u' }] };
      if (/count\(\*\)/.test(sql)) return { rows: [{ n: 0 }] };
      return { rows: [], rowCount: 0 };
    },
  };
  return { inserted, connect: async () => client };
}
const serverKeeps = async (T, doorsText, words) => {
  const D = load(doorsText);
  const R = load(T.sRec, { './alphaDoors': D });
  const p = pool();
  const n = await R.alphaNoteDoors(p, 'u', words, false);
  return { n, kept: p.inserted };
};
const tick = async () => { for (let i = 0; i < 6; i += 1) await Promise.resolve(); };
const appKeeps = async (T, doorsText, words) => {
  const D = load(doorsText);
  const R = load(T.dRec, { react: { useSyncExternalStore: () => null }, './alphaDoors': D, './legalRoutes': load(T.legal) });
  const sent = [];
  const deps = {
    fetch: async (url, init) => { if (url === '/api/alpha/events') sent.push(...JSON.parse(init.body).doors); return { ok: true, json: async () => ({ invited: true, asked: true, on: true }) }; },
    setTimer: () => 1, clearTimer: () => {},
  };
  const store = R.createAlphaStore(deps);
  store.signIn('u'); await tick();
  for (const w of words) store.note(w);
  store.hidden(); await tick();
  return { kept: sent };
};
const merged = (doorsText) => {
  // the turn-on, as a copy: the shipped list and the second list made one list, under the name the record reads
  if (!doorsText.includes('export const ALPHA_DOORS = [')) throw new Error('no shipped list');
  return `${doorsText.replace('export const ALPHA_DOORS = [', 'const ALPHA_DOORS_SHIPPED = [')}\nexport const ALPHA_DOORS = [...ALPHA_DOORS_SHIPPED, ...ALPHA_DOORS_NEXT] as const;\n`;
};

async function suite(T) {
  const R = {};
  const run = async (k, fn) => { try { R[k] = await fn(); } catch (e) { R[k] = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 200) }; } };
  const lists = (t) => { const D = load(t); return { shipped: [...D.ALPHA_DOORS], next: D.ALPHA_DOORS_NEXT ? [...D.ALPHA_DOORS_NEXT] : null }; };
  await run('N1', () => {
    const s = lists(T.sDoors); const d = lists(T.dDoors);
    const shape = (l) => !!l && l.length === WORDS.length && l.every((w) => /^(mode|top|back|ink|split):[a-z]+$/.test(w)) && J([...l].sort()) === J([...WORDS].sort());
    return { pass: shape(s.next) && shape(d.next) && J(s.next) === J(d.next), detail: J({ server: s.next, app: d.next }) };
  });
  await run('N2', () => {
    const wrong = [];
    for (const [side, t] of [['server', T.sDoors], ['app', T.dDoors]]) {
      const { shipped, next } = lists(t);
      const both = (next || []).filter((w) => shipped.includes(w));
      if (!next) wrong.push(side + ' has no second list');
      if (both.length) wrong.push(side + ' on both: ' + both.join(','));
      if (new Set(shipped).size !== shipped.length) wrong.push(side + ' shipped list repeats a word');
      if (next && new Set(next).size !== next.length) wrong.push(side + ' second list repeats a word');
    }
    return { pass: wrong.length === 0, detail: J(wrong) };
  });
  await run('N3', async () => {
    const D = load(T.sDoors);
    const shipped = await serverKeeps(T, T.sDoors, [...D.ALPHA_DOORS]);
    const next = await serverKeeps(T, T.sDoors, WORDS);
    return { pass: shipped.kept.length === Math.min(100, D.ALPHA_DOORS.length) && next.n === 0 && next.kept.length === 0, detail: J({ shipped: shipped.n, next: next.kept }) };
  });
  await run('N4', async () => {
    const D = load(T.dDoors);
    const shipped = await appKeeps(T, T.dDoors, [...D.ALPHA_DOORS]);
    const next = await appKeeps(T, T.dDoors, WORDS);
    return { pass: shipped.kept.length === D.ALPHA_DOORS.length && next.kept.length === 0, detail: J({ shipped: shipped.kept.length, next: next.kept }) };
  });
  await run('N5', async () => {
    const wrong = [];
    for (const [side, doors, keeps] of [['server', T.sDoors, serverKeeps], ['app', T.dDoors, appKeeps]]) {
      const fixed = merged(doors);
      let got; try { got = await keeps(T, fixed, WORDS); } catch (e) { wrong.push(side + ' threw ' + String(e.message).slice(0, 80)); continue; }
      if (J([...got.kept].sort()) !== J([...WORDS].sort())) wrong.push(side + ' kept ' + J(got.kept));
      const other = await keeps(T, fixed, OTHER);
      if (other.kept.length !== 0) wrong.push(side + ' kept ' + J(other.kept));
      const num = await keeps(T, fixed, [1, null, {}, ['mode:draft']].filter((x) => side === 'server' || typeof x === 'string'));
      if (num.kept.length !== 0) wrong.push(side + ' kept a non-word ' + J(num.kept));
    }
    return { pass: wrong.length === 0, detail: J(wrong) };
  });
  await run('N6', () => {
    const named = [['wall', T.wall], ['counts', T.counts], ['rows', T.rows], ['serverRecord', T.sRec], ['appRecord', T.dRec]].filter(([, t]) => t && /ALPHA_DOORS_NEXT/.test(t)).map(([n]) => n);
    return { pass: named.length === 0 && /writers_door: ALPHA_DOORS,/.test(T.wall || ''), detail: J({ named }) };
  });
  return R;
}

const missing = Object.entries(base).filter(([, v]) => v === null).map(([k]) => k);
if (missing.length) {
  for (const n of NAMES) ok(n, false, 'file missing: ' + missing.join(', '));
} else {
  const R = await suite(base);
  NAMES.slice(0, 6).forEach((n, i) => ok(n, R['N' + (i + 1)].pass, R['N' + (i + 1)].detail));
  const mut = async (name, key, edit) => {
    let T;
    try { T = edit({ ...base }); } catch (e) { ok(name, false, 'mutation point not found: ' + String(e.message).slice(0, 80)); return; }
    let RM; try { RM = await suite(T); } catch (e) { RM = { [key]: { pass: false } }; }
    ok(name, RM[key] && RM[key].pass === false, J({ turnedRed: key }));
  };
  const swap = (text, from, to) => { if (!text || !text.includes(from)) throw new Error(from.slice(0, 60)); return text.replace(from, to); };
  await mut(NAMES[6], 'N3', (T) => ({ ...T, sRec: swap(T.sRec, 'new Set<string>(ALPHA_DOORS)', "new Set<string>([...ALPHA_DOORS, ...(require('./alphaDoors').ALPHA_DOORS_NEXT || [])])") }));
  await mut(NAMES[7], 'N4', (T) => ({ ...T, dRec: swap(T.dRec, 'new Set<string>(ALPHA_DOORS)', "new Set<string>([...ALPHA_DOORS, ...(require('./alphaDoors').ALPHA_DOORS_NEXT || [])])") }));
  await mut(NAMES[8], 'N2', (T) => ({ ...T, sDoors: swap(T.sDoors, "'new:blank',", "'mode:draft', 'new:blank',") }));
  await mut(NAMES[9], 'N1', (T) => ({ ...T, dDoors: swap(T.dDoors, "'split:open'", "'split:close'") }));
  await mut(NAMES[10], 'N6', (T) => ({ ...T, wall: swap(T.wall, 'writers_door: ALPHA_DOORS,', 'writers_door: [...ALPHA_DOORS, ...ALPHA_DOORS_NEXT],') }));
  await mut(NAMES[11], 'N5', (T) => ({ ...T, sRec: swap(T.sRec, 'typeof d === \'string\' && listed.has(d)', "typeof d === 'string' && (listed.has(d) || d.startsWith('mode:'))") }));
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nALPHA-DOORS-NEXT VERIFY: PASS (${checks.length} checks)` : `\nALPHA-DOORS-NEXT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
