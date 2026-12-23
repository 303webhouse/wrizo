// nomad-no-mark.mjs - NOMAD: NO WRIZO MARK BUT THE SPLASH (Nick, Dec 17, 8:22 pm, ruling 5: "The Wrizo logo probably shouldn't even be visible anywhere in this theme (other than the splash
// screen)"; Fable's order item 2d: "No WRIZO mark anywhere in Nomad but the splash."). Until now App.tsx drew Nick's mark (nomad/NomadMark.tsx) in the top-left corner box on every working screen.
// Read live, in both rooms, from what the browser draws:
//   K1  a Page: no WRIZO mark is drawn (no shown .brand-mark or .nomad-mark, and no drawn copy of the mark's outline outside the splash)
//   K2  a Board: the same
//   K3  the Notes home: the same
//   K4  the front door still carries the mark in the splash's finished frame (the splash keeps it)
// A shown element is one with a box and no display:none, visibility:hidden or opacity 0 on it or above it. Every opening reads back the theme and the room it wears.
// Verdict: `NOMAD-NO-MARK VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const BOXES = [
  { id: 'nk-a', kind: 'text', x: 0.1, y: 0.1, w: 0.22, h: 0.12, z: 1, text: 'The bell rings at low water.' },
  { id: 'nk-b', kind: 'text', x: 0.45, y: 0.3, w: 0.22, h: 0.12, z: 2, text: 'Mara counts the steps.' },
];
// the mark's outline begins so (nomad/NomadMark.tsx, NOMAD_MARK_PATH); the splash lays it on the ground, so its drawn copy there begins otherwise
const MARK_HEAD = 'M632 528C627 527';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };

  const wear = async (room) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage({ id: 'nk-page', text: 'The bell rang at low water and nobody owned up to it.', createdAt: '2026-12-01T00:00:00.000Z' }); window.wrizoCreateJournalPage(${J({ id: 'nk-board', text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })}); window.wrizoFlushNow && window.wrizoFlushNow();`);
    await sleep(400);
  };
  const go = async (hash, ready, room) => {
    await ev(`location.hash = ${J(hash)}`);
    const up = await soft(ready, 20000);
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(1360, 400);
    await sleep(1500);
    return up;
  };
  const READ = `(() => {
    const shown = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false; } return true; };
    const splash = (el) => !!el.closest('.wz-splash, .wz-nomad-splash, .nomad-front');
    const boxes = [...document.querySelectorAll('.brand-mark, .nomad-mark, .nomad-mark-svg')].filter((e) => !splash(e) && shown(e)).map((e) => String(e.className.baseVal ?? e.className));
    const outlines = [...document.querySelectorAll('path')].filter((p) => (p.getAttribute('d') || '').startsWith(${J(MARK_HEAD)}) && !splash(p) && shown(p)).length;
    const front = [...document.querySelectorAll('.nomad-front .wz-nomad-splash path.mark')].filter(shown).length;
    return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), hash: location.hash, boxes, outlines, front };
  })()`;

  const seen = { page: [], board: [], notes: [], front: [] };
  for (const room of ['dark', 'light']) {
    await wear(room);
    const pUp = await go('#/page/nk-page', "!!document.querySelector('.mode-page .forward-only-editor')", room);
    seen.page.push({ up: pUp, ...(await ev(READ)) });
    const bUp = await go('#/page/nk-board', "!!document.querySelector('.board-canvas [data-box-id=\"nk-b\"]')", room);
    seen.board.push({ up: bUp, ...(await ev(READ)) });
    const nUp = await go('#/journal', "location.hash.startsWith('#/page/') && !!document.querySelector('.board-canvas, #root *')", room);   // /journal lands on the Notes board (App.tsx JournalBoardGate, L90)
    seen.notes.push({ up: nUp, ...(await ev(READ)) });
    const fUp = await go('#/', "!!document.querySelector('.nomad-front .wz-nomad-splash')", room);
    await soft("!!document.querySelector('.nomad-front .wz-nomad-splash path.mark')", 8000);
    await sleep(1500);
    seen.front.push({ up: fUp, ...(await ev(READ)) });
  }
  console.log('seen', J(seen));
  const none = (list) => list.length === 2 && list.every((s) => s.up && s.boxes.length === 0 && s.outlines === 0) && list[0].room === 'dark' && list[1].room === 'light';
  const brief = (list) => J(list.map((s) => ({ room: s.room, up: s.up, hash: s.hash, boxes: s.boxes, outlines: s.outlines })));
  ok('K1 a Page, night and day: no WRIZO mark is drawn', none(seen.page), brief(seen.page));
  ok('K2 a Board, night and day: no WRIZO mark is drawn', none(seen.board), brief(seen.board));
  ok('K3 the Notes home, night and day: no WRIZO mark is drawn', none(seen.notes), brief(seen.notes));
  ok('K4 the front door still carries the mark in the splash, night and day', seen.front.length === 2 && seen.front.every((s) => s.up && s.front >= 1), J(seen.front.map((s) => ({ room: s.room, up: s.up, front: s.front }))));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(failed ? `NOMAD-NO-MARK VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-NO-MARK VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
