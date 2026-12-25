// FROM THE RAIL'S LIST TO THE LEFT MENU, AS A HAND GOES (NOMAD, Dec 25; page-small-133's own line read the menu "not open" in Machina on a laptop while the Page had given it room). Machina, Arbor and Flux, 1366, 1536 and 1920.
//   L1  at 1920 the list open, a press on the left menu's tab at the Page shuts the list and opens the menu, seen whole within a second
//   L1b on a laptop, where both do not fit, the tab waits unseen while the list stands (Fable, Dec 25, 10:06 am says the same of 1601 to 1863); Esc shuts the list, the tab is back, and a press on it opens the menu
//   L2  and back: with the menu open, a press on Pages in the rail (where the rail can be seen) opens the list and shuts the menu
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, FRAMES = process.env.WS_FRAMES || '';
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got).slice(0, 1300)}`}`); };
const TEXT = Array.from({ length: 12 }, () => 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating.').join('\n\n');
const SEE = `(() => { const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, alpha = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); if (c.visibility === 'hidden' || c.display === 'none') return 0; o *= Number(c.opacity); } return Math.round(o * 100) / 100; };
  const p = document.querySelector('.wz-sliver-panel'), s = p?.querySelector('.wz-drawer-slide') || p, l = document.querySelector('.wz-cascade-panel[data-visible="true"]:not([data-leaving])'), r = s?.getBoundingClientRect(), at = r && r.width ? document.elementFromPoint(r.left + r.width / 2, Math.min(innerHeight - 60, r.top + 60)) : null;
  return { menu: p?.getAttribute('data-open') === 'true', seen: p ? alpha(s) : 0, own: p ? getComputedStyle(p).opacity + '/' + getComputedStyle(p).visibility : null, box: box(s), top: !!at && !!p && p.contains(at), list: !!l, page: box(document.querySelector('.mode-page')), grip: box(document.querySelector('.wz-sliver-grip')), gripSeen: alpha(document.querySelector('.wz-sliver-grip')) }; })()`;
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js), shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `list-to-menu-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    // the pointer comes, rests a moment, presses, holds and lets go: as in page-edge-dec25 E2b
    const hand = async (x, y) => { await app.mouseMove(x - 40, y + 30); await sleep(40); await app.mouseMove(x, y); await sleep(80); await app.mouseDown(x, y); await sleep(90); await app.mouseUp(x, y); };
    const mid = (b) => [Math.round((b[0] + b[2]) / 2), Math.round((b[1] + b[3]) / 2)];
    for (const [theme, look] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) for (const [W, H] of [[1366, 768], [1536, 864], [1920, 1080]]) {
      const tag = `[${look} ${W}]`;
      try {
        await app.emulateDpr(1, W, H); await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme', ${J(theme)}); Storage.prototype.setItem = () => {}; null`);
        await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 30000 }).catch(() => {});
        await ev(`(() => { const W = window; W.wrizoTheme.set(${J(theme)}); const p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'lm', text: ${J(TEXT)}, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-lm', 'drafting'); W.wrizoFlushNow(); return true; })()`);
        await ev("history.replaceState(null, '', '/?reorg=1#/page/lm'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor') && !!document.querySelector('.wz-sliver-grip')", { label: 'the page', timeout: 25000 }).catch(() => {}); await sleep(1800);
        const rest = await ev(SEE), door = await ev("(() => { const e = [...document.querySelectorAll('.desk-frame-strip .wz-strip-item[data-category]')].find((x) => x.getAttribute('data-category') === 'pages') || [...document.querySelectorAll('.desk-frame-strip button')].find((b) => /pages/i.test(b.textContent + (b.getAttribute('aria-label') || ''))); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()");
        await hand(...mid(door)); await sleep(1100); const list = await ev(SEE);
        const small = W < 1600; let back = null; if (small) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await sleep(1100); back = await ev(SEE); }
        await hand(...mid((back ?? list).grip)); const by = {}; for (const ms of [250, 600, 1000, 2000]) { await sleep(ms - (by.last ?? 0)); by.last = ms; by[ms] = await ev(SEE); } await shot(`${theme}-${W}`);
        const good = (s) => s.menu && s.seen >= 0.95 && s.top && !s.list;
const told = { rest: rest.page, list: [list.list, list.page, list.grip, list.gripSeen], back: back && [back.list, back.page, back.gripSeen], 1000: by[1000], 2000: [by[2000].menu, by[2000].seen, by[2000].own, by[2000].top] };
        if (small) ok(`${tag} L1b the tab waits unseen while the list stands; Esc brings it back, and a press on it opens the menu`, list.list && list.gripSeen === 0 && !back.list && back.gripSeen > 0.5 && good(by[1000]), told);
        else ok(`${tag} L1 the list open, a press on the left tab shuts it and opens the menu, seen within a second`, list.list && !list.menu && list.gripSeen > 0.5 && good(by[1000]), told);
        // Pages again, where the rail shows beside the open menu (on a laptop the menu lies over it: Nick, Nov 25)
        const free = await ev(`(() => { const h = document.elementFromPoint(${mid(door)[0]}, ${mid(door)[1]}); return !!h && !!h.closest('.desk-frame-strip'); })()`);
        if (free) { await hand(...mid(door)); await sleep(1100); const b = await ev(SEE); ok(`${tag} L2 Pages opens the list again and the menu gives way`, b.list && !b.menu, { list: b.list, menu: b.menu }); }
      } catch (e) { ok(`${tag} ran to its end`, false, String(e).slice(0, 300)); }
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`LIST-TO-MENU-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
