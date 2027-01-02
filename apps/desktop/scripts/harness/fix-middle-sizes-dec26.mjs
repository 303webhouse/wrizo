// THE MIDDLE SIZES: a small laptop, a tablet on its side (FIX; fable-orders/middle-sizes/brief.md, numbers 1, 2 and 6; Nick's yes, Dec 26 6:52 pm; number 4 still waits). From 1,100 to
// 1,600 wide it is the desktop app, her letters at 16 points, and a menu or a list never makes them smaller: it lies over the desk and the Page's empty margin;
// where that is too little the sheet slides aside, whole; only where even that is too little is it painted smaller.
//   M1  at rest her 12 pt paints as 16 px
//   M2  with each Front menu, each Back menu and each list of the rail her letters keep that size
//   M3  no menu and no tab covers a letter of hers
//   M4  shut again, the Page stands where it stood
//   M12 at 1366 and wider a Front or Back menu's icons stand flush against the sheet, never on it; at 1280 the Front menu's (Fable, Dec 27, 1:30)
//   M11 the opening notice stands 220 wide (her words allowing) and on no letter
//   M10 nothing on the desk has to be dragged sideways
//   M9  turning the tablet (1180 x 820 to 820 x 1180 and back) keeps her Page, her caret's line in sight and her letters
//   M8  at rest her tabs stand against the Page, never on it
//   M7  in a window under 700 px high the Page stands 28 px higher than it did
//   M6  an open menu's icons stand beside it: on neither the menu nor outside the window
//   M5  at 1601 and wider and at 900 and narrower not one pixel changes (the numbers recorded from the start: L127's join with the tablet tips and small-laptop)
//   (and on a tablet on its side, 1180 x 820 under a finger)
// Widths 1366, 1440, 1536, 1280; looks machina, plateau (Arbor), flux, nomad. MIDDLE_WIDTHS and MIDDLE_LOOKS narrow it for a quick run.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_ACCOUNT_FOLD: '1' });
import fs from 'node:fs';
import path from 'node:path';
const { withHarness } = await import('../runtime-verify.mjs');
// pictures for the eye, on a runner: kept with its files
const FRAMES = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'frames') : null;
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
const checks = [], ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS  ' : 'FAIL  ') + name + (pass || detail === undefined ? '' : '  ' + J(detail).slice(0, 900))); };
const HEIGHT = { 1280: 720, 1366: 768, 1440: 900, 1536: 864 };
const WIDTHS = (process.env.MIDDLE_WIDTHS || '1366,1440,1536,1280').split(',').map(Number);
const LOOKS = (process.env.MIDDLE_LOOKS || 'machina,plateau,flux,nomad').split(',');
const FRONT = ['text', 'sections', 'names', 'ink', 'figures'], BACK = ['plan', 'notes', 'feedback', 'export'];
const LISTS = ['reorg-projects', 'reorg-docs', 'plan', 'reorg-unfiled', 'trash', 'journal', 'theme', 'settings'];
const WORDS = 'Maren Oake stood on the third stair and counted what floated: two chairs, the bread board, one of the good spoons, a hat that was not theirs. She counted them again, because the number was wrong.';
const TEXT = Array.from({ length: 14 }, () => WORDS).join('\n\n');

// her letters as painted, the sheet, and every menu or tab that stands over one of her letters
const LOOK = `(() => {
  const ed = document.querySelector('.desk-frame-stage .mode-page .forward-only-editor'), row = ed?.querySelector('.wz-row'), page = ed?.closest('.mode-page');
  if (!row) return null;
  const k = ed.getBoundingClientRect().width / ed.offsetWidth, p = page.getBoundingClientRect();
  const letters = [];
  for (const r of ed.querySelectorAll('.wz-row')) { const g = document.createRange(); g.selectNodeContents(r); for (const b of g.getClientRects()) if (b.width > 2 && b.bottom > 0 && b.top < innerHeight) letters.push(b); }
  const seen = (e) => { const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return null; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null; };
  const over = [];
  for (const sel of ['.wz-sliver-panel[data-open="true"]', '.wz-tutor-panel[data-open="true"]', '.wz-cascade-panel:not([data-visible="false"])', '.wz-cascade-survey', '.wz-sliver-grip', '.wz-tutor-grip', '.wz-pgedge button']) {
    for (const e of document.querySelectorAll(sel)) {
      const r = seen(e); if (!r) continue;
      const hit = letters.filter((l) => l.left < r.right - 1 && l.right > r.left + 1 && l.top < r.bottom - 1 && l.bottom > r.top + 1);
      if (hit.length) over.push(sel.replace(/[.\\[].*?(?=$)/, (m) => m.slice(0, 24)) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' over ' + hit.length + ' (words ' + Math.round(Math.min(...hit.map((l) => l.left))) + '-' + Math.round(Math.max(...hit.map((l) => l.right))) + ')');
    }
  }
  // an open menu's icons stand between the Page and the menu: on neither the menu nor outside the window
  const panels = [...document.querySelectorAll('.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"]')].map(seen).filter(Boolean);
  const lost = [...document.querySelectorAll('.wz-pgedge button')].map(seen).filter(Boolean).filter((r) => r.left < -1 || r.right > innerWidth + 1 || panels.some((p) => Math.min(r.right, p.right) - Math.max(r.left, p.left) > 6 && Math.min(r.bottom, p.bottom) - Math.max(r.top, p.top) > 6)).map((r) => Math.round(r.left) + '-' + Math.round(r.right));
  // at rest each tab stands against the Page, never on it
  const on = [...document.querySelectorAll('.wz-sliver-grip, .wz-tutor-grip')].map(seen).filter(Boolean).filter((r) => Math.min(r.right, p.right) - Math.max(r.left, p.left) > 2).map((r) => Math.round(r.left) + '-' + Math.round(r.right));
  // nothing in the desk stands wider than its own box (a bar to drag sideways)
  const wide = [...document.querySelectorAll('.desk-frame-host *, .desk-frame-host')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1 && seen(e)).map((e) => String(e.className).split(' ')[0].slice(0, 30) + ' ' + e.scrollWidth + '/' + e.clientWidth);
  // the notice a look shows on its first opening: how wide it stands, and whether it lies on a letter
  const nb = document.querySelector('.wz-mode-notice'), nr = nb && seen(nb);
  const note = nr ? { w: Math.round(nr.width), right: Math.round(nr.right), words: Math.round(Math.max(0, ...letters.map((l) => l.right))), over: letters.some((l) => l.left < nr.right - 1 && l.right > nr.left + 1 && l.top < nr.bottom - 1 && l.bottom > nr.top + 1) } : null;
  // the icons that stand ON her sheet while a menu is open (they stand beside it, flush, where the window has the room)
  const laid = panels.length ? [...document.querySelectorAll('.wz-pgedge button')].map(seen).filter(Boolean).filter((r) => Math.min(r.right, p.right) - Math.max(r.left, p.left) > 2).map((r) => Math.round(r.left) + '-' + Math.round(r.right)) : [];
  return { laid, note, wide, on, lost, px: Math.round(parseFloat(getComputedStyle(row).fontSize) * k * 100) / 100, page: [Math.round(p.left), Math.round(p.top), Math.round(p.width)], over,
    open: !!document.querySelector('.wz-sliver-panel[data-open="true"], .wz-tutor-panel[data-open="true"], .wz-cascade-panel:not([data-visible="false"])') };
})()`;
const SHUT = "(() => { for (const s of ['.wz-sliver-grip[aria-expanded=\"true\"]', '.wz-tutor-grip[aria-expanded=\"true\"]']) document.querySelector(s)?.click(); document.querySelector('[data-reorg-rail] [data-category][aria-pressed=\"true\"]')?.click(); })(); true";

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (n) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${n}.png`), Buffer.from(await app.screenshot(), 'base64')); };
    // a tablet on its side: the same desk, under a finger
    const begin = async (theme, w, h, finger = false) => {
      await app.cdp('Emulation.setTouchEmulationEnabled', finger ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
      if (finger) await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); else await app.emulateDpr(1, w, h);
      await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','0'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); true`);
      await app.reload();
      await app.waitFor('!!window.wrizoCreateDrawer', { timeout: 30000, label: 'up' });
      await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'past the splash' });
      await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('The Ninth Boat', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
        for (const [i, id] of ['m1', 'm2'].entries()) { window.wrizoCreateJournalPage({ id, origin: 'project', createdAt: '2026-04-01T00:00:0' + i + '.000Z', text: ${J(TEXT)} }); window.wrizoPatchEntry(id, { projectId: set.id, pageSettings: { name: 'Chapter ' + (i + 1) } }); }
        window.wrizoFlushNow(); return true; })()`);
      await ev("localStorage.setItem('wrizo-mode-page-m1', 'drafting'); location.hash = '#/page/m1'; true");
      await app.waitFor("!!document.querySelector('.desk-frame-stage .mode-page .forward-only-editor .wz-row')", { timeout: 30000, label: 'her Page' });
      await app.waitFor("!document.querySelector('.wz-splash')", { timeout: 30000, label: 'past the splash' });
      await sleep(1500);
      await ev(SHUT); await sleep(900);
    };
    const AT = LOOKS.flatMap((theme) => WIDTHS.map((w) => ({ theme, w, h: HEIGHT[w], finger: false }))).concat(LOOKS.map((theme) => ({ theme, w: 1180, h: 820, finger: true })));
    let notes = 0;
    for (const { theme, w, h, finger } of AT) {
      const at = `[${theme} ${w}${finger ? ' finger' : ''}]`; await begin(theme, w, h, finger);
      if (finger) ok(`${at} premise: the pointer is a finger`, await ev("matchMedia('(pointer: coarse)').matches"));
      const rest = await ev(LOOK), open = {};
      const PIC = w === 1366 || w === 1280 || finger, pic = async (n) => { if (PIC) await shot(`middle-${theme}-${w}-${n}`); };
      await pic('rest');
      ok(`${at} M1 at rest her 12 pt paints as 16 px`, !!rest && Math.abs(rest.px - 16) <= 0.05, rest);
      ok(`${at} M8 at rest her tabs stand against the Page, never on it`, !!rest && rest.on.length === 0, rest && { on: rest.on, page: rest.page });
      for (const tab of FRONT.concat(BACK)) {
        const there = await ev(`!!window.wrizoOpenMenuAt(${J(tab)})`); if (!there) continue;
        await sleep(800); const s = await ev(LOOK); if (s?.open) open[tab] = s;
        if (tab === 'text' || tab === 'feedback') await pic(tab);
        await ev(SHUT); await sleep(700);
      }
      for (const c of LISTS) {
        const there = await ev(`(() => { const b = document.querySelector('[data-reorg-rail] [data-category="${c}"]'); if (!b) return false; b.click(); return true; })()`); if (!there) continue;
        await sleep(800); const s = await ev(LOOK); if (s?.open) open['list ' + c] = s;
        if (c === 'reorg-docs') await pic('pages');
        await ev(SHUT); await sleep(700);
      }
      const many = Object.keys(open).length;
      //> (FIX; Fable, Dec 27, 1:30 and 1:59: a Front or Back menu may have the sheet painted up to three hundredths smaller where that makes it stand whole beside it. As it stood:) const small = Object.fromEntries(Object.entries(open).filter(([, s]) => !rest || Math.abs(s.px - rest.px) > 0.05).map(([n, s]) => [n, s.px]));
      const small = Object.fromEntries(Object.entries(open).filter(([n, s]) => !rest || (n.startsWith('list ') ? Math.abs(s.px - rest.px) > 0.05 : s.px < rest.px * 0.97 - 0.02 || s.px > rest.px + 0.05)).map(([n, s]) => [n, s.px]));
      ok(`${at} M2 her letters keep their size under every menu and list (${many} opened)`, many >= 10 && Object.keys(small).length === 0, { rest: rest?.px, small, many });
      // SUCCESSOR (FIX; Nick, Dec 30: in Nomad a menu may lie over her words; nothing else may, and no other look's menu). The old line, verbatim:
      //> const covered = Object.fromEntries(Object.entries({ rest, ...open }).filter(([, s]) => s && s.over.length).map(([n, s]) => [n, s.over]));
      const mayCover = /nomad/i.test(at) ? (x) => !/^\.wz-(sliver|tutor)-panel/.test(x) : () => true;
      const covered = Object.fromEntries(Object.entries({ rest, ...open }).filter(([, s]) => s && s.over.filter(mayCover).length).map(([n, s]) => [n, s.over.filter(mayCover)]));
      // SUCCESSOR (FIX; Nick, Dec 30: in Nomad a menu may lie over her words; nothing else may, and no other look's menu). The old line, verbatim:
      //> ok(`${at} M3 no menu and no tab covers a letter`, Object.keys(covered).length === 0, covered);
      ok(`${at} M3 no menu and no tab covers a letter (Nomad's menus may)`, Object.keys(covered).length === 0, covered);
      const astray = Object.fromEntries(Object.entries(open).filter(([, s]) => s.lost.length).map(([n, s]) => [n, s.lost]));
      ok(`${at} M6 an open menu's icons stand beside it, on neither the menu nor outside the window`, Object.keys(astray).length === 0, astray);
      const sideways = Object.fromEntries(Object.entries({ rest, ...open }).filter(([, s]) => s && s.wide.length).map(([n, s]) => [n, s.wide]));
      ok(`${at} M10 nothing on the desk has to be dragged sideways`, Object.keys(sideways).length === 0, sideways);
      if (rest?.note) { notes += 1; ok(`${at} M11 the opening notice stands 220 wide where her words leave it, and on no letter`, !rest.note.over && (rest.note.w >= 200 || rest.note.words + 216 > w), rest.note); }
      // M12: at 1366 and wider the sheet stands whole beside a Front or Back menu; at 1280 beside the Front one
      if (!finger) { const on = Object.fromEntries(Object.entries(open).filter(([n, s]) => !n.startsWith('list ') && (w >= 1366 || ['text', 'sections', 'names', 'ink', 'figures'].includes(n)) && s.laid.length).map(([n, s]) => [n, s.laid])); ok(`${at} M12 the open menu's icons stand flush against the sheet, never on it`, Object.keys(on).length === 0, on); }
      const back = await ev(LOOK);
      ok(`${at} M4 shut again, the Page stands where it stood`, !!back && !!rest && J(back.page) === J(rest.page) && back.px === rest.px, { rest: rest?.page, back: back?.page });
    }
    // M7: a short window gives her words the band of desk that stood above the Page
    for (const theme of LOOKS) for (const [w, h] of [[1366, 625], [1280, 590]]) {
      await begin(theme, w, h);
      const g = await ev("(() => { const bar = document.querySelector('.chrome-top.sprint-nav').getBoundingClientRect(), host = document.querySelector('.desk-frame-host'), stage = document.querySelector('.desk-frame-stage').getBoundingClientRect(), page = document.querySelector('.desk-frame-stage .mode-page').getBoundingClientRect(); return { bar: Math.round(bar.bottom), host: Math.round(host.getBoundingClientRect().top), pad: getComputedStyle(host).paddingTop, stage: Math.round(stage.top), page: Math.round(page.top), tall: Math.round(page.height), k: getComputedStyle(document.querySelector('.desk-frame-stage')).getPropertyValue('--wz-k') }; })()");
      const why = await ev("(() => { const out = []; for (let e = document.querySelector('.desk-frame-stage .mode-page'); e && e !== document.documentElement; e = e.parentElement) { const r = e.getBoundingClientRect(), c = getComputedStyle(e); out.push(String(e.className).split(' ')[0].slice(0, 22) + ' ' + Math.round(r.top) + ' m' + c.marginTop + ' p' + c.paddingTop + (c.position === 'static' ? '' : ' ' + c.position.slice(0, 3))); } const bar = document.querySelector('.chrome-top.sprint-nav'); out.push('bar ' + Math.round(bar.getBoundingClientRect().top) + '-' + Math.round(bar.getBoundingClientRect().bottom) + ' ' + getComputedStyle(bar).position); return out; })()");
      console.log(`  M7 ${theme} ${w}x${h} gap ${g.page - g.bar} ${J(why)}`);
      // (her Page's top as it stood, on 802c020eb: machina 108, Arbor 107, Flux 108, Nomad 114)
      // SUCCESSOR (FIX, Jan 1: Arbor’s top bar is 2 px taller with its new letters: the 28 px of desk are still hers, and the Page starts 2 px lower). The old line:
      //> ok(`[${theme} ${w} x ${h}] M7 28 px of the desk above the Page are hers`, g.page <= { machina: 80, plateau: 79, flux: 80, nomad: 86 }[theme] + 1, g);
      ok(`[${theme} ${w} x ${h}] M7 28 px of the desk above the Page are hers`, g.page <= { machina: 80, plateau: 81, flux: 80, nomad: 86 }[theme] + 1, g);
      await shot(`middle-${theme}-${w}x${h}-short`);
    }

    ok('M11 (premise) the opening notice was met', notes > 0, notes);

    // M9: turning the tablet keeps her Page, her line and her letters (the brief's number 5)
    const AT_CARET = "(() => { const ed = document.querySelector('.desk-frame-stage .mode-page .forward-only-editor'); if (!ed) return null; const rows = [...ed.querySelectorAll('.wz-row')], sel = getSelection(), n = sel && sel.rangeCount && ed.contains(sel.anchorNode) ? sel.anchorNode : null, row = n ? rows.findIndex((r) => r === n || r.contains(n)) : -1, b = row >= 0 ? rows[row].getBoundingClientRect() : null, k = ed.getBoundingClientRect().width / ed.offsetWidth; return { hash: location.hash, row, seen: !!b && b.bottom > 0 && b.top < innerHeight, px: rows[0] ? Math.round(parseFloat(getComputedStyle(rows[0]).fontSize) * k * 100) / 100 : null, w: innerWidth, h: innerHeight }; })()";
    const turn = async (w, h) => { await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true }); await sleep(2200); return ev(AT_CARET); };
    for (const theme of LOOKS) {
      await begin(theme, 1180, 820, true);
      const spot = await ev("(() => { const r = [...document.querySelectorAll('.desk-frame-stage .mode-page .forward-only-editor .wz-row')].filter((x) => x.textContent.trim().length > 20)[9]; r.scrollIntoView({ block: 'center' }); const b = r.getBoundingClientRect(); return [Math.round(b.left + 60), Math.round(b.top + 10)]; })()");
      await sleep(700); await app.mouseMove(spot[0], spot[1]); await app.mouseDown(spot[0], spot[1]); await sleep(20); await app.mouseUp(spot[0], spot[1]); await sleep(900);
      const side = await ev(AT_CARET), up = await turn(820, 1180), upright = (await ev(LOOK))?.wide ?? ['no page']; await shot(`middle-${theme}-820-turned`); const again = await turn(1180, 820); await shot(`middle-${theme}-1180-turned-back`);
      console.log(`  TURN ${theme} ${J({ side, up, again })}`);
      ok(`[${theme}] M9 turning the tablet keeps her Page, her line and her letters`, !!side && !!up && !!again && side.row >= 0 && up.hash === side.hash && again.hash === side.hash && up.row === side.row && again.row === side.row && up.seen && again.seen && up.px >= 14.5 && Math.abs(again.px - side.px) <= 0.05, { side, up, again });
      // what sticks out of the Page's scroller, turned and then opened upright afresh
      const STICKS = "(() => { const sc = document.querySelector('.desk-frame-stage .mode-scroll'); if (!sc) return null; const k = sc.getBoundingClientRect().width / sc.offsetWidth, edge = sc.getBoundingClientRect().left + sc.clientLeft + sc.clientWidth * k; return { w: sc.scrollWidth + '/' + sc.clientWidth, out: [...sc.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > edge + 1).slice(0, 6).map((e) => e.tagName + '.' + String(e.getAttribute('class') || '').slice(0, 40) + ' in ' + String(e.parentElement.getAttribute('class') || e.parentElement.tagName).slice(0, 40) + ' ' + e.offsetWidth + ' +' + Math.round((e.getBoundingClientRect().right - edge) / k)) }; })()";
      await turn(820, 1180); const turned = await ev(STICKS); await begin(theme, 820, 1180, true); const fresh = await ev(STICKS);
      console.log(`  STICKS ${theme} turned ${J(turned)} fresh ${J(fresh)}`);
      ok(`[${theme}] M10 turned upright, nothing has to be dragged sideways`, upright.length === 0, upright);
    }

    // M5: what stands outside the middle sizes is what it was
    // (recorded on the start, 925d3c8cd, on a runner)
    const KEPT = { 1920: { rest: [17.71, 461, 108, 999], menu: [17.71, 461, 108, 999] }, 1601: { rest: [16.72, 329, 108, 943], menu: [14.5, 454, 108, 818] }, 900: { rest: [10.99, 140, 108, 620], menu: [10.93, 356, 108, 617] } };
    for (const [w, h] of [[1920, 970], [1601, 900], [900, 700]]) {
      await begin('machina', w, h); const rest = await ev(LOOK); await ev("window.wrizoOpenMenuAt('text'); true"); await sleep(900); const menu = await ev(LOOK);
      const got = { rest: [rest.px, ...rest.page], menu: [menu.px, ...menu.page] };
      console.log(`  KEPT ${w}: ${J(got)}`);
      ok(`[${w}] M5 not one pixel changes`, J(got) === J(KEPT[w]), { got, was: KEPT[w] });
    }
  });
} catch (e) { ok('the run ended by itself', false, String(e?.stack || e).slice(0, 500)); }
const fails = checks.filter((x) => !x).length;
console.log(`\nFIX-MIDDLE-SIZES-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${checks.length - fails}/${checks.length})`);
process.exit(fails ? 1 : 0);
