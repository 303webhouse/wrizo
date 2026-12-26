// M1 (Nick's Flux review, Dec 21, 3:33 pm; Fable's 3:35, 3:39 and 3:42 pm entries). In Flux the Front and Back menus draw their outline as a beam: the top, the far side, the foot and a fourth line up the side that faces the page,
// standing a few pixels off the page's own edge (a double line). Nick: "get rid of the inner line of the Front and Back menus and have them just reattached to the bottom corner of the page edge". And, at 3:42 pm, the
// page's two corner brackets (.flux3-bracket, top-left and bottom-right) are "not drawn at all, menus open or shut".
//   E1  the line on the side facing the page is NOT drawn (Front: the menu's right edge; Back: its left edge), read from the pixels, on a menu open alone and with both open
//   E2  the foot runs on to the page's edge: the menu's bottom line reaches the page's bottom corner across the gap, Front and Back
//   E3  the rest of the outline still stands: the far side, the top (level with the tab row) and the foot, so this is the inner line only
//   E4  the page's corner brackets are not drawn at all (no .flux3-bracket and no inset .flux-brackets painted in the page's column), with both menus shut, the Front open, the Back open and both open
// Sampled from real screenshots (CDP) at 2560 x 1250, Flux, the room's ground; nothing is read from the stylesheet.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${JSON.stringify(got)}`}`); };
const WORDS = 'The morning light came in low across the table, and she began to write. The harbour was full of boats.';
const near = (a, b, t) => !!a && !!b && Math.abs(a[0] - b[0]) <= t && Math.abs(a[1] - b[1]) <= t && Math.abs(a[2] - b[2]) <= t;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const click = async (sel, wait = 500) => { await ev(`(() => { const b = document.querySelector(${q(sel)}); if (b) b.click(); return !!b; })()`); await sleep(wait); };
    await app.emulateDpr(1, 2560, 1250);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const Wn = window; Wn.wrizoTheme.set('flux'); const d = Wn.wrizoCreateDrawer('Fiction'); const m = Wn.wrizoCreateProject('The Mill'); Wn.wrizoSetProjectDrawer(m.id, d.id);
      Wn.wrizoCreateJournalPage({ id: 'w-ch1', text: 'Chapter 1\\n${WORDS}', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: m.id, orderIndex: 0 });
      localStorage.setItem('wrizo-mode-page-w-ch1', 'drafting'); Wn.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1&plans=1&notes=1#/page/w-ch1'); null`);
    await app.reload();
    await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 25000 }).catch(() => {});
    await sleep(2000);
    const grab = async (x, y, w, h) => {
      const shot = (await app.cdp('Page.captureScreenshot', { format: 'png', clip: { x, y, width: w, height: h, scale: 1 } })).data;
      const r = await ev(`(async () => { const i = new Image(); await new Promise((res, rej) => { i.onload = res; i.onerror = rej; i.src = 'data:image/png;base64,' + ${JSON.stringify(shot)}; }); const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height; const cx = cv.getContext('2d'); cx.drawImage(i, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height).data; return { w: cv.width, h: cv.height, d: Array.from(d) }; })()`);
      return { w: r.w, h: r.h, at: (i, j) => { const k = (j * r.w + i) * 4; return [r.d[k], r.d[k + 1], r.d[k + 2]]; } };
    };
    const setMenus = async (front, back) => {
      for (const [grip, want] of [['.wz-sliver-grip', front], ['.wz-tutor-grip', back]]) {
        const open = await ev(`(() => { const g = document.querySelector(${q(grip)}); return g ? (g.getAttribute('aria-expanded') === 'true') : null; })()`);
        if (open !== want) await click(grip, 900);
      }
      await sleep(1500);
    };
    const beam = await ev(`(() => { const p = document.querySelector('.wz-drawer-slide') || document.body; const d = document.createElement('div'); d.style.background = 'var(--f3-beam)'; p.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); const m = /rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/.exec(c); return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null; })()`);
    ok('S the beam colour reads', !!beam, beam);
    const rects = () => ev(`(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { l: Math.round(b.left), t: Math.round(b.top), r: Math.round(b.right), b: Math.round(b.bottom) }; }; return { front: r('.wz-drawer-slide--left'), back: r('.wz-drawer-slide--right'), page: r('.mode-page') }; })()`);
    const lit = (p) => near(p, beam, 40);
    const at = (rows) => rows.indexOf(Math.max(...rows));   // the row a line sits on: the join must stand on the foot's own row, not one step off it
    // a region as lit-counts per column and per row
    const colsOf = (g) => Array.from({ length: g.w }, (_, i) => { let n = 0; for (let j = 0; j < g.h; j += 1) if (lit(g.at(i, j))) n += 1; return n; });
    const rowsOf = (g) => Array.from({ length: g.h }, (_, j) => { let n = 0; for (let i = 0; i < g.w; i += 1) if (lit(g.at(i, j))) n += 1; return n; });
    const BR = `(() => { const out = []; for (const e of document.querySelectorAll('.mode-pagecol .flux3-bracket, .mode-pagecol .flux-brackets, [data-flux3-bracket]')) { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); if (c.display !== 'none' && c.visibility !== 'hidden' && Number(c.opacity) > 0 && r.width > 0 && r.height > 0) out.push(String(e.className).split(' ')[0] + ':' + (e.getAttribute('data-flux3-bracket') || '')); } return out; })()`;
    for (const [label, front, back] of [['shut', false, false], ['front', true, false], ['back', false, true], ['both', true, true]]) {
      await setMenus(front, back);
      const R = await rects();
      const seen = await ev(BR);
      ok(`E4 [${label}] the page's corner brackets are not drawn`, Array.isArray(seen) && seen.length === 0, seen);
      if (front && R.front && R.page) {
        const mid = Math.round((R.front.t + R.front.b) / 2), b = R.front.b, r = R.front.r, gap = R.page.l - r;
        const edge = colsOf(await grab(r - 6, mid - 20, 8, 40));            // x = r-6 .. r+1
        ok(`E1 [${label}] the Front menu's side facing the page draws no line`, edge.every((n) => n < 20), { edgeCols: edge, frontRight: r });
        const foot = rowsOf(await grab(r, b - 6, gap, 6));                    // the gap, rows b-6 .. b-1
        const far = colsOf(await grab(R.front.l - 1, mid - 20, 4, 40)), footMid = rowsOf(await grab(R.front.l + 100, b - 6, 60, 6));
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
        //> ok(`E2 [${label}] the Front menu's foot runs on to the page's edge, on the foot's own row`, gap >= 8 && Math.max(...foot) >= gap - 2 && at(foot) === at(footMid), { footRows: foot, footMid, gap, pageLeft: R.page.l, frontRight: r });
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
        //> ok(`E3 [${label}] the Front menu's far side and foot still stand`, Math.max(...far) >= 36 && Math.max(...footMid) >= 55, { far, footMid });
        ok(`E3 [successor] [${label}] the Front menu draws no outline at its far side or its foot`, Math.max(...far) < 20 && Math.max(...footMid) < 20 && Math.max(...foot) < 40, { far, footMid });
      }
      if (back && R.back && R.page) {
        const mid = Math.round((R.back.t + R.back.b) / 2), b = R.back.b, l = R.back.l, gap = l - R.page.r;
        const edge = colsOf(await grab(l - 2, mid - 20, 8, 40));            // x = l-2 .. l+5
        ok(`E1 [${label}] the Back menu's side facing the page draws no line`, edge.every((n) => n < 20), { edgeCols: edge, backLeft: l });
        const foot = rowsOf(await grab(R.page.r, b - 6, gap, 6));
        const far = colsOf(await grab(R.back.r - 3, mid - 20, 4, 40)), footMid = rowsOf(await grab(l + 100, b - 6, 60, 6));
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
        //> ok(`E2 [${label}] the Back menu's foot runs on to the page's edge, on the foot's own row`, gap >= 8 && Math.max(...foot) >= gap - 2 && at(foot) === at(footMid), { footRows: foot, footMid, gap, pageRight: R.page.r, backLeft: l });
        // PARKED, NOT DELETED (NOMAD, Dec 25; Nick's menu drawing, live with L120: the menus have no outline and no folder tabs; a side's icons stand at the Page's edge, page-edge-dec25 E1 to E4). The line as it stood:
        //> ok(`E3 [${label}] the Back menu's far side and foot still stand`, Math.max(...far) >= 36 && Math.max(...footMid) >= 55, { far, footMid });
        ok(`E3 [successor] [${label}] the Back menu draws no outline at its far side or its foot`, Math.max(...far) < 20 && Math.max(...footMid) < 20 && Math.max(...foot) < 40, { far, footMid });
      }
    }
  });
} catch (e) { console.log('HARNESS ERROR', e && e.stack || e); fails += 1; }
console.log(fails === 0 ? `\nM1-FLUX-MENU-EDGE-DEC21 VERIFY: PASS (${count} checks)` : `\nM1-FLUX-MENU-EDGE-DEC21 VERIFY: FAIL - ${fails}/${count}`);
process.exit(fails === 0 ? 0 : 1);
