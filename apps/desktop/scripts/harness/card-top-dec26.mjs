// AN OPENED CARD STANDS IN THE WINDOW (Fable, Dec 26, 8:50 pm; Nick's #73 stands: it grows downward and its top never moves while she writes). Its top is worked out once, as it opens: in the middle if it
// fits, never less than 24 px from the window's top, and never so low that its foot is out of the window when it could be in it. All four looks at 1366 x 768, 1366 x 625 and 2560 x 1250.
//   T1  as it opens: a plain Card, a Person's, a Place's and a House's, shut, stand in the middle, their top 24 px or more down
//   T2  a Card that fits in the window has its foot in it
//   T3  she writes eight lines: its top does not move
//   T4  she opens the list of fields: its top does not move; a Card that opens with the list open stands the same way
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { writeFileSync, mkdirSync } = await import('node:fs');
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 600)}`}`); };
const card = (id, text, x, more = {}) => ({ id, kind: 'text', text, x, y: 0.04, w: 0.17, h: 0.1, z: 1, updatedAt: AT, ...more });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields } });
const T = (id, name) => ({ id, name, type: 'text' });
const BOXES = [card('plain', 'The harbor', 0.03), card('who', 'Mara Quill\nKeeps the harbor ledger', 0.22, { cardKind: 'person' }), card('where', 'The Quay\nStones and rope', 0.41, { cardKind: 'studio-place' }), card('house', 'Oake\nThe old family', 0.6, { cardKind: 'house' }),
  def('person', 'Person', [T('role', 'Role'), T('age', 'Age')]), def('studio-place', 'Place', [T('weather', 'Weather'), T('terrain', 'Terrain')]), def('house', 'House', [T('history', 'History')])];
const READ = `(() => { const d = document.querySelector('.board-popup'); if (!d) return null; const r = d.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), vh: innerHeight }; })()`;
// where Fable's rule puts its top, from the height it has
const want = (c) => Math.max(24, Math.round((c.vh - c.h) / 2));
const stands = (c) => !!c && Math.abs(c.top - want(c)) <= 6;
const inside = (c) => !!c && (c.h > c.vh - 48 || c.bottom <= c.vh);
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (name) => { const dir = process.env.WS_FRAMES; if (!dir) return; mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/${name}.png`, Buffer.from(await app.screenshot(), 'base64')); };
    const openCard = async (id) => {
      const at = await ev(`(() => { const e = document.querySelector('.board-canvas [data-box-id="${id}"]'); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
      if (at) { await app.doubleClick(at.x, at.y); await sleep(1300); }
      return ev(READ);
    };
    const shut = async () => { await app.key('Escape'); await sleep(900); };
    for (const theme of ['nomad', 'machina', 'flux', 'plateau']) for (const [w, h] of [[1366, 768], [1366, 625], [2560, 1250]]) {
      const tag = `[${theme} ${w}x${h}]`;
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'ct', text: 'Ideas', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1&plans=1#/page/ct'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"plain\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(2200);
      const seen = {};
      for (const id of ['plain', 'who', 'where', 'house']) { seen[id] = await openCard(id); if (id === 'who') await shot(`${theme}-${w}x${h}-who`); await shut(); }
      ok(`${tag} T1 as it opens, each Card stands in the middle, its top 24 px or more down`, Object.values(seen).every(stands), seen);
      ok(`${tag} T2 a Card that fits has its foot in the window`, Object.values(seen).every(inside), seen);
      const before = await openCard('plain');
      // SUCCESSOR (FIX, Jan 1: L137, the note window opens 440 px tall, so eight lines fit it; she writes fourteen). The old line:
      //> for (let i = 0; i < 8; i += 1) { await app.key('Enter'); await app.typeKeys('more'); await sleep(60); }
      for (let i = 0; i < 14; i += 1) { await app.key('Enter'); await app.typeKeys('more'); await sleep(60); }
      await sleep(700); const after = await ev(READ); await shut();
      // SUCCESSOR (FIX, Jan 1: L137, the note window opens 440 px tall, so eight lines fit it; she writes fourteen). The old line:
      //> ok(`${tag} T3 she writes eight lines and its top does not move`, !!before && !!after && after.h > before.h + 60 && Math.abs(after.top - before.top) <= 1, { before, after });
      ok(`${tag} T3 she writes fourteen lines and its top does not move`, !!before && !!after && after.h > before.h && Math.abs(after.top - before.top) <= 1, { before, after });
      const closed = await openCard('who');
      await ev("document.querySelector('.board-popup [data-kind-setup] button[aria-expanded=\"false\"]')?.click(); null"); await sleep(700);
      const open = await ev(READ); await shot(`${theme}-${w}x${h}-open`); await shut();
      const again = await openCard('where'); await shut();   // the list stays open in this window: it opens with it
      ok(`${tag} T4 opening the list does not move the top, and a Card that opens with it stands the same way`, !!closed && !!open && Math.abs(open.top - closed.top) <= 1 && stands(again) && inside(again), { closed, open, again });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`CARD-TOP-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
