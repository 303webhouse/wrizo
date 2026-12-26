// MACHINA'S BOARD ON A LARGE SCREEN (POLISH; Fable, Dec 3, 11:19 pm, from the bug list: opening the Back on Machina's Board at 2560 narrowed it from that side, its right edge 1830 to 1664, though the window had
// room beside it). The page-primacy law lets an open menu narrow a page at 1600 and narrower only. Above that the Back stands in the window beside the Board, and the Board gives up only what the window lacks.
// Read live on the redesign as it ships (?reorg=1), with a real pointer.
//   M1  at 2560 x 1440 opening the Back leaves the Board's rect exactly as it was
//   M2  the open Back lies over the Board's right side, inside the window, at least 400 px wide (Nick, Dec 4; it stood outside the Board)
//   M3  all of the open Back takes the pointer (nine points of its box): nothing clips it
//   M4  closing it leaves the Board where it was
//   M5  at 1920 x 1080 the Back ends on the Board's outer edge, within 48 px of the window's edge
//   M6  the window made narrower with the Back open (2560 to 1920): the Back stays inside the window, on the Board's outer edge
//   M7  at 1366 the open Back leaves more than half the Board in view
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/machina-board-2560.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
// PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
//> const g = document.querySelector('.wz-tutor-grip'), b = document.querySelector('.board-canvas-wrap'), p = document.querySelector('.wz-tutor-panel'), s = document.querySelector('.desk-frame-stage');
// PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
//> open: g?.getAttribute('aria-expanded') === 'true' }; })()`;
const PROBE = `(() => { const round = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((n) => Math.round(n)); };
  const g = document.querySelector('[data-board-edge=bring]'), b = document.querySelector('.board-canvas-wrap'), p = document.querySelector('.wz-tutor-panel'), s = document.querySelector('.desk-frame-stage');
  const pr = p?.getBoundingClientRect(); let missed = 0;
  if (pr) for (const fx of [0, 0.5, 1]) for (const fy of [0, 0.5, 1]) { const x = pr.left + 6 + fx * (pr.width - 12), y = pr.top + 6 + fy * (Math.min(pr.bottom, innerHeight) - pr.top - 12); const at = document.elementFromPoint(x, y); if (!at || !p.contains(at)) missed += 1; }
  return { theme: document.documentElement.getAttribute('data-theme'), vw: document.documentElement.clientWidth, stage: round(s), grip: round(g), board: round(b), panel: round(p), missed,
    open: g?.getAttribute('aria-pressed') === 'true' }; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (box) => { const x = (box[0] + box[2]) / 2, y = (box[1] + box[3]) / 2; await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(1500); };
  await app.emulateDpr(1, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev("window.wrizoCreateJournalPage({ id: 'mb-1', text: 'Plot board', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', text: 'Alpha', x: 0.02, y: 0.05, w: 0.22, h: 0.12, z: 0 }], createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }); window.wrizoFlushNow(); null");

  const openBoard = async (w, h) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'");
    await ev("localStorage.setItem('wrizo-theme', 'machina')");
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }).catch(() => {});
    await ev("location.hash = '#/page/mb-1'");
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
    //> await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('.wz-tutor-grip')", { label: 'the Board', timeout: 20000 }).catch(() => {});
    await app.waitFor("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-board-edge=bring]')", { label: 'the Board', timeout: 20000 }).catch(() => {});
    await sleep(2000);
    const rest = await ev(PROBE);
    if (rest.open) { await press(rest.grip); return ev(PROBE); }
    return rest;
  };
  const outside = (s) => !!s.panel && !!s.board && s.panel[0] >= s.board[2] - 1;
  const inside = (s) => !!s.panel && s.panel[2] <= s.vw;
  // (Nick, Dec 4) the open Back lies over the Board's right side: it ends on the Board's outer edge and starts inside it
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
  //> const over = (s) => !!s.panel && !!s.board && Math.abs(s.panel[2] - s.board[2]) <= 2 && s.panel[0] > s.board[0] && s.panel[0] < s.board[2];
  const over = (s) => !!s.panel && !!s.board && !!s.grip && s.panel[2] <= s.grip[0] + 1 && s.grip[0] - s.panel[2] <= 12 && s.panel[0] > s.board[0] && s.panel[0] < s.board[2];

  for (const [w, h] of [[2560, 1440], [1920, 1080], [1366, 768]]) {
    const at = `[Machina ${w}]`;
    const rest = await openBoard(w, h);
    ok(`${at} the theme worn is Machina, the Board is up and the Back is closed`, rest.theme === 'machina' && !!rest.board && !!rest.grip && !rest.open, rest);
    if (!rest.grip) continue;
    await press(rest.grip);
    const open = await ev(PROBE);
    console.log(`INFO  ${at} rest ${J(rest)}`);
    console.log(`INFO  ${at} open ${J(open)}`);
    // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
    //> ok(`${at} a real press on the tab opens the Back`, open.open, { rest, open });
    ok(`${at} a real press on the square opens the Back`, open.open, { rest, open });
    if (w === 2560) {
      ok(`M1 ${at}: the Board's rect is exactly what it was`, J(open.board) === J(rest.board), { rest: rest.board, open: open.board });
      // PARKED (Nick, Dec 4: a Board takes the room in Machina and Arbor too, each menu lying over it, as Flux's has since #139; plan cleared by Fable, 8:32 pm). The line, verbatim:
      //  ok(`M2 ${at}: the Back stands outside the Board, inside the window, at least 400 px wide`, outside(open) && inside(open) && open.panel[2] - open.panel[0] >= 400, open);
      ok(`M2 ${at} [successor]: the Back lies over the Board's right side, inside the window, at least 400 px wide`, over(open) && inside(open) && open.panel[2] - open.panel[0] >= 400, open);
      ok(`M3 ${at}: all of the Back takes the pointer`, !!open.panel && open.missed === 0, open);
    }
    if (w === 1920) {
      // PARKED (Nick, Dec 4: a Board takes the room in Machina and Arbor too, each menu lying over it, as Flux's has since #139; plan cleared by Fable, 8:32 pm). The line, verbatim:
      //  ok(`M5 ${at}: the Back runs out to within 24 px of the window's edge, outside the Board`, outside(open) && inside(open) && open.vw - open.panel[2] <= 24, open);
      // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
      //> ok(`M5 ${at} [successor]: the Back ends on the Board's outer edge, within 48 px of the window's edge`, over(open) && inside(open) && open.vw - open.panel[2] <= 48, open);
      ok(`M5 ${at} [successor]: the Back ends at its squares, within 110 px of the window's edge`, over(open) && inside(open) && open.vw - open.panel[2] <= 110, open);
      ok(`M3 ${at}: all of the Back takes the pointer`, !!open.panel && open.missed === 0, open);
    }
    // PARKED (Nick, Dec 4: a Board takes the room in Machina and Arbor too, each menu lying over it, as Flux's has since #139; plan cleared by Fable, 8:32 pm). The line, verbatim:
    //  if (w === 1366) ok(`M7 ${at}: the open Back does not cover the Board`, outside(open) && inside(open), open);
    if (w === 1366) ok(`M7 ${at} [successor]: the open Back leaves more than half the Board in view`, over(open) && inside(open) && open.panel[0] - open.board[0] > (open.board[2] - open.board[0]) / 2, open);
    if (open.open && open.grip) await press(open.grip);
    const shut = await ev(PROBE);
    ok(`M4 ${at}: closing it leaves the Board where it was`, !shut.open && J(shut.board) === J(rest.board), { rest: rest.board, shut });
  }

  const rest = await openBoard(2560, 1440);
  if (rest.grip) await press(rest.grip);
  await app.emulateDpr(1, 1920, 1080);
  await ev("window.dispatchEvent(new Event('resize'))");
  await sleep(2000);
  const narrowed = await ev(PROBE);
  console.log(`INFO  [Machina 2560 to 1920, open] ${J(narrowed)}`);
  // PARKED (Nick, Dec 4: a Board takes the room in Machina and Arbor too, each menu lying over it, as Flux's has since #139; plan cleared by Fable, 8:32 pm). The line, verbatim:
  //  ok('M6: made narrower with the Back open, the Back stays inside the window and outside the Board', narrowed.open && outside(narrowed) && inside(narrowed) && narrowed.vw === 1920, narrowed);
  // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: a Board has no handle; two squares on its right, Bring In and Feedback, open and shut the Back; board-frame-dec25 B1, B3). The line as it stood:
  //> ok('M6 [successor]: made narrower with the Back open, the Back stays inside the window, on the Board\'s outer edge', narrowed.open && over(narrowed) && inside(narrowed) && narrowed.vw === 1920, narrowed);
  ok('M6 [successor]: made narrower with the Back open, the Back stays inside the window, at its squares', narrowed.open && over(narrowed) && inside(narrowed) && narrowed.vw === 1920, narrowed);
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMACHINA-BOARD-2560 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMACHINA-BOARD-2560 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
