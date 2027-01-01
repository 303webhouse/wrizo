// A NEW CARD TAKES HER DOUBLE CLICK (Fable, Dec 26, from the walk of L127). One press on an empty Board makes a Card and opens it; who presses twice pressed a second time on what lay there by then. On Kind the words she typed next went nowhere, on Write This a Page
// was begun, on the ground the Card was shut at once. The second press belongs to the first. Machina and Nomad at 1366.
//   DP1  twice on the place where Kind will lie: her words are in the Card
//   DP2  twice where Write This will lie: the same, and no Page is begun
//   DP3  twice on the Board outside the opened Card: it stays open, her words are in it
//   DP4  Escape: the Card stands on the Board with those words
//   DP5  (control) one press, a breath, one press on the ground: the Card is shut as before; Kind takes a press as before
// Run: node scripts/harness/second-press-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let count = 0, fails = 0;
const ok = (name, pass, detail) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${JSON.stringify(detail).slice(0, 600)}]`}`); };
const AT = '2026-05-14T10:00:00.000Z';
const STATE = `(() => { const d = document.querySelector('.board-popup'), e = document.querySelector('.board-popup-editor'); return { open: !!e, words: e ? e.innerText.replace(/\\u200b/g, '').trim() : null, at: document.activeElement?.className?.toString().slice(0, 40) ?? '', cards: document.querySelectorAll('.board-canvas .board-box').length, hash: location.hash.slice(0, 12) }; })()`;
// SUCCESSOR (FIX, Jan 1: L137, a note's window has no Kind list; the name field stands where a press can be taken). The old line:
//> return { kind: mid(d?.querySelector('select')), write: mid(d?.querySelector('[data-card-write]')), ground: b ? { x: Math.round(Math.min(b.right + 60, c.right - 40)), y: Math.round(b.top + b.height / 2) } : null }; })()`;
const PLACES = `(() => { const mid = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
  const d = document.querySelector('.board-popup-editor')?.closest('[role=dialog]'), b = d?.getBoundingClientRect(), c = document.querySelector('.board-canvas').getBoundingClientRect();
  return { kind: mid(d?.querySelector('[data-note-name]')), write: mid(d?.querySelector('[data-card-write]')), ground: b ? { x: Math.round(Math.min(b.right + 60, c.right - 40)), y: Math.round(b.top + b.height / 2) } : null }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const theme of ['machina', 'nomad']) {
      const tag = `[${theme}]`; let n = 0;
      const board = async () => {
        n += 1; const id = `dp-${theme}-${n}`;
        await app.emulateDpr(1, 1366, 768); await app.goto('/');
        await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); null`);
        await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
        // PARKED (VISUAL-B, Dec 27; her words first and the Card in the window moved Kind up to where an EMPTY Board's starter doors lie, so the first press opened New instead of making a Card. The Board now holds one Card in a far corner: no starters, and one Card more in each count). As it stood:
        //> await ev(`window.wrizoTheme?.set('${theme}'); window.wrizoCreateJournalPage({ id: '${id}', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: [] }); window.wrizoFlushNow?.(); null`); await sleep(1500);
        await ev(`window.wrizoTheme?.set('${theme}'); window.wrizoCreateJournalPage({ id: '${id}', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: [{ id: 'far', kind: 'text', x: 0.02, y: 0.02, w: 0.12, h: 0.05, z: 1, text: 'Far', updatedAt: '${AT}' }] }); window.wrizoFlushNow?.(); null`); await sleep(1500);
        await ev(`history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-canvas')", { label: 'board', timeout: 25000 }); await sleep(1500);
      };
      app.quickHands(true);   // the double press itself is asked here
      const once = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); };
      // the second press as soon as the Card is there: a double click takes up to half a second
      const twice = async (p) => { await once(p); for (let i = 0; i < 16 && !(await ev("!!document.querySelector('.board-popup-editor')")); i += 1) await sleep(15); await once(p); await sleep(900); };
      // where things lie in the opened Card, read from one that was opened by a single press
      await board(); const c = await ev("(() => { const r = document.querySelector('.board-canvas').getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.5), y: Math.round(r.top + r.height * 0.7) }; })()");
      await once(c); await sleep(900); const at = await ev(PLACES), first = await ev(STATE);
      ok(`${tag} the parts of an opened Card are found`, !!at && !!at.kind && !!at.ground && first.open, { at, first });
      if (!at?.kind) continue;
      const cases = [['DP1', 'where Kind will lie', at.kind], ['DP2', 'where Write This will lie', at.write ?? at.kind], ['DP3', 'on the Board beside the opened Card', at.ground]];
      for (const [id, where, p] of cases) {
        await board(); await twice(p); const mid = await ev(STATE); await app.type('Salt on the stair'); await sleep(500); const got = await ev(STATE);
        //> ok(`${tag} ${id} twice ${where}: the Card is open and her words are in it`, mid.open && got.open && got.words === 'Salt on the stair' && got.cards === 1 && got.hash.startsWith('#/page/dp-'), { p, mid, got });
        ok(`${tag} ${id} twice ${where}: the Card is open and her words are in it`, mid.open && got.open && got.words === 'Salt on the stair' && got.cards === 2 && got.hash.startsWith('#/page/dp-'), { p, mid, got });
        //> if (id === 'DP1') { await app.key('Escape'); await sleep(1200); const after = await ev("[...document.querySelectorAll('.board-canvas .board-box')].map((e) => e.innerText.trim().split('\\n')[0])"); ok(`${tag} DP4 Escape: the Card stands on the Board with those words`, after.length === 1 && after[0] === 'Salt on the stair', after); }
        if (id === 'DP1') { await app.key('Escape'); await sleep(1200); const after = await ev("[...document.querySelectorAll('.board-canvas .board-box')].map((e) => e.innerText.trim().split('\\n')[0])"); ok(`${tag} DP4 Escape: the Card stands on the Board with those words`, after.length === 2 && after.includes('Salt on the stair'), after); }
      }
      await board(); await once(c); await sleep(900); await app.type('One'); await sleep(300); await once(at.ground); await sleep(900); const shut = await ev(STATE);
      await board(); await once(c); await sleep(900); await once(at.kind); await sleep(400); const kind = await ev("document.activeElement?.tagName");
      //> ok(`${tag} DP5 (control) one press, a breath, one press on the ground shuts the Card; Kind takes a press`, !shut.open && shut.cards === 1 && kind === 'SELECT', { shut, kind });
      // SUCCESSOR (FIX, Jan 1: L137, a note's window has no Kind list; the name field stands where a press can be taken). The old line:
      //> ok(`${tag} DP5 (control) one press, a breath, one press on the ground shuts the Card; Kind takes a press`, !shut.open && shut.cards === 2 && kind === 'SELECT', { shut, kind });
      ok(`${tag} DP5 (control) one press, a breath, one press on the ground shuts the Card; the name takes a press`, !shut.open && shut.cards === 2 && kind === 'TEXTAREA', { shut, kind });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`SECOND-PRESS-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
