// THE SIZE TABLES, S2a: THE FRONT AND BACK MENUS' WIDTH (POLISH, Dec 19; Fable's order of 3:01 pm, item 2: "the menu's width is the table's, held between 320 and the room beside the page; where the room is under 320 the page yields the
// shortfall from that menu's side; from about 1790 the page does not move and the menu grows with the room, reaching 540 at 2560; the Back menu the same way"; "write me the numbers ... at 1366, 1600, 1610, 1680, 1728, 1800, 1920, 2200, 2560").
// Per theme (Arbor, Machina, Flux) and per width: the page's rect with every menu closed, with the Front menu open (Text tab), with the Back menu open, and with both open, and each menu's own width.
//   M1  at every width the menus never cover the page (the Front's right edge is at or before the page's left, the Back's left at or after its right), and a menu is never under 320
//   M2  from 1920 up the page does not move or resize with any menu open (the rail's 84 and the menu's 320 and its tab leave the page its place from about 1820: the page's left edge is then 420) (PAGE IS PRIMARY: the rect is the closed page's, in every menu state)
//   M3  from 1601 to 1800 the page yields only what the menu needs, from the menu's side: its width open is never narrower than its closed width less the menu's shortfall (it has its 320)
//   M4  as the window widens, a menu is never narrower than at the width before, and the closed page is never narrower
//   M6  at every width the Front and Back menus are the same width (alone, and together above 1600) (Fable, Dec 19, 7:01 pm)
//   M5  at 2560 both menus are the table's 540 and the page is the table's 1112 in every menu state
// A CAMERA for the numbers table too: every row is printed (ROW ...) and written to rows.json.
// Run (repo root; a box turn, or the Actions harness):  node apps/desktop/scripts/harness/menu-size-s2a-dec19.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { menuAt } = await import('../menu-at.mjs');
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const THEMES = [{ id: 'plateau', name: 'arbor' }, { id: 'machina', name: 'machina' }, { id: 'flux', name: 'flux' }];
const SIZES = [[1366, 768], [1600, 900], [1610, 906], [1680, 945], [1728, 972], [1800, 1012], [1920, 1080], [2200, 1238], [2560, 1250]];
const WORDS = 'The morning light came in low across the table, and she began to write. Chapter one begins with a harbour, and the harbour is full of boats that have not gone out in a week. '.repeat(10);
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'menu-size-s2a-dec19');
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };

const PROBE = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const seen = (e) => { if (!e) return null; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return null; const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 ? r(e) : null; };
  const page = document.querySelector('.desk-frame-stage .mode-page');
  const ed = document.querySelector('.forward-only-editor');
  const pb = page.getBoundingClientRect();
  const scale = page.offsetWidth ? pb.width / page.offsetWidth : 1;
  const cs = getComputedStyle(page); const es = ed ? getComputedStyle(ed) : null;
  const frontOpen = document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true';
  const backOpen = document.querySelector('.wz-tutor-grip')?.getAttribute('aria-expanded') === 'true';
  return { win: [innerWidth, innerHeight], page: r(page), scale: Math.round(scale * 1000) / 1000,
    wordsCss: es ? parseFloat(es.fontSize) : null, wordsPainted: es ? Math.round(parseFloat(es.fontSize) * scale * 100) / 100 : null,
    marginsPainted: [Math.round(parseFloat(cs.paddingLeft) * scale), Math.round(parseFloat(cs.paddingRight) * scale)],
    front: frontOpen ? seen(document.querySelector('.wz-sliver-panel')) : null, back: backOpen ? seen(document.querySelector('.wz-tutor-panel')) : null,
    stage: r(document.querySelector('.desk-frame-stage')) };
})()`;


try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 600) => { const hit = await ev(`(() => { const b = document.querySelector(${q(sel)}); if (!b) return false; b.click(); return true; })()`); await sleep(wait); return hit; };
    fs.mkdirSync(OUT, { recursive: true });
    const all = [];
    const up = async (theme, size) => {
      await app.emulateDpr(1, size[0], size[1]);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`(() => { const W = window; W.wrizoTheme.set(${q(theme.id)});
        const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
        for (const [i, id] of ['ps-1', 'ps-2', 'ps-3'].entries()) W.wrizoCreateJournalPage({ id, text: 'Chapter ' + (i + 1) + '\\n${WORDS}', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id });
        for (const id of ['ps-1', 'ps-2', 'ps-3']) localStorage.setItem('wrizo-mode-page-' + id, 'drafting');
        W.wrizoFlushNow(); return true; })()`);
      await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/ps-1'); null`);
      await app.reload();
      await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 25000 }).catch(() => {});
      await sleep(2200);
    };
    const widthsOf = (row) => ({ closed: row.closed.page[2], front: row.front.page[2], back: row.back.page[2], both: row.both.page[2], frontMenu: row.front.front ? row.front.front[2] : null, backMenu: row.back.back ? row.back.back[2] : null, bothFront: row.both.front ? row.both.front[2] : null, bothBack: row.both.back ? row.both.back[2] : null });
    const rowsByTheme = {};
    for (const theme of THEMES) {
      rowsByTheme[theme.name] = [];
      for (const size of SIZES) {
        const at = `${theme.name} ${size[0]}x${size[1]}`;
        try {
          await up(theme, size);
          const row = { theme: theme.name, size };
          row.closed = await ev(PROBE);
          // PARKED, NOT DELETED (NOMAD, Dec 25: the Edge; a press on the open tab's own icon shuts its menu), verbatim:
          //> await click('.wz-sliver-grip', 1300); await click('#wz-sliver-tab-text', 500);
          await menuAt(app, 'left', 'text', 1300);
          row.front = await ev(PROBE);
          await click('.wz-sliver-grip', 1000);
          await click('.wz-tutor-grip', 1300);
          row.back = await ev(PROBE);
          await click('.wz-sliver-grip', 1300);
          row.both = await ev(PROBE);
          all.push(row); rowsByTheme[theme.name].push(row);
          const w = widthsOf(row);
          console.log(`ROW ${at} menu front=${w.frontMenu} back=${w.backMenu} (both: ${w.bothFront}/${w.bothBack})  page closed=${w.closed} front=${w.front} back=${w.back} both=${w.both}  left edges closed=${row.closed.page[0]} front=${row.front.page[0]} back=${row.back.page[0]} both=${row.both.page[0]}`);
          const W = size[0];
          const cover = (r, p) => { const pg = r.page; const f = r.front, b = r.back; return (!f || f[0] + f[2] <= pg[0] + 1) && (!b || b[0] >= pg[0] + pg[2] - 1); };
          const m1 = cover(row.front, 0) && cover(row.back, 0) && cover(row.both, 0) && [w.frontMenu, w.backMenu, w.bothFront, ...(W > 1600 ? [w.bothBack] : [])].every((x) => x != null && x >= 319);   // at 1600 and narrower one menu at a time: the later takes the place of the first
          ok(`M1 [${at}] the menus never cover the page and are never under 320`, m1, { w, rects: { front: [row.front.page, row.front.front], back: [row.back.page, row.back.back], both: [row.both.page, row.both.front, row.both.back] } });
          // M6 (Fable, Dec 19, 7:01 pm; Nick's Nov 30 rule stands): the Back menu is as wide as the Front at every width, alone and together
          const eq = (x, y) => x != null && y != null && Math.abs(x - y) <= 1;
          ok(`M6 [${at}] the Front and Back menus are the same width`, eq(w.frontMenu, w.backMenu) && (W <= 1600 || eq(w.bothFront, w.bothBack)) && (W <= 1600 || eq(w.frontMenu, w.bothFront)), w);
          if (W >= 1920) ok(`M2 [${at}] the page does not move or resize with any menu open`, [row.front, row.back, row.both].every((r) => r.page.join(',') === row.closed.page.join(',')), { closed: row.closed.page, front: row.front.page, back: row.back.page, both: row.both.page });
          // PARKED, NOT DELETED (NOMAD, Dec 25: between a menu and the Page stands the lane of its icons, 46 px (Fable's brief, piece A), where 16 px of air stood: 320 + 46), verbatim:
          //> else if (W > 1600) ok(`M3 [${at}] the page yields only what the menu needs, from its side`, row.front.page[2] >= row.closed.page[2] - Math.max(0, 336 - ((row.closed.page[0]) - 84)) - 24 && row.back.page[2] >= row.closed.page[2] - Math.max(0, 336 - ((W - row.closed.page[0] - row.closed.page[2]))) - 24, { w, closedLeft: row.closed.page[0] });
          else if (W > 1600) ok(`M3 [successor: the menu and the lane of its icons] [${at}] the page yields only what the menu needs, from its side`, row.front.page[2] >= row.closed.page[2] - Math.max(0, 366 - ((row.closed.page[0]) - 84)) - 24 && row.back.page[2] >= row.closed.page[2] - Math.max(0, 366 - ((W - row.closed.page[0] - row.closed.page[2]))) - 24, { w, closedLeft: row.closed.page[0] });
          if (W === 2560) ok(`M5 [${at}] the menus are the table's 540 and the page is 1112 in every state`, w.frontMenu === 540 && w.backMenu === 540 && [w.closed, w.front, w.back, w.both].every((x) => x === 1112), w);
        } catch (e) { ok(`[${at}] measured`, false, String(e && e.message).slice(0, 200)); }
      }
      const rs = rowsByTheme[theme.name];
      let mono = rs.length === SIZES.length;
      const why = [];
      for (let i = 1; i < rs.length; i++) {
        const a = widthsOf(rs[i - 1]), b = widthsOf(rs[i]);
        for (const k of ['closed', 'frontMenu', 'backMenu']) if (a[k] != null && b[k] != null && b[k] < a[k] - 1) { mono = false; why.push(`${k} ${rs[i - 1].size[0]}:${a[k]} -> ${rs[i].size[0]}:${b[k]}`); }
      }
      ok(`M4 [${theme.name}] as the window widens a menu is never narrower and the closed page is never narrower`, mono, why);
    }
    fs.writeFileSync(path.join(OUT, 'rows.json'), JSON.stringify(all, null, 1));
  });
} catch (e) {
  fails += 1;
  console.log(`HARNESS ERROR ${e && e.stack ? e.stack : e}`);
}
const EXPECTED = 27 + 27 + 9 + 12 + 3 + 3;   // M1 at every width (27); M6 at every width (27); M2 at 1920, 2200, 2560 (9); M3 at 1610, 1680, 1728, 1800 (12); M5 at 2560 (3); M4 (3)
const pass = count === EXPECTED && fails === 0;
console.log(pass ? `\nMENU-SIZE-S2A-DEC19 VERIFY: PASS (${count} checks)` : `\nMENU-SIZE-S2A-DEC19 VERIFY: FAIL - ${fails}/${count} failed${count === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
