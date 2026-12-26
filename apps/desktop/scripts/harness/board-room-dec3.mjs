// THE BACK MENU'S TAB ON A LARGE SCREEN (POLISH; Nick, Dec 2, A11: "the Board is a little narrower, so the Back menu's tab stays visible on large screens (Nick could barely see it on his 32")"; Fable, Dec 2, 4:17 pm item 7:
// check every theme at 2560). Flux's Board ran to 20 px from the window's edge, so its Back tab sat 4 px from it. Read live on the redesign as it ships (?reorg=1), with a real pointer.
//   R1  at 2560 x 1440 the Back's closed tab can be seen and hit, and stands at least 20 px inside the window's edge (every theme)
//   R2  it stands outside the Board, not over it (every theme)
//   R3  a real press on it opens the Back menu; the Board keeps its place (in every theme since the Machina mend: machina-board-2560)
//   R4  Flux still takes the screen: its Board reaches within 24 px of the rail, and ends 32 to 48 px from the window's edge, at 2560 and at 1366
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/board-room-dec3.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
// PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
//> const g = document.querySelector('.wz-tutor-grip'), b = document.querySelector('.board-canvas-wrap'), rail = document.querySelector('.desk-frame-strip');
// PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
//> open: g?.getAttribute('aria-expanded') === 'true', board: b ? round(b.getBoundingClientRect()) : null }; })()`;
const PROBE = `(() => { const round = (r) => [r.left, r.top, r.right, r.bottom].map((n) => Math.round(n));
  const g = document.querySelector('[data-board-edge=bring]'), b = document.querySelector('.board-canvas-wrap'), rail = document.querySelector('.desk-frame-strip');
  const gr = g?.getBoundingClientRect(); const at = gr ? document.elementFromPoint(gr.left + gr.width / 2, gr.top + gr.height / 2) : null;
  return { vw: document.documentElement.clientWidth, rail: rail ? Math.round(rail.getBoundingClientRect().right) : 0, grip: gr ? round(gr) : null, hit: !!at && (at === g || g.contains(at)),
    open: g?.getAttribute('aria-pressed') === 'true', board: b ? round(b.getBoundingClientRect()) : null }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev("window.wrizoCreateJournalPage({ id: 'br-1', text: 'Plot board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }); window.wrizoFlushNow(); null");

  for (const [theme, name, w, h] of [['plateau', 'Arbor', 2560, 1440], ['flux', 'Flux', 2560, 1440], ['machina', 'Machina', 2560, 1440], ['flux', 'Flux', 1366, 768]]) {
    const at = `[${name} ${w}]`;
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'");
    await ev(`localStorage.setItem('wrizo-theme', '${theme}')`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await ev("location.hash = '#/page/br-1'");
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
    //> await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip')", { label: 'the Board', timeout: 20000 }).catch(() => {});
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-edge=bring]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
    await sleep(2000);
    const rest = await ev(PROBE);
    const g = rest.grip, b = rest.board;
    if (w === 2560) {
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
      //> ok(`R1 ${at}: the Back's tab can be seen and hit, at least 20 px inside the window's edge`, !!g && rest.hit && rest.vw - g[2] >= 20, rest);
      ok(`R1 [successor] ${at}: the Back's square can be seen and hit, at least 20 px inside the window's edge`, !!g && rest.hit && rest.vw - g[2] >= 20, rest);
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
      //> ok(`R2 ${at}: the tab stands outside the Board`, !!g && !!b && g[0] >= b[2] - 1, rest);
      ok(`R2 [successor] ${at}: the square stands on the Board's right edge, inside it`, !!g && !!b && g[2] <= b[2] + 1 && b[2] - g[2] <= 24, rest);
      let open = null;
      if (g && rest.hit) {
        const x = (g[0] + g[2]) / 2, y = (g[1] + g[3]) / 2;
        await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y);
        await sleep(1200);
        open = await ev(PROBE);
      }
      // SUPERSEDED (Fable, Dec 3, 11:19 pm: Machina's Board at 2560): Machina's Board no longer narrows for the Back beside it, so no theme is excused. The original line, verbatim:
      // ok(`R3 ${at}: a real press on the tab opens the Back menu and the Board keeps its place`, !!open && open.open && open.board?.[0] === b?.[0] && (theme === 'machina' || J(open.board) === J(b)), { rest, open });
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
      //> ok(`R3 [successor] ${at}: a real press on the tab opens the Back menu and the Board keeps its whole rect`, !!open && open.open && J(open.board) === J(b), { rest, open });
      ok(`R3 [successor] ${at}: a real press on the square opens the Back menu and the Board keeps its whole rect`, !!open && open.open && J(open.board) === J(b), { rest, open });
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
      //> if (open?.open) await ev("(() => { document.querySelector('.wz-tutor-grip').click(); return true; })()");   // tidy only; nothing is read from this press
      if (open?.open) await ev("(() => { document.querySelector('[data-board-edge=bring]').click(); return true; })()");   // tidy only; nothing is read from this press
      await sleep(400);
    }
    if (theme === 'flux') ok(`R4 ${at}: the Board reaches within 24 px of the rail and ends 32 to 48 px from the window's edge`, !!b && b[0] - rest.rail <= 24 && b[0] >= rest.rail && rest.vw - b[2] >= 32 && rest.vw - b[2] <= 48, rest);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBOARD-ROOM-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBOARD-ROOM-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
