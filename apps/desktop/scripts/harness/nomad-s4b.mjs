// nomad-s4b.mjs - BROWSERLESS checks for NOMAD S4b, her kept goals through the save and sync paths (Fable, Dec 3 1:02 pm: the store wiring is its own tip; it does nothing for a Page with no sky). It runs the REAL
// store (store/persistence.ts, bundled with esbuild against a stand-in localStorage). No browser, no box turn.
//   W0  `nomadSky` is a Page's own fact: typed on page settings, and never carried into "my default"
//   W1  a save from an editor's older copy keeps the goals already stored; her words and settings are the save's
//   W2  "Clear the sky" is not undone by a save of an older copy
//   W3  a newer copy pulled from the account: both devices' goals; the Page is marked to go back, one millisecond after the pulled copy; the words are the pulled ones; its words are the merge base
//   W4  a pulled copy with no settings at all (an older app) takes neither her goals nor her dress
//   W5  a Page with unsynced words here: goals united, the words as before; its time moves only when it already beat the pulled copy
//   W6  two devices that answered the same copy (equal times, different goals) end with both
//   W7  another window of this computer writing the Page loses no goal, whether or not this window had something unwritten
//   W8  a Page deleted for good gets nothing back
//   W9  a Page with no sky is exactly as before: pulled as it came, not marked, saved as given
//   MUT mutants each turn their own line red
// Run: node apps/desktop/scripts/harness/nomad-s4b.mjs  ->  "NOMAD-S4B VERIFY: PASS (n checks)" or "NOMAD-S4B VERIFY: FAIL (x of n)".
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass: !!pass }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`); };
const require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const noCR = (s) => s.replace(/\r\n?/g, '\n');
const read = (p) => noCR(fs.readFileSync(path.join(SRC, p), 'utf8'));

let nonce = 0;
async function load(overrides = {}) {
  nonce += 1;
  const res = await build({
    stdin: { contents: `export const __nonce = ${nonce};\nexport * from './store/persistence';\nexport { applyOtherWindowWrite } from './store/persistence/syncApply';\nexport { getSyncBase, dropSyncBase } from './store/persistence/syncBase';\nexport { setUserPageDefaults, getUserPageDefaults } from './store/pageDefaults';`, resolveDir: SRC, loader: 'ts' },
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
  const map = new Map();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() {} };
  globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], documentElement: { getAttribute: () => null } };
  globalThis.location = { protocol: 'https:', origin: 'https://app.test', href: 'https://app.test/#/' };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  globalThis.localStorage = { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, clear: () => map.clear(), key: (i) => [...map.keys()][i] ?? null, get length() { return map.size; } };
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const J = JSON.stringify;
const T = (min) => new Date(Date.UTC(2026, 0, 1, 12, 0, 0) + min * 60000).toISOString();
const PAST = '2026-01-01T00:00:00.000Z', FUTURE = '2030-01-01T00:00:00.000Z';
const plus1 = (s) => new Date(Date.parse(s) + 1).toISOString();
const goal = (seed, min, extra = {}) => ({ seed, section: 'The orchard', at: T(min), ...extra });
const dress = (size, sky) => ({ margins: 'normal', lineSpacing: 1.5, pageNumbers: { on: false, placement: 'bottom-center' }, headers: { on: false, text: '' }, footers: { on: false, text: '' }, size, ...(sky ? { nomadSky: sky } : {}) });
const seeds = (e) => (e?.pageSettings?.nomadSky ? e.pageSettings.nomadSky.goals.map((g) => g.seed).sort().join(',') : 'none');

// a Page that is clean here (written and in step with the account)
function clean(m, id, pageSettings, text = `${id} words`) {
  m.createJournalPage({ id, text, origin: null, source: null });
  m.saveJournalEntry({ ...m.getJournalEntry(id), pageSettings });
  m.flushNow();
  m.markClean([{ collection: 'journalEntries', id }]);
  m.dropSyncBase(id);
}
const dirtyIds = (m) => new Set((m.getDirtyRecords().journalEntries || []).map((e) => e.id));
const remote = (m, id, over) => ({ ...JSON.parse(J(m.getJournalEntry(id))), updatedAt: FUTURE, ...over });
const pull = (m, rec) => m.applyRemoteRecords({ journalEntries: [rec] });

const LINES = {
  W1: (m) => {
    clean(m, 'w1', dress(11));
    const editors = JSON.parse(J(m.getJournalEntry('w1')));          // what the editor holds
    m.saveJournalEntry({ ...m.getJournalEntry('w1'), pageSettings: dress(11, { goals: [goal('w1|1', 1)] }) });
    m.saveJournalEntry({ ...editors, text: 'newer words', pageSettings: dress(14) });
    const e = m.getJournalEntry('w1');
    return seeds(e) === 'w1|1' && e.text === 'newer words' && e.pageSettings.size === 14 ? '' : J([seeds(e), e.text, e.pageSettings.size]);
  },
  W2: (m) => {
    clean(m, 'w2', dress(11, { goals: [goal('w2|1', 1)] }));
    const editors = JSON.parse(J(m.getJournalEntry('w2')));
    m.saveJournalEntry({ ...m.getJournalEntry('w2'), pageSettings: dress(11, { goals: [], clearedAt: T(5) }) });
    m.saveJournalEntry({ ...editors, text: 'still typing' });
    const e = m.getJournalEntry('w2');
    return seeds(e) === '' && e.pageSettings.nomadSky.clearedAt === T(5) ? '' : J(e.pageSettings.nomadSky);
  },
  W3: (m) => {
    clean(m, 'w3', dress(11, { goals: [goal('w3|here', 1)] }));
    pull(m, remote(m, 'w3', { text: 'their words', pageSettings: dress(12, { goals: [goal('w3|there', 2)] }) }));
    const e = m.getJournalEntry('w3');
    const bad = [];
    if (seeds(e) !== 'w3|here,w3|there') bad.push(`goals ${seeds(e)}`);
    if (e.text !== 'their words' || e.pageSettings.size !== 12) bad.push('words or dress');
    if (!dirtyIds(m).has('w3') || e.updatedAt !== plus1(FUTURE)) bad.push(`to go back ${dirtyIds(m).has('w3')} ${e.updatedAt}`);
    if (m.getSyncBase('w3') !== 'their words') bad.push(`base ${m.getSyncBase('w3')}`);
    return bad.join('; ');
  },
  W4: (m) => {
    clean(m, 'w4', dress(13, { goals: [goal('w4|1', 1)] }));
    const rec = remote(m, 'w4', { text: 'from the older app' });
    delete rec.pageSettings;
    pull(m, rec);
    const e = m.getJournalEntry('w4');
    return seeds(e) === 'w4|1' && e.pageSettings.size === 13 && e.text === 'from the older app' && dirtyIds(m).has('w4') ? '' : J([seeds(e), e.pageSettings, e.text]);
  },
  W5: (m) => {
    const bad = [];
    for (const [id, theirs, moves] of [['w5a', PAST, true], ['w5b', FUTURE, false]]) {
      clean(m, id, dress(11, { goals: [goal(`${id}|here`, 1)] }));
      m.saveJournalEntry({ ...m.getJournalEntry(id), text: 'my unsynced words' });
      const was = m.getJournalEntry(id).updatedAt;
      m.dropSyncBase(id);                                              // no base: the words are left to the old rule
      pull(m, remote(m, id, { text: 'their words', updatedAt: theirs, pageSettings: dress(12, { goals: [goal(`${id}|there`, 2)] }) }));
      const e = m.getJournalEntry(id);
      if (seeds(e) !== `${id}|here,${id}|there`) bad.push(`${id} goals ${seeds(e)}`);
      if (e.text !== 'my unsynced words' || e.pageSettings.size !== 11 || !dirtyIds(m).has(id)) bad.push(`${id} words, dress or dirty`);
      if (e.updatedAt !== (moves ? plus1(was) : was)) bad.push(`${id} time ${was} -> ${e.updatedAt}`);
    }
    return bad.join('; ');
  },
  W6: (m) => {
    clean(m, 'w6', dress(11, { goals: [goal('w6|here', 1)] }));
    const mine = m.getJournalEntry('w6').updatedAt;
    pull(m, remote(m, 'w6', { updatedAt: mine, pageSettings: dress(11, { goals: [goal('w6|there', 2)] }) }));
    const e = m.getJournalEntry('w6');
    return seeds(e) === 'w6|here,w6|there' && dirtyIds(m).has('w6') && e.updatedAt === plus1(mine) ? '' : J([seeds(e), dirtyIds(m).has('w6'), e.updatedAt]);
  },
  W7: (m) => {
    const bad = [];
    // clean here
    clean(m, 'w7a', dress(11, { goals: [goal('w7a|here', 1)] }));
    m.applyOtherWindowWrite('journalEntries', J([remote(m, 'w7a', { pageSettings: dress(11, { goals: [goal('w7a|there', 2)] }) })]));
    if (seeds(m.getJournalEntry('w7a')) !== 'w7a|here,w7a|there') bad.push(`clean ${seeds(m.getJournalEntry('w7a'))}`);
    // something of this window's own not yet written
    clean(m, 'w7b', dress(11));
    m.saveJournalEntry({ ...m.getJournalEntry('w7b'), pageSettings: dress(11, { goals: [goal('w7b|here', 1)] }) });
    m.applyOtherWindowWrite('journalEntries', J([remote(m, 'w7b', { pageSettings: dress(11, { goals: [goal('w7b|there', 2)] }) })]));
    if (seeds(m.getJournalEntry('w7b')) !== 'w7b|here,w7b|there') bad.push(`unwritten ${seeds(m.getJournalEntry('w7b'))}`);
    return bad.join('; ');
  },
  W8: (m) => {
    const bad = [];
    clean(m, 'w8a', dress(11, { goals: [goal('w8a|1', 1)] }));
    pull(m, { id: 'w8a', createdAt: PAST, updatedAt: FUTURE, deletedAt: PAST, purgedAt: PAST, text: '' });
    if (m.getJournalEntryIncludingDeleted('w8a')?.pageSettings) bad.push('pulled purge kept its settings');
    // purged here, an older live copy still on the account
    clean(m, 'w8b', dress(11, { goals: [goal('w8b|1', 1)] }));
    const live = remote(m, 'w8b', {});
    pull(m, { id: 'w8b', createdAt: PAST, updatedAt: FUTURE, deletedAt: PAST, purgedAt: PAST, text: '' });
    pull(m, { ...live, updatedAt: '2031-01-01T00:00:00.000Z' });
    const e = m.getJournalEntryIncludingDeleted('w8b');
    if (e?.purgedAt && e.pageSettings) bad.push('a shell got a sky back');
    // purged here and not yet sent: neither the write nor a pulled live copy may give the shell anything
    clean(m, 'w8c', dress(11, { goals: [goal('w8c|1', 1)] }));
    const other = remote(m, 'w8c', {});
    m.saveJournalEntry({ id: 'w8c', createdAt: PAST, updatedAt: PAST, deletedAt: PAST, purgedAt: PAST, text: '' });
    if (m.getJournalEntryIncludingDeleted('w8c')?.pageSettings) bad.push('the write gave the shell settings');
    pull(m, other);
    if (m.getJournalEntryIncludingDeleted('w8c')?.pageSettings) bad.push('a pull gave the unsent shell settings');
    return bad.join('; ');
  },
  W9: (m) => {
    const bad = [];
    clean(m, 'w9', dress(11));
    const rec = remote(m, 'w9', { text: 'their words', pageSettings: dress(12) });
    pull(m, rec);
    if (J(m.getJournalEntry('w9')) !== J(rec)) bad.push('pulled copy changed');
    if (dirtyIds(m).has('w9') || m.getSyncBase('w9') !== null) bad.push('marked or based');
    const bare = remote(m, 'w9', { updatedAt: '2031-01-01T00:00:00.000Z' });
    delete bare.pageSettings;
    pull(m, bare);
    if (J(m.getJournalEntry('w9')) !== J(bare)) bad.push('bare copy changed');
    m.saveJournalEntry({ ...m.getJournalEntry('w9'), text: 'typed' });
    if ('pageSettings' in m.getJournalEntry('w9')) bad.push('a save added settings');
    return bad.join('; ');
  },
};
const NAMES = {
  W1: 'a save from an editor\'s older copy keeps the stored goals; her words and settings are the save\'s',
  W2: '"Clear the sky" is not undone by a save of an older copy',
  W3: 'a newer copy from the account: both devices\' goals, marked to go back one millisecond later, its words the merge base',
  W4: 'a copy with no settings at all (an older app) takes neither her goals nor her dress',
  W5: 'a Page with unsynced words: goals united, words as before, its time moved only when it already beat the pulled copy',
  W6: 'two devices that answered the same copy end with both goals',
  W7: 'another window writing the Page loses no goal, with or without something unwritten here',
  W8: 'a Page deleted for good gets nothing back',
  W9: 'a Page with no sky is as before: pulled as it came, not marked, saved as given',
};
const run = async (line, overrides) => { try { return LINES[line](await load(overrides)); } catch (e) { return String((e && e.message) || e); } };

ok('W0 `nomadSky` is typed on a Page\'s settings and is never carried into "my default"', /nomadSky\?: *KeptSky/.test(read('types/page.ts')) && await (async () => {
  const m = await load();
  m.setUserPageDefaults(dress(11, { goals: [goal('d|1', 1)] }));
  const d = m.getUserPageDefaults();
  return !!d && d.size === 11 && !('nomadSky' in d);
})());
for (const line of Object.keys(NAMES)) { const why = await run(line); ok(`${line} ${NAMES[line]}`, why === '', why); }

const MUTANTS = [
  ['MUT1 no union on save: W1 goes red', 'W1', 'store/persistence/journal.ts', 'next.pageSettings = sky;', ';'],
  ['MUT2 a pulled copy is not marked to go back: W3 goes red', 'W3', 'store/persistence/syncApply.ts', 'sendSkyBack(name, inc, rec as unknown as JournalEntry);', ';'],
  ['MUT3 no merge base when marked: W3 goes red', 'W3', 'store/persistence/syncApply.ts', 'noteSyncBase(from.id, from.text, from.updatedAt);', ';'],   // the time the account's copy bore goes with it (FIX's account rule, Dec 24); before: 'noteSyncBase(from.id, from.text);'
  ['MUT4 the time moved even when the pulled copy was newer: W5 goes red', 'W5', 'store/persistence/syncApply.ts', 'if (loc.updatedAt > rem.updatedAt)', 'if (true)'],
];
for (const [name, line, file, from, to] of MUTANTS) {
  if (!read(file).includes(from)) { ok(name, false, 'the mutant\'s text is not in the source'); continue; }
  const why = await run(line, { [file]: (s) => s.replace(from, to) });
  ok(name, why !== '', why ? '' : 'the line stayed green');
}

const failed = results.filter((r) => !r.pass);
console.log(failed.length ? `NOMAD-S4B VERIFY: FAIL (${failed.length} of ${results.length})` : `NOMAD-S4B VERIFY: PASS (${results.length} checks)`);
process.exit(failed.length ? 1 : 0);
