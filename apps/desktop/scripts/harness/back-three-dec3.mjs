// THREE SMALL THINGS (POLISH; Nick, Dec 3, 4:54 and 4:57 pm; Fable's 4:56 and 4:57 pm entries). Read live in each theme on the redesign as it ships (?reorg=1), on a Draft Page of a Doc with 15 Sections that was
// reached from a Board, at 1366 x 768, 1920 x 1080 and 2560 x 1300.
//
//   A1  the back box's mark is a drawn curved return arrow (a head that points left, a stroke that bends round), not a straight arrow and not a typed character
//   G1  the back box stands close to Search: the row's ordinary gap between two boxes, no more
//   G2  the writing modes still end at the row's right, beside Search
//   S1  Front menu, Sections tab: its scrollbar is not a bar standing outside the menu's drawn edge; whatever shows is thin and inside it
//   S2  the Sections list still scrolls to its last row
//   S3  (1366, where the list overflows) while she scrolls, a thin bar shows inside the menu's drawn edge, and goes again when she stops
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/back-three-dec3.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const SIZES = [[1366, 768], [1920, 1080], [2560, 1300]];
const GAP = 14;   // the top row's own gap between two things (.reorg-top)

// a real pointer press, only on what a pointer would meet there
const press = async (app, sel) => {
  const at = await app.evalJs(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.getBoundingClientRect().width > 1); if (!e) return null; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return { x, y, reached: !!h && (h === e || e.contains(h)) }; })()`);
  if (!at || !at.reached) return false;
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y, button: 'none', pointerType: 'mouse' });
  for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1, pointerType: 'mouse' });
  return true;
};

const ROW = `(() => { const box = document.querySelector('[data-back-box]'), find = [...document.querySelectorAll('.reorg-top-search')].find((e) => e.getBoundingClientRect().width > 1); if (!box || !find) return { box: !!box, search: !!find };
  const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10); };
  const modes = [...document.querySelectorAll('.reorg-top-right :is(.desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut]), .show-as-btn)')].filter((e) => e.getBoundingClientRect().width > 1);
  const end = modes.length ? Math.max(...modes.map((e) => e.getBoundingClientRect().right)) : null;
  const b = R(box), s = R(find);
  const nd = [...document.querySelectorAll('.reorg-top-notes')].find((e) => e.getBoundingClientRect().width > 1), note = nd ? R(nd) : null; const ex = [...document.querySelectorAll('[data-top-export]')].find((e) => e.getBoundingClientRect().width > 1), exp = ex ? R(ex) : null;
  return { note, exp, box: b, search: s, gap: Math.round((b[0] - s[2]) * 10) / 10, modesGap: end === null ? null : Math.round((s[0] - end) * 10) / 10, inside: b[2] <= innerWidth, level: Math.abs((b[1] + b[3]) / 2 - (s[1] + s[3]) / 2) <= 3 }; })()`;
// SUCCESSOR's reading (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail): the back box against what is left of it now, the modes and the place the row keeps for Plan
const ROW2 = `(() => { const box = document.querySelector('[data-back-box]'), right = document.querySelector('.reorg-top-right'); if (!box || !right) return { box: !!box }; const b = box.getBoundingClientRect(); const seen = [...right.querySelectorAll('.desk-mode-tab, .board-door, .page-plan-door:not([data-top-strut]), .show-as-btn')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 1); const all = [...right.querySelectorAll('.desk-mode-tab, .board-door, .page-plan-door, .show-as-btn')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 1); const end = Math.max(...seen.map((r) => r.right)), last = Math.max(...all.map((r) => r.right)); return { box: true, gap: Math.round((b.left - last) * 10) / 10, modesGap: Math.round((b.left - end) * 10) / 10, kept: Math.round((last - end) * 10) / 10, level: Math.abs((b.top + b.bottom) / 2 - (seen[0].top + seen[0].bottom) / 2) <= 3, inside: b.right <= innerWidth }; })()`;
const MARK = `(() => { const box = document.querySelector('[data-back-box]'); const svg = box && box.querySelector('svg'); if (!svg) return null;
  const d = [...svg.querySelectorAll('path')].map((p) => p.getAttribute('d') || '').join(' '); const w = getComputedStyle(svg.querySelector('path') || svg);
  return { d, curved: /[acqs]/i.test(d.replace(/[^a-z]/gi, '')), typed: /[\\u2190-\\u21ff]/.test(box.textContent || ''), stroke: w.strokeWidth, cap: w.strokeLinecap }; })()`;
const MENU = `(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null; const slide = p.querySelector(':scope > .wz-drawer-slide'); const rail = document.querySelector('[data-reorg-rail]');
  const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
  const bars = [p, ...p.querySelectorAll('*'), ...[...document.querySelectorAll('.desk-frame-sliver-anchor, .wz-sliver, .desk-frame-stage, .desk-frame-scroll-cap')]].filter((e) => { const s = getComputedStyle(e); return /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1; }).map((e) => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect(); const wide = Math.round(e.offsetWidth - e.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth));
    const left = e.clientLeft - parseFloat(s.borderLeftWidth) > 0.5;
    return { el: (e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 60), wide, side: left ? 'left' : 'right', at: wide > 0 ? Math.round(left ? r.left : r.right - wide) : null, rect: R(e), width: s.scrollbarWidth, color: s.scrollbarColor, room: e.scrollHeight - e.clientHeight }; });
  return { worn: document.documentElement.getAttribute('data-theme'), open: document.querySelector('.wz-sliver')?.getAttribute('data-open'), panel: R(p), slide: R(slide), rail: R(rail), edge: slide ? getComputedStyle(slide).borderLeftWidth + ' ' + getComputedStyle(slide).borderLeftColor : null,
    rows: p.querySelectorAll('[data-part-row]').length, bars }; })()`;
const THIN = `(() => { const m = document.querySelector('.wz-front-bar'), p = document.querySelector('.wz-sliver-panel'), slide = p && p.querySelector(':scope > .wz-drawer-slide'); if (!p || !slide) return null; const s = slide.getBoundingClientRect(); const r = m ? m.getBoundingClientRect() : null; const shown = !!r && r.width > 0 && r.height > 0;
  return { at: Math.round(p.scrollTop), room: p.scrollHeight - p.clientHeight, mark: !!m, shown, wide: r ? Math.round(r.width * 10) / 10 : null, inside: shown && r.left >= s.left && r.right <= s.right && r.top >= p.getBoundingClientRect().top - 1 && r.bottom <= p.getBoundingClientRect().bottom + 1 }; })()`;
const LAST = `(() => { const rows = [...document.querySelectorAll('.wz-sliver-panel [data-part-row]')]; const last = rows[rows.length - 1]; if (!last) return null; last.scrollIntoView({ block: 'nearest' }); const r = last.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === last || last.contains(h)); })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('The Mill');
    for (let i = 0; i < 15; i += 1) W.wrizoCreateJournalPage({ id: 'bt-' + i, text: 'Section ' + (i + 1) + ' of the ferry, with words of its own.', createdAt: new Date(Date.now() + i).toISOString(), source: 'page', origin: 'project', projectId: p.id, orderIndex: i });
    localStorage.setItem('wrizo-mode-page-bt-0', 'drafting'); W.wrizoFlushNow(); return true; })()`);

  for (const [w, h] of SIZES) {
    await app.emulateDpr(1, w, h);
    for (const [theme, name] of THEMES) {
      const tag = `[${name} ${w}]`;
      await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
      // the Page as reached from a Board: the router reads where she came from off the history entry
      await ev(`window.wrizoTheme.set('${theme}'); history.replaceState({ usr: { fromBoardId: 'bt-board', fromBoardTitle: 'The Mill Board' }, key: 'bt', idx: 0 }, '', '/?reorg=1#/page/bt-0'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('[data-back-box]') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page and its back box', timeout: 20000 }).catch(() => {});
      await sleep(1500);
      const worn = await ev("document.documentElement.getAttribute('data-theme')");

      const mark = await ev(MARK);
      ok(`A1 ${tag}: the back box's mark is a drawn curved return arrow`, worn === theme && !!mark && mark.curved && !mark.typed, { worn, mark });
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
      //> const row = await ev(ROW);
      const row = await ev(ROW);
      const row2 = await ev(ROW2);
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
      //> ok(`G1 ${tag}: the back box stands the row's ordinary gap from Search, no more`, worn === theme && row.gap !== undefined && row.gap >= 2 && row.gap <= GAP && row.level && row.inside, row);
      ok(`G1 ${tag}: the back box stands the row's ordinary gap from what the row keeps at its right end, no more`, worn === theme && row2.gap !== undefined && row2.gap >= 0 && row2.gap <= GAP && row2.level && row2.inside, { row2 });
      // PARKED 2026-12-17 (TRUST, Notes slice 1: Notes replaced the Journal). The check as it stood, verbatim; live successor below:
      //> ok(`G2 ${tag}: the writing modes still end beside Search at the row's right`, worn === theme && row.modesGap !== null && row.modesGap !== undefined && row.modesGap >= 0 && row.modesGap <= 24, row);
      // PARKED 2026-12-25 (POLISH; menus piece L stands Export in the top row, between New Note and Search). The line as it stood, verbatim; live successor below:
      //> ok(`G2 [Notes successor] ${tag}: the writing modes still end beside New Note, and New Note beside Search, at the row's right`, worn === theme && !!row.note && row.modesGap !== null && row.modesGap !== undefined && row.note[0] - (row.search[0] - row.modesGap) >= 0 && row.note[0] - (row.search[0] - row.modesGap) <= 24 && row.search[0] - row.note[2] >= 0 && row.search[0] - row.note[2] <= 24, row);
      // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; Search stands in the rail). The old line, verbatim:
      //> ok(`G2 [Export successor] ${tag}: the writing modes still end beside New Note, then Export, then Search, at the row's right`, worn === theme && !!row.note && row.modesGap !== null && row.modesGap !== undefined && row.note[0] - (row.search[0] - row.modesGap) >= 0 && row.note[0] - (row.search[0] - row.modesGap) <= 24 && (row.exp ?? row.search)[0] - row.note[2] >= 0 && (row.exp ?? row.search)[0] - row.note[2] <= 24 && (!row.exp || (row.search[0] - row.exp[2] >= 0 && row.search[0] - row.exp[2] <= 24)), row);
      ok(`G2 [rail successor] ${tag}: the writing modes end the row beside the back box`, worn === theme && row2.modesGap !== undefined && row2.modesGap >= 0 && row2.modesGap - row2.kept <= GAP, { row2 });
      console.log(`MEASURE ${tag} row: ${JSON.stringify(row)} mark: ${JSON.stringify(mark)}`);

      const grip = await press(app, '.wz-sliver-grip'); await sleep(1100);
      const tab = await press(app, '#wz-sliver-tab-parts'); await sleep(1200);
      await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = 0; return true; })()"); await sleep(300);
      const menu = await ev(MENU);
      const showing = (menu?.bars ?? []).filter((b) => b.wide > 0);
      const stray = showing.filter((b) => !menu.slide || b.at < menu.slide[0] || b.at + b.wide > menu.slide[2] || b.wide > 8);
      ok(`S1 ${tag}: Front menu, Sections: no scrollbar stands outside the menu's drawn edge; what shows is thin and inside it`, grip && tab && !!menu && menu.worn === theme && menu.rows === 15 && stray.length === 0, { grip, tab, stray, slide: menu?.slide, panel: menu?.panel });
      console.log(`MEASURE ${tag} menu: ${JSON.stringify(menu)}`);
      if (w === 1366) {
        const still = await ev(THIN);
        const mid = await ev("(() => { const r = document.querySelector('.wz-sliver-panel').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()");
        await app.cdp('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mid.x, y: mid.y, deltaX: 0, deltaY: 60, pointerType: 'mouse' });
        await sleep(300);
        const moving = await ev(THIN);
        await sleep(1500);
        const after = await ev(THIN);
        ok(`S3 ${tag}: while she scrolls a thin bar shows inside the menu's drawn edge, and goes again`, still.room > 20 && !still.shown && moving.at > still.at && moving.shown && moving.wide <= 4 && moving.inside && !after.shown, { still, moving, after });
      }
      const last = await ev(LAST);
      ok(`S2 ${tag}: the Sections list scrolls to its last row`, last === true, { last });
      await press(app, '.wz-sliver-grip'); await sleep(700);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBACK-THREE-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBACK-THREE-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
