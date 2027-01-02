// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   323: ok('(F5) [word-diet successor] the second step is reached by the real button ("Sign out and lose"), and the sheet is dismissed with Esc ("Stay signed in")',
//   324: /await app\.click\('Sign out and lose'\)/.test(cap) && /await app\.key\('Escape'\)/.test(cap), '');
//   332: ok('(F8) the capture waits for the page\'s caret restore to go quiet (no focus() call for 800 ms) BEFORE it writes the unsaved page and presses Sign out',
//   333: quietAt > 0 && quietAt < cap.indexOf('window.wrizoCreateJournalPage(') && quietAt < cap.indexOf("await app.click('Sign Out')"), String(quietAt));   // was "await app.click('Sign out')" (POLISH, Dec 13)
// LOGOUT FLUSH — flush, then decide, then wipe; and a belt for whatever still runs after the wipe.
//
// The late-writer audit found two ways a sign-out and an editor's debounce could disagree:
//   LOSS    an editor holds the last ~2 s of typing in memory. The sign-out's "is anything unsaved?" counts RECORDS,
//           so it cannot see that text, and the wipe takes it silently.
//   RESURRECTION  an editor's unmount flush runs AFTER the wipe. saveDraft is an upsert that CREATES its row, so a
//           draft reappears in the wiped cache, marked dirty, and the next account would push it.
//
// This file runs the REAL registry, the REAL persistence.ts (bundled with esbuild against a fake storage) and the REAL
// attemptSignOut together. The editors themselves are React and cannot run here; they are checked in source, and
// logout-flush-walk.mjs proves the live behaviour on a box turn.
//
// Browserless. Run: node scripts/harness/logout-flush.mjs   (from apps/desktop)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { srcText } from '../global-css.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(here, '..', '..');
const SRC = path.join(DESKTOP, 'src');
const require = createRequire(path.join(DESKTOP, 'package.json'));
// esbuild is vite's dependency, not the desktop app's own: resolve it through vite, as item-storage-full.mjs does.
const { build } = createRequire(require.resolve('vite'))('esbuild');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass, detail });
const read = (rel) => srcText(SRC, rel);

// ---- a fresh module instance + fake browser per call -------------------------------------------------------
let nonce = 0;
let previous = null;
const noCR = (t) => t.replace(/\r\n?/g, '\n');
async function load(overrides = {}) {
  nonce += 1;
  // ISOLATION. persistence.ts schedules a 300 ms debounced flush on every write and hydrates its cache from the global
  // localStorage at import. Two things used to let one scenario leak into the next, depending on how long esbuild took:
  // the fake storage was swapped in BEFORE the awaited build, so the previous instance's pending timer could write into
  // the NEW storage and the next instance hydrated its leftovers (a phantom dirty record). So: (1) cancel the previous
  // instance's timers while ITS storage is still the global one, and (2) install the fresh fake environment only after
  // the build, immediately before the import, with no await between.
  if (previous) { try { previous.resetLocalData(); } catch { /* best effort */ } previous = null; }
  const res = await build({
    // A real-code nonce: esbuild strips comments, so a comment-only difference would hand back the SAME bundle text.
    stdin: {
      contents: `export const __nonce = ${nonce};\n` + ['persistence', 'flushRegistry', 'logoutGuard', 'signedOutHere'].map((m) => `export * from './store/${m}';`).join('\n'),
      resolveDir: SRC, loader: 'ts',
    },
    bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent',
    plugins: [{ name: 'ov', setup(b) {
      b.onLoad({ filter: /\.ts$/ }, (args) => {
        const rel = path.relative(SRC, args.path).split('\\').join('/');
        const text = noCR(fs.readFileSync(args.path, 'utf8'));
        return { contents: overrides[rel] ? overrides[rel](text) : text, loader: 'ts' };
      });
    } }],
  });
  const map = new Map();
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  globalThis.localStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    clear: () => map.clear(),
  };
  Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Mozilla/5.0 Chrome/128' }, configurable: true, writable: true });
  const mod = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
  previous = mod;
  return { mod, map };
}
const swap = (from, to) => (t) => { if (!t.includes(from)) throw new Error('mutation anchor missing: ' + JSON.stringify(from.slice(0, 80))); return t.replace(from, () => to); };

// =============================================================================
// PART A — the registry.
// =============================================================================
{
  const { mod: m } = await load();
  const log = [];
  const offA = m.registerFlush(() => log.push('A'));
  const offB = m.registerFlush(() => { log.push('B'); throw new Error('B failed'); });
  const offC = m.registerFlush(() => log.push('C'));
  m.flushAll();
  ok('(A1) flushAll runs every registered flush, in registration order', JSON.stringify(log) === '["A","B","C"]', JSON.stringify(log));
  ok('(A2) one flush throwing does not stop the others (C ran after B threw)', log.includes('C'), JSON.stringify(log));
  log.length = 0; offB();
  m.flushAll();
  ok('(A3) an unregistered flush no longer runs', JSON.stringify(log) === '["A","C"]', JSON.stringify(log));
  offB();
  ok('(A4) unregistering twice is harmless', m.registeredFlushCount() === 2, String(m.registeredFlushCount()));
  const f = () => log.push('S');
  const off1 = m.registerFlush(f); const off2 = m.registerFlush(f);   // StrictMode: mount, unmount, mount
  off1();
  log.length = 0; m.flushAll();
  ok('(A5) the same function registered twice is two independent entries: removing one leaves the other', log.filter((x) => x === 'S').length === 1, JSON.stringify(log));
  off2(); offA(); offC();
  ok('(A6) with nothing registered, flushAll is a no-op', (() => { m.flushAll(); return m.registeredFlushCount() === 0; })(), '');
}

// =============================================================================
// PART B — the belt, against the REAL upsert.
// =============================================================================
{
  const { mod: m, map } = await load();
  m.saveDraft('d-open', 'written while signed in');
  ok('(B1) CONTROL: with the flag unset, saveDraft writes (the belt is invisible to a normal writer)',
    m.getDraft('d-open')?.text === 'written while signed in' && m.countDirtyRecords() === 1, String(m.countDirtyRecords()));

  m.markSignedOutHere();
  ok('(B2) the flag is set in storage', map.get('wz.signedOutHere') === '1', '');
  m.saveDraft('d-late', 'a late write after the sign-out');
  ok('(B3) with the flag set, saveDraft is a NO-OP: no row, no new dirty record', m.getDraft('d-late') === null && m.countDirtyRecords() === 1, String(m.countDirtyRecords()));
  m.saveProject({ id: 'p-late', title: 'late', type: 'creative', storyPlanId: null, createdAt: 'x', updatedAt: 'x' });
  ok('(B4) and so is every other record upsert (a project here)', m.getProjects().every((p) => p.id !== 'p-late') && m.countDirtyRecords() === 1, '');

  m.applyRemoteRecords({ drafts: [{ id: 'd-pulled', text: 'pulled', updatedAt: '2030-01-01T00:00:00.000Z' }] });
  ok('(B5) the belt does not touch PULLED records — those are the sync generation guard\'s job, not this one\'s',
    m.getDraft('d-pulled')?.text === 'pulled', '');

  m.clearSignedOutHere();
  m.saveDraft('d-after', 'written after signing back in');
  ok('(B6) clearing the flag (a sign-in) lifts the belt: writes work again', m.getDraft('d-after')?.text === 'written after signing back in', '');
}

// =============================================================================
// PART C — THE TWO FAILURES, end to end, with the REAL registry + persistence + attemptSignOut.
// A fake editor holds typed text in memory, exactly as the real ones do, and flushes through saveDraft.
// =============================================================================
function makeEditor(m, id) {
  const ed = { pending: '', saved: '', unmounted: false };
  ed.flush = () => { if (ed.pending !== ed.saved) { m.saveDraft(id, ed.pending); ed.saved = ed.pending; } };
  ed.unregister = m.registerFlush(ed.flush);
  // The real editors' unmount cleanup: flush once more, AFTER whatever the sign-out already did.
  ed.unmount = () => { ed.unregister(); ed.flush(); ed.unmounted = true; };
  return ed;
}
{
  // C1 — THE LOSS. The writer typed, then pressed Sign out inside the 2 s debounce.
  const { mod: m } = await load();
  const ed = makeEditor(m, 'd1');
  ed.pending = 'the last two seconds of typing';
  const withoutFlush = await m.attemptSignOut(() => Promise.resolve(), m.countDirtyRecords, 50);
  ok('(C1) THE LOSS, reproduced: with no flush first, the unsaved check sees NOTHING and would sign out (the typing is lost)',
    withoutFlush.kind === 'clear', JSON.stringify(withoutFlush));
}
{
  // C2 — THE FIX. flushAll first, then decide.
  const { mod: m } = await load();
  const ed = makeEditor(m, 'd1');
  ed.pending = 'the last two seconds of typing';
  m.flushAll();
  const decision = await m.attemptSignOut(() => Promise.resolve(), m.countDirtyRecords, 50);
  ok('(C2) flush, THEN decide: the pending text is now a dirty record, so the sign-out is BLOCKED with a count of 1',
    decision.kind === 'blocked' && decision.count === 1 && m.getDraft('d1')?.text === 'the last two seconds of typing', JSON.stringify(decision));
}
{
  // C3 — THE FORCE PATH. flushAll, wipe, then the editor unmounts: nothing is left to write.
  const { mod: m } = await load();
  const ed = makeEditor(m, 'd1');
  ed.pending = 'unsaved words';
  m.flushAll();                    // handleLogout: flushAll runs FIRST on both paths
  m.markSignedOutHere();           // ...then, once the sign-out completes, the flag
  m.resetLocalData();              // ...and the wipe
  ed.unmount();                    // the router reacts to the hash change LATER: the unmount flush runs after the wipe
  ok('(C3) after flush, wipe, unmount: the wiped device holds no draft and no dirty record (the unmount had nothing left to write)',
    m.getDraft('d1') === null && m.countDirtyRecords() === 0, String(m.countDirtyRecords()));
}
{
  // C4 — THE RESURRECTION, reproduced with BOTH protections removed: no flushAll, no belt.
  const { mod: m } = await load({ 'store/persistence/core.ts': swap('  if (isSignedOutHere()) return;\n', '') });
  const ed = makeEditor(m, 'd1');
  ed.pending = 'typed just before the sign-out';
  m.markSignedOutHere();
  m.resetLocalData();
  ed.unmount();
  ok('(C4) THE RESURRECTION, reproduced: with neither the flush nor the belt, the unmount recreates the draft in the wiped cache, DIRTY (the next account would push it)',
    m.getDraft('d1')?.text === 'typed just before the sign-out' && m.countDirtyRecords() === 1, String(m.countDirtyRecords()));
}
{
  // C5 — the belt ALONE (no flushAll) still stops the resurrection.
  const { mod: m } = await load();
  const ed = makeEditor(m, 'd1');
  ed.pending = 'typed just before the sign-out';
  m.markSignedOutHere();
  m.resetLocalData();
  ed.unmount();
  ok('(C5) THE BELT ALONE (no flush) stops the resurrection: the late unmount write is refused, no row, nothing dirty',
    m.getDraft('d1') === null && m.countDirtyRecords() === 0, String(m.countDirtyRecords()));
}

// =============================================================================
// PART D — the wiring, in source.
// =============================================================================
{
  const app = read('App.tsx');
  const hs = app.indexOf('const handleLogout');
  const body = app.slice(hs, app.indexOf('  // CD2 S3', hs));
  // ---- PARKED - SUPERSEDED (Dec 3, Fable 9:02 pm: a screenplay keeps its own save, which the editors' list does not hold, so sign-out wiped its last
  // words). Sign-out now calls saveHerWords(), the boundary's save. The two rows, verbatim and no longer run; the successors follow:
  //
  // const flushAt = body.indexOf('flushAll();');
  // const forceIf = body.indexOf('if (force !== true)');
  // ok('(D1) handleLogout calls flushAll() BEFORE the force check, so it runs on BOTH the normal and the force path',
  //   flushAt > 0 && forceIf > 0 && flushAt < forceIf, JSON.stringify({ flushAt, forceIf }));
  // ok('(D2) and before the unsaved decision, the server logout, the flag and the wipe',
  //   flushAt < body.indexOf('attemptSignOut(') && flushAt < body.indexOf('endServerSession(apiLogout)') && flushAt < body.indexOf('markSignedOutHere()') && flushAt < body.indexOf('resetLocalData()'), '');
  const flushAt = body.indexOf('saveHerWords();');
  const forceIf = body.indexOf('if (force !== true)');
  ok('(D1) [signout-script successor] handleLogout calls saveHerWords() BEFORE the force check, so it runs on BOTH the normal and the force path',
    flushAt > 0 && forceIf > 0 && flushAt < forceIf, JSON.stringify({ flushAt, forceIf }));
  // SUPERSEDED (TRUST piece D: the wipe names who is leaving) - by the successor right below. Parked, not deleted; kept verbatim, `if (false)` keeps it out of the verdict.
  // if (false) ok('(D2) [signout-script successor] and before the unsaved decision, the server logout, the flag and the wipe',
  //   flushAt > 0 && flushAt < body.indexOf('attemptSignOut(') && flushAt < body.indexOf('endServerSession(apiLogout)') && flushAt < body.indexOf('markSignedOutHere()') && flushAt < body.indexOf('resetLocalData()'), '');
  ok('(D2) [piece D successor] and before the unsaved decision, the server logout, the flag and the wipe (which now names who is leaving)',
    flushAt > 0 && flushAt < body.indexOf('attemptSignOut(') && flushAt < body.indexOf('endServerSession(apiLogout)') && flushAt < body.indexOf('markSignedOutHere()') && flushAt < body.indexOf('resetLocalData('), '');
  // that save is the editors' list, then the open screenplays, then the write to storage
  const saves = (t) => { const i = t.indexOf('flushAllSaying()'), j = t.indexOf('flushOpenScripts();'), k = t.indexOf('flushNow();'); return i > 0 && j > i && k > j; };
  const save = read('store/saveHerWords.ts');
  const saveBody = save.slice(save.indexOf('export function saveHerWords'));
  ok('(D5) saveHerWords runs every editor in the list, then the open screenplays, then writes to storage', saves(saveBody), '');
  ok('(D5m) MUTATION KILLED: without the screenplays\' save, D5\'s predicate goes red', !saves(saveBody.replace('flushOpenScripts();', '')), '');

  // ---- PARKED - RETIRED by #13 step 12a (Nick's dormant answers, Oct 29): QuickSprint and BeatWizard are deleted, so their two D3 rows
  // have no surface left to register a flush. The list, kept VERBATIM below and no longer run; the live successor follows: the same
  // list, each row checked only while its surface's file exists, plus D3-ALL - the registry's callers are exactly the listed surfaces that
  // exist (a count of registerFlush call sites, so a surface added later without a row here, or a row whose surface is gone, is red).
  //
  // const wired = [
  //   ['PageEditor', 'pages/PageEditor.tsx', /const unregisterFlush = registerFlush\(flush\);/],
  //   ['QuickSprint', 'pages/QuickSprint.tsx', /const unregisterFlush = registerFlush\(flushDraft\);/],
  //   ['BeatWizard', 'pages/BeatWizard.tsx', /const unregisterFlush = registerFlush\(flushNotes\);/],
  //   ['BoardEditor', 'components/BoardEditor.tsx', /const unregisterFlush = registerFlush\(\(\) => \{[\s\S]*?saveBoardBoxes\(id, boxesRef\.current\);/],
  // ];
  const wired = [
    ['PageEditor', 'pages/PageEditor.tsx', /const unregisterFlush = registerFlush\(flush\);/],
    ['QuickSprint', 'pages/QuickSprint.tsx', /const unregisterFlush = registerFlush\(flushDraft\);/],
    ['BeatWizard', 'pages/BeatWizard.tsx', /const unregisterFlush = registerFlush\(flushNotes\);/],
    ['BoardEditor', 'components/BoardEditor.tsx', /const unregisterFlush = registerFlush\(\(\) => \{[\s\S]*?saveBoardBoxes\(id, boxesRef\.current\);/],
  ].filter(([, rel]) => fs.existsSync(path.join(SRC, rel)));
  {
    const walk12a = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk12a(path.join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(d, e.name)] : []));
    const callSites = (texts) => texts.reduce((n, t) => n + (t.match(/=\s*registerFlush\(/g) || []).length, 0);
    const texts12a = walk12a(SRC).filter((f) => !f.endsWith(`flushRegistry.ts`)).map((f) => fs.readFileSync(f, 'utf8'));
    // SUPERSEDED (Nov 21, train G2 pair 44957322645: call sites 3, surfaces 2; §3b ARBOR item 2b, Fable Nov 21 12:10 am, cleared: "typed words at 600 ms,
    // on close, on unmount and on sign-out"): the split's Board (reorg/split/SplitBoard.tsx) holds a card's typed words for 600 ms and registers its OWN
    // sign-out flush for them, a third surface the registry must call. D3-ALL-B counts the listed surfaces plus the split's, and D3-SplitBoard reads the
    // split's registration and its cleanup. Both, verbatim:
    // ok(`(D3-ALL) [c13-12a successor] the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')})`,
    //   callSites(texts12a) === wired.length, `call sites ${callSites(texts12a)}, surfaces ${wired.length}`);
    // ok('(D3-ALL) [c13-12a successor mutant] a planted extra caller makes the count differ',
    //   callSites([...texts12a, 'const unregisterFlush = registerFlush(planted);']) !== wired.length, '');
    const SPLIT = 'reorg/split/SplitBoard.tsx';
    const extra = fs.existsSync(path.join(SRC, SPLIT)) ? 1 : 0;
    // SUPERSEDED (TUTOR-B, T4, Dec 10: call sites 4, surfaces 2 + split 1): one tag's Cards as a view (reorg/tags/TagView.tsx) holds a Card's typed words for 800 ms in its own editor and registers its OWN
    // sign-out flush for them. D3-ALL-C counts that one too, and D3-TagView reads its registration and cleanup. As it stood, verbatim:
    // ok(`(D3-ALL-B) the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')}) plus the split's Board (${extra})`,
    //   callSites(texts12a) === wired.length + extra, `call sites ${callSites(texts12a)}, surfaces ${wired.length} + split ${extra}`);
    const VIEW = 'reorg/tags/TagView.tsx';
    const viewSrc = fs.existsSync(path.join(SRC, VIEW)) ? read(VIEW).split('\r\n').join('\n') : '';
    const view = viewSrc ? 1 : 0;
    // SUCCESSOR (PRESETS-B, the World room, Dec 23; call sites 5, was surfaces 2 + split 1 + view 1): the room's opened Card (reorg/world/WorldRoom.tsx) holds a Card's typed words for 600 ms, as the split's does,
    // and registers its OWN sign-out flush for them. D3-ALL-D counts it, and D3-World reads its registration and cleanup. As it stood, verbatim:
    //> ok(`(D3-ALL-C) the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')}) plus the split's Board (${extra}) and the tag view's editor (${view})`,
    //> callSites(texts12a) === wired.length + extra + view, `call sites ${callSites(texts12a)}, surfaces ${wired.length} + split ${extra} + view ${view}`);
    //> if (view) ok('(D3-TagView) the tag view\'s editor registers its save and takes it back, saving, when it closes',
    //> /const unregister = registerFlush\(save\);\s*\n\s*return \(\) => \{ unregister\(\);[^\n]*save\(\); flushNow\(\); \};/.test(viewSrc), '');
    //> ok('(D3-ALL-C) mutant: a planted extra caller makes the count differ',
    //> callSites([...texts12a, 'const unregisterFlush = registerFlush(planted);']) !== wired.length + extra + view, '');
    const WORLD = 'reorg/world/WorldRoom.tsx';
    const worldSrc = fs.existsSync(path.join(SRC, WORLD)) ? read(WORLD).split('\r\n').join('\n') : '';
    const world = worldSrc ? 1 : 0;
    // SUCCESSOR (VISUAL-B, the Character screen, Dec 24; call sites 6, was surfaces 2 + split 1 + view 1 + world 1): a person's own screen (reorg/character/CharacterScreen.tsx) holds her typed name and words for 600 ms,
    // as the World room's Card does, and registers its OWN sign-out flush for them. D3-ALL-E counts it, and D3-Who reads its registration and cleanup. As it stood, verbatim:
    //> ok(`(D3-ALL-D) the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')}) plus the split's Board (${extra}), the tag view's editor (${view}) and the World room's Card (${world})`,
    //> callSites(texts12a) === wired.length + extra + view + world, `call sites ${callSites(texts12a)}, surfaces ${wired.length} + split ${extra} + view ${view} + world ${world}`);
    //> ok('(D3-ALL-D) mutant: a planted extra caller makes the count differ',
    //> callSites([...texts12a, 'const unregisterFlush = registerFlush(planted);']) !== wired.length + extra + view + world, '');
    const WHO = 'reorg/character/CharacterScreen.tsx';
    const whoSrc = fs.existsSync(path.join(SRC, WHO)) ? read(WHO).split('\r\n').join('\n') : '';
    const who = whoSrc ? 1 : 0;
    // SUCCESSOR (FIX, Jan 2; call sites 7, was 6): the Character screen’s picture doors (reorg/character/pictureDoors.tsx) keep the drawing she is on and register their OWN flush for it. The old lines:
    //> ok(`(D3-ALL-E) the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')}) plus the split's Board (${extra}), the tag view's editor (${view}), the World room's Card (${world}) and the Character screen (${who})`,
    //> callSites(texts12a) === wired.length + extra + view + world + who, `call sites ${callSites(texts12a)}, surfaces ${wired.length} + split ${extra} + view ${view} + world ${world} + who ${who}`);
    //> ok('(D3-ALL-E) mutant: a planted extra caller makes the count differ',
    //> callSites([...texts12a, 'const unregisterFlush = registerFlush(planted);']) !== wired.length + extra + view + world + who, '');
    const DOORS = 'reorg/character/pictureDoors.tsx';
    const doorsSrc = fs.existsSync(path.join(SRC, DOORS)) ? read(DOORS).split('\r\n').join('\n') : '';
    const doors = doorsSrc ? 1 : 0;
    ok(`(D3-ALL-F) the flush registry's callers are exactly the ${wired.length} listed surfaces that exist (${wired.map(([n]) => n).join(', ')}) plus the split's Board (${extra}), the tag view's editor (${view}), the World room's Card (${world}) the Character screen (${who}) and its picture doors (${doors})`,
      callSites(texts12a) === wired.length + extra + view + world + who + doors, `call sites ${callSites(texts12a)}, surfaces ${wired.length} + split ${extra} + view ${view} + world ${world} + who ${who} + doors ${doors}`);
    ok('(D3-ALL-F) mutant: a planted extra caller makes the count differ',
      callSites([...texts12a, 'const unregisterFlush = registerFlush(planted);']) !== wired.length + extra + view + world + who + doors, '');
    if (doors) ok('(D3-Doors) the picture doors register the drawing’s save and take it back, saving, when they close',
      /const off = registerFlush\(now\);\s*return \(\) => \{ document\.removeEventListener\('visibilitychange', hide, true\); off\(\); saveRef\.current\(\); \};/.test(doorsSrc), '');
    if (who) ok('(D3-Who) the Character screen registers its flush and takes it back, flushing, when she leaves',
      /const unregister = registerFlush\(\(\) => flushRef\.current\(\)\); return \(\) => \{ unregister\(\); flushRef\.current\(\); \};/.test(whoSrc), '');
    // SUCCESSOR (FIX, Jan 1: L137, the tag view opens a note in the note's window, and NoteAway registers its save). The old line:
    //> if (view) ok('(D3-TagView) the tag view\'s editor registers its save and takes it back, saving, when it closes',
    if (view) ok('(D3-TagView) the tag view opens a note in its window, whose host registers its save and takes it back, saving, when it closes',
      //> /const unregister = registerFlush\(save\);\s*\n\s*return \(\) => \{ unregister\(\);[^\n]*save\(\); flushNow\(\); \};/.test(viewSrc), '');
      /<NoteAway\b/.test(viewSrc) && /const off = registerFlush\(save\);\s*\n\s*return \(\) => \{ off\(\);[^\n]*save\(\); flushNow\(\); \};/.test(read('components/board/NoteAway.tsx').split('\r\n').join('\n')), '');
    if (world) ok('(D3-World) the World room\'s Card registers its flush and takes it back, flushing, when the room closes',
      /const unregister = registerFlush\(\(\) => flushRef\.current\(\)\);\s*\n\s*return \(\) => \{ unregister\(\); flushRef\.current\(\); \};/.test(worldSrc), '');
    if (extra) {
      const sb = read(SPLIT);
      ok('(D3-SplitBoard) the split\'s Board registers its flush, unregisters it in the same effect\'s cleanup, and imports the registry',
        /const unregister = registerFlush\(\(\) => flushRef\.current\(\)\);/.test(sb) && /return \(\) => \{[^}]*unregister\(\);/.test(sb) && /import \{ registerFlush \} from '\.\.\/\.\.\/store\/flushRegistry';/.test(sb), '');
    }
  }
  for (const [name, rel, re] of wired) {
    const src = read(rel);
    ok(`(D3-${name}) registers its flush, unregisters it in the same effect's cleanup, and imports the registry`,
      re.test(src) && /unregisterFlush\(\);\s*document\.removeEventListener/.test(src) && /import \{ registerFlush \} from '\.\.\/store\/flushRegistry';/.test(src), '');
  }
  const persist = read('store/persistence.ts');
  const upsertAt = persist.indexOf('function upsert<');
  const beltAt = persist.indexOf('if (isSignedOutHere()) return;', upsertAt);
  // PARKED, verbatim: const stampAt = persist.indexOf('record.updatedAt = new Date().toISOString();', upsertAt);
  // SUCCESSOR (FIX, Dec 24; Fable's later-than-its-copy line): her change is stamped later than the copy it started from, so the stamp is no longer the bare clock. The belt still stands before the first stamp.
  const stampAt = persist.indexOf('record.updatedAt = ', upsertAt);
  ok('(D4) the belt is the first thing upsert does — before it stamps, replaces, marks dirty or schedules anything',
    upsertAt > 0 && beltAt > upsertAt && beltAt < stampAt, JSON.stringify({ upsertAt, beltAt, stampAt }));
}

// =============================================================================
// PART E — the sheet's palette. The shared form classes read --wz-* tokens defined only under .wz-home; the sheet is outside it.
// =============================================================================
{
  const css = read('index.css').replace(/\r\n?/g, '\n');
  const tokensOf = (block) => Object.fromEntries([...block.matchAll(/(--wz-[a-z-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
  const blockAfter = (selectorStart) => { const i = css.indexOf(selectorStart); return i < 0 ? '' : css.slice(i, css.indexOf('}', i)); };
  const home = tokensOf(blockAfter('.wz-home {'));
  const sheet = tokensOf(blockAfter('.wz-logout-sheet {\n  --wz-ground'));
  const names = ['--wz-ground', '--wz-lift', '--wz-ink', '--wz-ink-dim', '--wz-whisper', '--wz-orange', '--wz-orange-line', '--wz-hint', '--wz-ui', '--wz-text'];
  ok('(E1) the logout sheet defines every home palette token the shared form classes read',
    names.every((n) => n in sheet), JSON.stringify(names.filter((n) => !(n in sheet))));
  ok('(E2) and each has EXACTLY the value .wz-home gives it (they cannot drift apart)',
    names.every((n) => home[n] !== undefined && home[n] === sheet[n]), JSON.stringify(names.filter((n) => home[n] !== sheet[n]).map((n) => [n, home[n], sheet[n]])));
  // MUTATION: change one value; E2's predicate must go red.
  const mutated = tokensOf(blockAfter('.wz-logout-sheet {\n  --wz-ground').replace('--wz-orange:#ff9800', '--wz-orange:#ff0000'));
  ok('(E3) MUTATION KILLED: with one token changed, E2\'s predicate goes red', !names.every((n) => home[n] === mutated[n]), '');
}

// =============================================================================
// PART F — the capture's logout frames (Batch 10's ship gate), pinned in source. The capture itself needs a box turn.
// =============================================================================
{
  const cap = fs.readFileSync(path.join(DESKTOP, 'scripts', 'captures', 'arrival-signin-capture.mjs'), 'utf8').replace(/\r\n?/g, '\n');
  ok('(F1) the capture takes all three: the sheet\'s first step, its confirm step, and a page with "Signing out…"',
    /save\(app, vp\.name, theme\.name, 'logout-sheet'\)/.test(cap) && /save\(app, vp\.name, theme\.name, 'logout-confirm'\)/.test(cap) && /save\(app, vp\.name, theme\.name, 'signing-out'\)/.test(cap), '');
  ok('(F2) sync is stubbed in the page, failing so a record stays unsaved, and stalling once __stall is set so the push is still waiting',
    /String\(u\)\.includes\('\/api\/sync'\)/.test(cap) && /window\.__stall \? new Promise\(\(\) => \{\}\) : Promise\.reject/.test(cap), '');
  ok('(F3) the phase boots AUTHED (a session to sign out of) and puts WS_ANON back before the signed-out frame',
    /process\.env\.WS_ANON = '0';/.test(cap) && cap.indexOf("process.env.WS_ANON = '1';") > cap.indexOf("'signing-out'") && cap.indexOf("process.env.WS_ANON = '1';") < cap.indexOf("// signedout —"), '');
  ok('(F4) each frame waits for its own settled state before it is shot: focus on "Stay signed in"; the confirm element; a disabled "Signing out…" button',
    /screen === 'logout-sheet'/.test(cap) && /Stay signed in/.test(cap) && /screen === 'logout-confirm'/.test(cap) && /wz-logout-confirm/.test(cap)
      && /screen === 'signing-out'/.test(cap) && /b\.textContent === 'Signing out…' && b\.disabled/.test(cap), '');
  // ARCHIVED PARK (#13 step 14): archive/logout-flush.mjs.parked.md record 1
  ok('(F5) [word-diet successor] the second step is reached by the real button ("Sign out and lose"), and the sheet is dismissed with Esc ("Stay signed in")',
    /await app\.click\('Sign out and lose'\)/.test(cap) && /await app\.key\('Escape'\)/.test(cap), '');
  ok('(F6) the theme is re-applied after the reload, so the light frames are really light',
    (cap.match(/await app\.evalJs\(theme\.setup\);/g) || []).length >= 2, String((cap.match(/await app\.evalJs\(theme\.setup\);/g) || []).length));
  ok('(F7) every frame, these included, goes through the same settle-then-email-check in save()',
    cap.indexOf('const state = await settle(app, screen);') > 0 && cap.indexOf('capture refused:') > cap.indexOf('const state = await settle(app, screen);'), '');
  // The capture used to fail in about 3 of 7 runs: the page re-applies its caret (applyCaret, which focuses the editor)
  // several times in the ~600 ms after it mounts, and a sheet opened inside that window loses its focus to the editor.
  const quietAt = cap.indexOf("performance.now() - (window.__focusLog.length ? window.__focusLog[window.__focusLog.length - 1].t : 0) > 800");
  ok('(F8) the capture waits for the page\'s caret restore to go quiet (no focus() call for 800 ms) BEFORE it writes the unsaved page and presses Sign Out',
    quietAt > 0 && quietAt < cap.indexOf('window.wrizoCreateJournalPage(') && quietAt < cap.indexOf("await app.click('Sign Out')"), String(quietAt));
  // ---- PARKED - SUPERSEDED by #13 step 12a: QuickSprint (/sprint) is deleted, so the logout phase of the capture signs out from the Desk
  // (arrival-signin-capture.mjs says why). Kept VERBATIM and no longer run; the successor and its mutant follow: the same claim, read
  // against the line that now takes the capture to its surface.
  // ok('(F9) the focus trace that found it is kept: installed before the page loads, and reported (with the last focus() calls and their stacks) when a frame\'s focus is not where the sheet put it',
  //   /HTMLElement\.prototype\.focus = function/.test(cap) && cap.indexOf('await app.evalJs(FOCUS_TRACE)') < cap.indexOf("await app.goto('/sprint')") && /FOCUS TRACE \(last 8 focus\(\) calls\)/.test(cap), '');
  const f9 = (c) => /HTMLElement\.prototype\.focus = function/.test(c) && c.indexOf('await app.evalJs(FOCUS_TRACE)') > 0
    && c.indexOf('await app.evalJs(FOCUS_TRACE)') < c.indexOf("await app.waitFor(`!!document.querySelector('.wz-arrival')`, { label: 'the Desk to sign out from' })") && /FOCUS TRACE \(last 8 focus\(\) calls\)/.test(c);
  ok('(F9) [c13-12a successor] the focus trace that found it is kept: installed before the capture reaches the surface it signs out from (the Desk now), and reported when a frame\'s focus is not where the sheet put it',
    f9(cap), '');
  ok('(F9) [c13-12a successor mutant] the reader is red when the trace is installed after the surface is reached, and when the trace\'s report is gone',
    !f9(cap.replace('await app.evalJs(FOCUS_TRACE);', '').replace("{ label: 'the Desk to sign out from' });", "{ label: 'the Desk to sign out from' }); await app.evalJs(FOCUS_TRACE);"))
      && !f9(cap.replace('FOCUS TRACE (last 8 focus() calls)', 'gone')), '');
}

// =============================================================================
// MUTATIONS — each protection removed in turn; the proof must notice.
// =============================================================================
{
  // M1: the belt removed from upsert. B3 must go red (the late write lands).
  const { mod: m } = await load({ 'store/persistence/core.ts': swap('  if (isSignedOutHere()) return;\n', '') });
  m.markSignedOutHere();
  m.saveDraft('d-late', 'late');
  ok('(M1) MUTATION KILLED: with the belt removed, B3\'s predicate goes red (the late write lands)', m.getDraft('d-late')?.text === 'late', '');

  // M2: the registry's flushAll does nothing. C2 must go red (the pending text is never counted).
  const { mod: m2 } = await load({ 'store/flushRegistry.ts': swap('    try { entry.fn(); } catch { /* the editor\'s own flush failed; the rest still run */ }\n', '') });
  const ed = makeEditor(m2, 'd1');
  ed.pending = 'typed';
  m2.flushAll();
  const decision = await m2.attemptSignOut(() => Promise.resolve(), m2.countDirtyRecords, 50);
  ok('(M2) MUTATION KILLED: with flushAll made a no-op, C2\'s predicate goes red (the sign-out would clear past the pending text)',
    decision.kind === 'clear', JSON.stringify(decision));

  // ---- PARKED - SUPERSEDED with D1 (Dec 3): the call it takes out is saveHerWords() now. Verbatim and no longer run; the successor follows:
  //
  // // M3: handleLogout without the flushAll call. D1 must go red.
  // const app = read('App.tsx');
  // const mutated = app.replace('      flushAll();\n', '').replace('      flushAll();\r\n', '');
  // ok('(M3) MUTATION KILLED: without the flushAll() call in handleLogout, D1\'s predicate goes red',
  //   mutated !== app && !/flushAll\(\);/.test(mutated.slice(mutated.indexOf('const handleLogout'), mutated.indexOf('  // CD2 S3', mutated.indexOf('const handleLogout')))), '');
  // M3 [signout-script successor]: handleLogout without the saveHerWords call. D1 must go red.
  const app = read('App.tsx');
  const mutated = app.replace('      saveHerWords();\n', '').replace('      saveHerWords();\r\n', '');
  ok('(M3) [signout-script successor] MUTATION KILLED: without the saveHerWords() call in handleLogout, D1\'s predicate goes red',
    mutated !== app && !/saveHerWords\(\);/.test(mutated.slice(mutated.indexOf('const handleLogout'), mutated.indexOf('  // CD2 S3', mutated.indexOf('const handleLogout')))), '');
}

// eslint-disable-next-line no-console
console.log(JSON.stringify(checks, null, 2));
const pass = checks.every((c) => c.pass);
// eslint-disable-next-line no-console
console.log(pass
  ? `\nLOGOUT-FLUSH VERIFY: PASS (${checks.length} checks) — live walk not run (box turn)`
  : `\nLOGOUT-FLUSH VERIFY: FAIL — ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
