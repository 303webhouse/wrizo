// THE TOP ROW IS THE MODES' (VISUAL-B; Nick, Dec 30, 7:14: "It's getting too cluttered and pushing that menu bar away from its original purpose"; Fable, 7:21).
//   T1  the top row, on a Page and on a Board, holds no New Note, no Export and no Search
//   T2  Search stands in the left rail, right under the way home (the box of the place she is in)
//   T3  a press there opens Search, and so does Ctrl + K
//   T4  Export's door is in Publish: the mode, then "Opens the Export"
//   T5  what the row gave up is air round the modes, and the mode she is in is the one lit thing
//   T6  the rail still stands whole in the window
// Four looks, 2560 x 1250 and 1366 x 768. Run:  node apps/desktop/scripts/harness/top-row-modes-dec30.mjs   (after build:web)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import { pressFindRow } from '../find-door.mjs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const FRAMES = process.env.WS_FRAMES || (process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null);
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0; const EXPECTED = 6, ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const bad = { T1: [], T2: [], T3: [], T4: [], T5: [], T6: [] };
const BOXES = [{ id: 'meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0 }, { id: 'c1', kind: 'text', x: 0.2, y: 0.2, w: 0.2, h: 0.1, z: 1, text: 'The ferryman counts.' }];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (js, ms = 8000) => { for (let t = 0; t < ms; t += 200) { if (await ev(`!!(${js})`)) return true; await sleep(200); } return false; };
    const press = async (q, wait = 900) => { const p = await ev(`(() => { for (const e of ${q.startsWith('[...') ? q : `document.querySelectorAll(${J(q)})`}) { e.scrollIntoView?.({ block: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 3) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return [Math.round(x), Math.round(y)]; } return null; })()`); if (!p) return false; await app.mouseMove(p[0] - 14, p[1] + 8); await sleep(50); await app.mouseMove(...p); await sleep(90); await app.mouseDown(...p); await sleep(80); await app.mouseUp(...p); await sleep(wait); return true; };
    const chord = async (key, code, vk, modifiers) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(900); };
    const esc = async () => { await app.key('Escape'); await sleep(500); };
    const fresh = async (look, w, h, hash) => {
      await app.emulateDpr(1, w, h); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','9');${look === 'nomad' ? " localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1');" : ''} localStorage.setItem('wrizo-theme',${J(look)}); null`);
      await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'zp', text: 'The tide left the causeway an hour late.', createdAt: '2026-04-06T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); W.wrizoCreateJournalPage({ id: 'zb', text: 'Who Knew', pageType: 'board', boxes: ${J(BOXES)}, createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-zp', 'drafting'); W.wrizoFlushNow(); return null; })()`);
      await ev(`location.hash = ${J(hash)}; null`); await until("document.querySelector('.desk-mode-strip, .board-canvas, .wz-reorg-rail')", 20000); await sleep(1800);
    };
    // what stands in the top row, and where Search is
    const READ = `(() => {
      const seen = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
      const top = [...document.querySelectorAll('.sprint-nav [data-top-notes], .sprint-nav [data-top-export], .sprint-nav [data-top-search], .reorg-top [data-top-notes], .reorg-top [data-top-export], .reorg-top [data-top-search], [data-top-notes], [data-top-export]')].filter(seen).map((e) => e.dataset.topNotes !== undefined ? 'note' : e.dataset.topExport !== undefined ? 'export' : 'search');
      const rail = [...document.querySelectorAll('.wz-reorg-rail button')].filter(seen).map((e) => ({ e, r: e.getBoundingClientRect() })).sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
      const home = rail.findIndex((x) => x.e.matches('.wz-reorg-where-item')), search = rail.findIndex((x) => x.e.matches('[data-top-search]'));
      const tabs = [...document.querySelectorAll('.desk-mode-strip > .desk-mode-tab')].filter(seen).map((e) => ({ r: e.getBoundingClientRect(), on: e.classList.contains('active') }));
      const gaps = tabs.slice(1).map((t, i) => Math.round(t.r.left - tabs[i].r.right));
      // a word under Search only where its neighbor wears one
      const word = (x) => !!x && seen(x.e.querySelector(':scope > .wz-strip-label'));
      return { wordLike: home < 0 || search < 0 || !rail[search + 1] || word(rail[search]) === word(rail[search + 1]), top: [...new Set(top)], home, search, rail: rail.length, low: rail.length ? Math.round(rail[rail.length - 1].r.bottom) : 0, vh: innerHeight, tabs: tabs.length, lit: tabs.filter((t) => t.on).length, gaps };
    })()`;
    for (const look of ['machina', 'plateau', 'flux', 'nomad']) for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      const at = `${look} ${w}`;
      await fresh(look, w, h, '#/page/zp');
      const page = await ev(READ);
      if (FRAMES) fs.writeFileSync(path.join(FRAMES, `top-row-${look}-${w}.png`), Buffer.from(await app.screenshot(), 'base64'));
      if (page.top.length) bad.T1.push([at, 'page', page.top]);
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> if (!(page.search >= 0 && page.home >= 0 && page.search === page.home + 1 && page.wordLike)) bad.T2.push([at, { home: page.home, search: page.search, rail: page.rail, wordLike: page.wordLike }]);
      if (page.search >= 0) bad.T2.push([at, { search: page.search, rail: page.rail }]);
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> const byPress = await press('.wz-reorg-rail [data-top-search]') && await ev("!!document.querySelector('.wz-find')"); await esc();
      const byPress = await pressFindRow(app) && await sleep(900).then(() => true) && await ev("!!document.querySelector('.wz-find')"); await esc();
      await chord('k', 'KeyK', 75, 2); const byKey = await ev("!!document.querySelector('.wz-find')"); await esc();
      if (!byPress || !byKey) bad.T3.push([at, { byPress, byKey }]);
      if (look !== 'nomad' && !(page.lit === 1 && page.tabs >= 4 && page.gaps.every((g) => g >= (w >= 1900 ? 20 : 12)))) bad.T5.push([at, { tabs: page.tabs, lit: page.lit, gaps: page.gaps }]);
      if (page.low > page.vh) bad.T6.push([at, page.low, page.vh]);
      await press('[data-mode-key="publish"]', 1800);
      const opened = await press("[...document.querySelectorAll('button')].filter((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith('Opens the Export'))", 2500) && await ev("!!document.querySelector('.wz-export-over')");
      if (!opened) bad.T4.push([at]);
      await fresh(look, w, h, '#/page/zb');
      const board = await ev(READ);
      if (board.top.length) bad.T1.push([at, 'board', board.top]);
      // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
      //> if (board.search < 0) bad.T2.push([at, 'board', { home: board.home, search: board.search }]);
      if (board.search >= 0) bad.T2.push([at, 'board', { search: board.search }]);
    }
  });
  ok('T1 the top row, on a Page and on a Board, holds no New Note, no Export and no Search', !bad.T1.length, bad.T1);
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> ok('T2 Search stands in the left rail, right under the way home, dressed as its neighbors', !bad.T2.length, bad.T2);
  ok('T2 no Search sign stands in the left rail', !bad.T2.length, bad.T2);
  // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
  //> ok('T3 a press there opens Search, and so does Ctrl + K', !bad.T3.length, bad.T3);
  ok("T3 the three dots' first row opens Search, and so does Ctrl + K", !bad.T3.length, bad.T3);
  ok('T4 Export\'s door is in Publish: the mode, then "Opens the Export"', !bad.T4.length, bad.T4);
  ok('T5 what the row gave up is air round the modes (20 px between them on a wide screen, 12 on a laptop), and one mode is lit', !bad.T5.length, bad.T5);
  ok('T6 the rail stands whole in the window', !bad.T6.length, bad.T6);
} catch (e) { ok('the run ended', false, String((e && e.stack) || e).slice(0, 600)); }
console.log(`TOP-ROW-MODES-DEC30 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
