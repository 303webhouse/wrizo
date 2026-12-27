// IN NOMAD AN OPENED CARD KEEPS THE ROOM ITS KIND ASKS (VISUAL-B, Dec 26). Nomad's dress had set every opened Card to a plain Card's width, so a Card with a list of fields was crushed to 46 px of her words,
// and a picture's Card was 520 px. Measured against Machina at 1366 and 2560:
//   N1  a Person's Card with its list is as wide as Machina's, and her words have room
//   N2  a picture's Card is as wide as Machina's
//   N3  a plain Card keeps Nomad's own width (520 px, 660 at 2560)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 500)}`}`); };
const card = (id, text, x, more = {}) => ({ id, kind: 'text', text, x, y: 0.05, w: 0.2, h: 0.14, z: 1, updatedAt: AT, ...more });
const BOXES = [card('plain', 'The harbor', 0.04), card('who', 'Mara Quill\nKeeps the harbor ledger', 0.28, { cardKind: 'person' }), card('pic', 'A photo of the quay', 0.52, { file: 'file:none' }),
  { id: 'kind-person', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id: 'person', name: 'Person', fields: [{ id: 'role', name: 'Role', type: 'text' }] } }];
const READ = "(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const w = (e) => (e ? Math.round(e.getBoundingClientRect().width) : null); return { box: w(d), words: w(d.querySelector('.board-popup-editor')), list: w(d.querySelector('.wz-cf-panel')) }; })()";
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const seen = {};
    for (const theme of ['machina', 'nomad']) for (const [w, h] of [[1366, 768], [2560, 1250]]) {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'nw', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/nw'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"who\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2200);
      for (const id of ['plain', 'who', 'pic']) {
        const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
        if (at) { await app.doubleClick(at.x, at.y); await sleep(1100); }
        // where the list stands behind its press, she opens it
        await ev("document.querySelector('.board-popup [data-kind-setup] button[aria-expanded=\"false\"]')?.click(); null"); await sleep(500);
        seen[`${theme} ${w} ${id}`] = await ev(READ);
        await app.key('Escape'); await sleep(900);
      }
    }
    for (const w of [1366, 2560]) {
      const m = seen[`machina ${w} who`], n = seen[`nomad ${w} who`];
      ok(`N1 [${w}] in Nomad a Person's Card with its list is as wide as Machina's, and her words have room`, !!m && !!n && !!n.list && Math.abs(n.box - m.box) <= 4 && n.words >= 300, { m, n });
      const mp = seen[`machina ${w} pic`], np = seen[`nomad ${w} pic`];
      ok(`N2 [${w}] in Nomad a picture's Card is as wide as Machina's`, !!mp && !!np && mp.box >= 1000 && Math.abs(np.box - mp.box) <= 4, { mp, np });
      const p = seen[`nomad ${w} plain`];
      ok(`N3 [${w}] a plain Card keeps Nomad's own width`, !!p && Math.abs(p.box - (w >= 2560 ? 660 : 520)) <= 4, p);
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`NOMAD-CARD-WIDTH-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
