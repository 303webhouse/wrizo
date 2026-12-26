// A NEW WRITER ON A PHONE (MOBILE-B; Fable, Dec 26, 7:13 am: finds 2, 4 and 5 of the walk). F1: "Full Screen" on the first screen can be pressed. F2: the sign-in's fields are 16 px. T1-T3: at 390 wide with the keys
// up (the window 544 high) and down, the top row stands in two short lines at most and her words begin straight under it, in Free Write (both looks) and in Draft. N1-N3: at 360 wide her Page's long name keeps ten
// letters and ends in dots, and every button of the row is on the screen (on a Project's Page too). D1: a desk at 1366 is as it was.
// FRAMES: $RUNNER_TEMP/suite/mobile-b-phone-front (else the OS temp).
// Run (from apps/desktop, after build:web): node scripts/harness/phone-front-dec26.mjs (a box turn, or Actions)
import { mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FRAMES = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'mobile-b-phone-front');
mkdirSync(FRAMES, { recursive: true });
const EXPECTED = 11;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const frame = async (name) => writeFileSync(path.join(FRAMES, `${name}.jpg`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'));
    const size = (w, h) => app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });

    // the first screen a new phone meets (WS_ANON: a device with no account, as phone-front-dec6 asks for one)
    process.env.WS_ANON = '1';
    await size(390, 844);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await app.reload();
    await soft("!!document.querySelector('.wz-phonefront-signin')", 30000);
    await sleep(1500);
    const full = await ev(`(() => { const e = document.querySelector('.wz-fullscreen-toggle'); if (!e) return null; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { shown: r.width > 2, pressable: h === e || e.contains(h), on: String(h && h.className).slice(0, 40) }; })()`);
    ok('F1 the first screen: the phone front stands, and Full Screen can be pressed (or does not stand)', (await ev("!!document.querySelector('.wz-phonefront')")) && (!full || !full.shown || full.pressable), full);
    await ev("document.querySelector('.wz-phonefront-signin')?.click(); null"); await soft("!!document.querySelector('.wz-popout input[name=email]')", 10000); await sleep(800);
    const fonts = await ev("[...document.querySelectorAll('.wz-popout .wz-field')].map((e) => parseFloat(getComputedStyle(e).fontSize))");
    ok('F2 the sign-in fields are 16 px, so an iPhone does not zoom into them', Array.isArray(fonts) && fonts.length >= 2 && fonts.every((f) => f >= 16), fonts);

    process.env.WS_ANON = '0';

    // her Page
    const seed = async (theme, mode) => {
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`);
      await app.reload();
      await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
      await ev(`(() => { window.wrizoCreateJournalPage({ id: 'p1', text: 'Bartholomew keeps the long valley hives. ', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p1', '${mode}'); window.wrizoFlushNow(); return null; })()`);
    };
    const open = async (h) => {
      await size(390, 844);
      await ev("location.hash = '#/'; null"); await sleep(600);
      await ev("location.hash = '#/page/p1'; null");
      await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);
      await ev("document.querySelector('.forward-only-editor')?.focus(); null");
      await size(390, h); await sleep(1200);
    };
    const measure = () => ev(`(() => {
      const nav = document.querySelector('.page > .sprint-nav'), page = document.querySelector('.mode-page'), ed = document.querySelector('.forward-only-editor');
      if (!nav || !page || !ed) return null;
      const n = nav.getBoundingClientRect(), p = page.getBoundingClientRect();
      const s = getSelection(); let c = null; if (s && s.rangeCount) { const r = s.getRangeAt(0).getBoundingClientRect(); const b = r.height ? r : (s.anchorNode && s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode?.parentElement)?.getBoundingClientRect(); if (b) c = { top: Math.round(b.top), bottom: Math.round(b.bottom) }; }
      const tabs = [...nav.querySelectorAll('.mode-tab:not(.deferred)')].filter((e) => e.getBoundingClientRect().width > 2).length;
      // every button of the row on the screen; her name's room against its first ten letters and the dots
      const off = [...nav.querySelectorAll('button, a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && (r.left < -1 || r.right > innerWidth + 1); }).map((e) => e.textContent.trim().slice(0, 14));
      const nm = nav.querySelector('.crumb-here'); let name = null;
      if (nm) { const cs = getComputedStyle(nm), cx = document.createElement('canvas').getContext('2d'); cx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; const r = nm.getBoundingClientRect(); name = { room: Math.round(r.width), ten: Math.ceil(cx.measureText(nm.textContent.slice(0, 10) + '…').width), dots: cs.textOverflow === 'ellipsis', cut: nm.scrollWidth > nm.clientWidth, onScreen: r.left >= 0 && r.right <= innerWidth }; }
      return { win: innerHeight, row: Math.round(n.height), rowBottom: Math.round(n.bottom), pageTop: Math.round(p.top), caret: c, tabs, off, name, rowSideways: nav.scrollWidth - nav.clientWidth, sideways: document.documentElement.scrollWidth - innerWidth };
    })()`);
    const type = async () => { for (const line of ['My mother kept bees for thirty years.', 'The second hive woke late this spring.', 'I stood in her veil with the smoker going out.']) { await app.typeKeys(line); await app.typeKeys('\n'); await sleep(400); } await sleep(1200); };

    for (const [n, theme] of [[1, 'machina'], [2, 'plateau']]) {
      await seed(theme, 'journal'); await open(544);
      const before = await measure();
      await frame(`${theme}-freewrite-keys-up`);
      await type();
      const after = await measure();
      await frame(`${theme}-freewrite-written`);
      ok(`T${n}a ${theme}, keys up, Free Write: the row is short and her words begin straight under it`, !!before && before.row <= 100 && before.pageTop - before.rowBottom <= 20 && !!before.caret && before.caret.top - before.rowBottom <= 80 && before.sideways <= 1, before);
      ok(`T${n}b ${theme}: after three lines her caret is above the keys`, !!after && !!after.caret && after.caret.bottom <= 544 && after.pageTop === before.pageTop, after);
    }
    await seed('machina', 'drafting'); await open(844);
    const d = await measure();
    await frame('machina-draft');
    ok('T3 Draft on a phone: the row is short with its modes, her Page begins under it and its format bar, nothing sideways', !!d && d.row <= 100 && d.tabs >= 4 && d.pageTop - d.rowBottom <= 60 && d.sideways <= 1, d);

    // 360 wide, a long name: loose in each look, then a Page inside a Project (its row has the most buttons)
    for (const [n, theme, inProject] of [[1, 'machina', false], [2, 'plateau', false], [3, 'machina', true]]) {
      await seed(theme, 'drafting');
      if (inProject) await ev("(() => { const pr = window.wrizoCreateProject('The Long Valley Almanac'); window.wrizoPatchEntry('p1', { projectId: pr.id }); window.wrizoFlushNow(); return null; })()");
      await size(360, 640);
      await ev("location.hash = '#/'; null"); await sleep(600); await ev("location.hash = '#/page/p1'; null");
      await soft("!!document.querySelector('.forward-only-editor, .mode-page [contenteditable]') && !document.querySelector('.wz-splash')", 30000);
      await sleep(1500);
      const m = await measure();
      await frame(`${theme}-360${inProject ? '-project' : ''}`);
      ok(`N${n} 360 wide, ${theme}${inProject ? ', a Page in a Project' : ''}: her name keeps ten letters and ends in dots; every button of the row is on the screen`, !!m && !!m.name && m.name.room >= m.name.ten && m.name.dots && m.name.onScreen && m.off.length === 0 && m.rowSideways <= 1 && m.sideways <= 1, m);
    }

    await ev("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null"); await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev("(() => { window.wrizoCreateJournalPage({ id: 'p2', text: 'One line.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' }); localStorage.setItem('wrizo-mode-page-p2', 'journal'); window.wrizoFlushNow(); return null; })()");
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p2'; null"); await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1500);
    const desk = await ev("({ framed: !!document.querySelector('.desk-frame'), pad: getComputedStyle(document.querySelector('.mode-scroll')).paddingTop })");
    ok('D1 at 1366 the desk stands as it did: Free Write holds her first line below the top', desk.framed && parseFloat(desk.pad) > 60, desk);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nPHONE-FRONT-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
