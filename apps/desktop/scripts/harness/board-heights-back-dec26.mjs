// A CARD GROWN FOR A NARROW WINDOW COMES BACK (VISUAL-B, Dec 26; TRUST's find on board-larger-dec23 W3: in Flux a Card stood 289 px tall where it had stood 104, over the Card below). A Card grows to hold its
// words; that growth is the screen's, not hers, so when the window is wide again it goes back. All four looks, the window changed under an open Board, nothing reloaded.
//   H1  2560, 1366, 2560: every Card stands at its first height again, and none over the one below it
//   H2  at 1366 no Card cuts its words
//   H3  a Card she made taller keeps her height all the way
//   H4  her saved Board is not written by any of it
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-12-26T00:00:01.000Z';
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${J(got).slice(0, 500)}`}`); };
const card = (id, x, y, text, more = {}) => ({ id, kind: 'text', x, y, w: 0.17, h: 0.034, z: 1, text, updatedAt: AT, ...more });
const BOXES = [card('a1', 0.03, 0.03, 'The bell rings at low water and nobody owns up to it. Ask Mara who was on the wall that night, and who said they were.'),
  card('a2', 0.22, 0.03, 'Mara crosses before dawn. She counts the posts on the way out and again on the way home, and the second count is one short.'),
  card('c2', 0.22, 0.13, 'The second count.'), card('tall', 0.6, 0.03, 'Room left under it on purpose', { h: 0.14, sizedByHand: true })];
const READ = `(() => { const out = {}; for (const e of document.querySelectorAll('.board-canvas .board-box[data-box-id]')) { const t = e.querySelector('.board-text') ?? e; const r = e.getBoundingClientRect(); out[e.dataset.boxId] = { h: e.offsetHeight, top: Math.round(r.top), bottom: Math.round(r.bottom), cut: t.scrollHeight - t.clientHeight > 2 }; } return out; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    for (const theme of ['nomad', 'machina', 'flux', 'plateau']) {
      const tag = `[${theme}]`;
      await app.emulateDpr(1, 2560, 1250); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-tour','done'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'app', timeout: 25000 });
      await ev(`window.wrizoCreateJournalPage({ id: 'hb', text: 'Bell', pageType: 'board', source: 'page', origin: 'loose', createdAt: '${AT}', boxes: ${J(BOXES)} }); window.wrizoFlushNow(); true`);
      await ev("history.replaceState(null, '', '/?reorg=1#/page/hb'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.board-box[data-box-id=\"a2\"]')", { label: 'board', timeout: 25000 }).catch(() => {}); await sleep(3000);
      const stored = () => ev("window.wrizoFlushNow(); JSON.stringify((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'hb') || {}).boxes)");
      const before = await stored(), first = await ev(READ);
      await app.emulateDpr(1, 1366, 768); await sleep(3000);
      const narrow = await ev(READ);
      await app.emulateDpr(1, 2560, 1250); await sleep(3000);
      const back = await ev(READ), after = await stored();
      const ids = ['a1', 'a2', 'c2'];
      ok(`${tag} H1 wide again, every Card stands at its first height, and none over the one below`, ids.every((id) => first[id] && back[id] && Math.abs(back[id].h - first[id].h) <= 2) && back.a2.bottom <= back.c2.top + 1, { first: ids.map((i) => first[i]?.h), narrow: ids.map((i) => narrow[i]?.h), back: ids.map((i) => back[i]?.h) });
      ok(`${tag} H2 at 1366 no Card cuts its words`, ids.every((id) => narrow[id] && !narrow[id].cut), ids.map((i) => narrow[i]));
      const share = (r) => r.tall.h;
      ok(`${tag} H3 a Card she made taller keeps her height`, !!first.tall && Math.abs(share(back) - share(first)) <= 2 && share(narrow) > 0, { first: first.tall?.h, narrow: narrow.tall?.h, back: back.tall?.h });
      ok(`${tag} H4 nothing of it is saved`, !!before && before === after, { same: before === after });
    }
  });
} catch (e) { ok('the run ended', false, String(e && e.stack || e).slice(0, 500)); }
console.log(`BOARD-HEIGHTS-BACK-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
