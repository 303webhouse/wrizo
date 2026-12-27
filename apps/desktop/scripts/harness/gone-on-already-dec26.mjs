// SHE IS NOT SENT ON TWICE (Fable, Dec 26; found on a busy machine by session-story-live WRITTEN and BACK). Whoever throws away the Page she is on may take her somewhere first (the Undo of a Page made from her
// notes goes back to the notes, then throws the Page away). Where the app has not yet drawn the new place, the old Page is still on screen when it goes, and it sent her on once more: to whichever Page of the
// Project was changed last. Read at 1366 x 768.
//
//   G1  the address goes to her notes and, before the app has drawn them, the Page she was on is thrown away: she ends at her notes
//   G2  no line says that the Page is in the Trash (she was not on it any more)
//   G3  a Page thrown away while she stays on it still sends her to the Page of the same Project changed last, with the line
//
// Run (from apps/desktop, or Actions): node scripts/harness/gone-on-already-dec26.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + JSON.stringify(detail).slice(0, 500))); };
const EXPECTED = 3;

try {
  await withHarness(async (app) => {
    const js = (e) => app.evalJs(e);
    const where = () => js("({ at: location.hash, line: document.querySelector('[data-page-trashed-said]')?.textContent?.trim() ?? null })");
    const settle = async (t = 1400) => { await sleep(t); return where(); };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', 'machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoCreateDrawer === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 });
    await js(`(() => { const W = window; W.wrizoTheme.set('machina'); const drawer = W.wrizoCreateDrawer('Harbor');
      const mk = (id, title, text, at) => { const p = W.wrizoCreateProject(title, 'academic'); W.wrizoSetProjectDrawer(p.id, drawer.id); W.wrizoCreateJournalPage({ id, projectId: p.id, origin: 'project', source: 'page', text, createdAt: at, updatedAt: at }); };
      mk('g-notes', 'Notes', 'What I heard at the harbor.', '2026-04-01T00:00:00.000Z'); mk('g-other', 'The Lamp', 'The lamp stayed lit.', '2026-04-02T00:00:00.000Z');
      mk('g-made', 'Chapter One', 'A Page made from her notes.', '2026-04-03T00:00:00.000Z'); mk('g-made2', 'Chapter Two', 'A second one.', '2026-04-04T00:00:00.000Z'); W.wrizoFlushNow(); return true; })()`);
    await app.reload();
    await app.waitFor("typeof window.wrizoPatchEntry === 'function' && !!window.wrizoCreateJournalPage", { label: 'the app', timeout: 30000 });
    const open = async (id) => { await js(`location.hash = '#/page/${id}'; null`); await app.waitFor(`location.hash.includes('/page/${id}') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')`, { label: `the Page ${id}` }); await sleep(1500); };
    const gone = (id) => `window.wrizoPatchEntry('${id}', { deletedAt: new Date().toISOString() })`;

    await open('g-made');
    await js(`location.hash = '#/page/g-notes'; ${gone('g-made')}; null`);
    const a = await settle();
    ok('G1 thrown away after she has been taken to her notes: she ends at her notes', a.at === '#/page/g-notes', a);
    ok('G2 no line says it is in the Trash', a.line === null, a);

    await open('g-made2');
    await js(`${gone('g-made2')}; null`);
    const b = await settle();
    ok('G3 thrown away while she stays on it: she is on another Page of the Project, with the line', !b.at.includes('g-made2') && /#\/(page\/|shelf)/.test(b.at) && !!b.line, b);
  });
} catch (e) { ok('the run ended', false, String(e)); }
const failed = checks.filter((c) => !c).length + Math.max(0, EXPECTED - checks.length);
console.log(`GONE-ON-ALREADY-DEC26 VERIFY: ${failed ? 'FAIL' : 'PASS'} - ${checks.filter(Boolean).length} of ${EXPECTED}`);
process.exit(failed ? 1 : 0);
