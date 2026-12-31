// 44 px TO PRESS ON A TOUCH SCREEN (MOBILE-B; Fable, Dec 26, 1:18 pm: "44 px to press round every one you listed, on a touch screen. The drawing keeps its size."). The ones listed on the tablet walk: her Page's
// name, New Note, Export, Search, a Card's three dots, the Export window's close and download, the Themes menu's Light and Dark. Each is pressed at 21 px above, below, left and right of its middle.
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-targets-dec26.mjs (a box turn, or Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 5;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => { const now = new Date().toISOString(); window.wrizoCreateJournalPage({ id: 'p1', text: 'My mother kept bees.', createdAt: now, origin: 'loose', source: 'page' }); window.wrizoCreateJournalPage({ id: 'bd', text: '', pageType: 'board', source: 'page', origin: 'loose', boxes: [{ id: 'c1', kind: 'text', x: 0.2, y: 0.2, w: 0.4, h: 0.1, z: 1, text: 'The smoker.' }], createdAt: now }); localStorage.setItem('wrizo-mode-page-p1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    // whether each of the four points 21 px from a target's middle lands on it
    const reach = (sel) => ev(`(() => { const list = [...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }); return list.slice(0, 6).map((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const miss = [[0, -21], [0, 21], [-21, 0], [21, 0]].filter(([dx, dy]) => { const h = document.elementFromPoint(x + dx, y + dy); return !(h === e || e.contains(h)); }).map((p) => p.join(',')); return { what: (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 20), size: [Math.round(r.width), Math.round(r.height)], miss }; }); })()`);
    const whole = (got) => got.length > 0 && got.every((g) => g.miss.length === 0);
    const coarse = await ev("matchMedia('(pointer: coarse)').matches");
    await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'page', timeout: 30000 }); await sleep(1800);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> const top = [...await reach('.reorg-top-name-btn'), ...await reach('.reorg-top-notes'), ...await reach('.reorg-top-search')];
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const top = [...await reach('.reorg-top-name-btn'), ...await reach('.wz-reorg-rail [data-rail-search]')];
    const top = [...await reach('.reorg-top-name-btn'), ...await reach('.wz-reorg-rail [data-category=reorg-docs]')];
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> ok('T1 the top row on a touch screen: her Page\'s name, New Note, Export and Search each take a finger 44 px across and down', coarse && top.length >= 4 && whole(top), { coarse, top });
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> ok('T1 [successor] on a touch screen: her Page\'s name in the top row and the rail\'s Search each take a finger 44 px across and down', coarse && top.length >= 2 && whole(top), { coarse, top });
    ok('T1 [successor] on a touch screen: her Page\'s name in the top row and the rail\'s first place each take a finger 44 px across and down', coarse && top.length >= 2 && whole(top), { coarse, top });
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> await ev("document.querySelector('[data-top-export]')?.click(); null"); await app.waitFor("!!document.querySelector('[data-export-close]')", { label: 'export', timeout: 15000 }); await sleep(1200);
    await ev("document.querySelector('[data-mode-key=\"publish\"]')?.click(); null"); await sleep(1800); await ev("[...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') || e.title || e.textContent).replace(/\\s+/g, ' ').trim().startsWith('Opens the Export'))?.click(); null"); await app.waitFor("!!document.querySelector('[data-export-close]')", { label: 'export', timeout: 15000 }); await sleep(1200);
    const ex = [...await reach('[data-export-close]'), ...await reach('[data-export-back]'), ...await reach('.wz-export-quick')];
    ok('T2 the Export window: back, close and each way\'s download take 44 px', ex.length >= 3 && whole(ex), ex);
    await ev("document.querySelector('[data-export-close]')?.click(); null"); await sleep(900);
    await ev("location.hash = '#/page/bd'; null"); await app.waitFor("!!document.querySelector('.board-canvas [data-box-id]')", { label: 'board', timeout: 20000 }); await sleep(1200);
    const c = await ev("(() => { const r = document.querySelector('.board-canvas [data-box-id]').getBoundingClientRect(); return { x: r.left + 30, y: r.top + r.height / 2 }; })()");
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [c] }); await sleep(700); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900);
    let dots = await reach('.board-card-more');
    if (!dots.length) { await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [c] }); await sleep(60); await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(900); dots = await reach('.board-card-more'); }
    const low = await ev("(() => { const b = document.querySelector('.board-canvas [data-box-id]').getBoundingClientRect(); const h = document.elementFromPoint(b.right - 1, b.bottom - 1); return String(h && (h.className?.baseVal ?? h.className)).slice(0, 40); })()");
    ok('T3 a chosen Card\'s three dots take 44 px, and its corner for sizing stays its own', dots.length >= 1 && dots[0].miss.filter((m) => m === '0,-21' || m === '21,0').length === 0 && !/board-card-more/.test(low), { dots, low });
    await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'page', timeout: 20000 }); await sleep(1500);
    await ev("document.querySelector('.wz-strip-item[data-category=theme]')?.click(); null"); await app.waitFor("!!document.querySelector('.wz-tone-seg button')", { label: 'themes', timeout: 15000 }); await sleep(1500);
    const tones = await reach('.wz-tone-seg > button');
    ok('T4 the Themes menu\'s Light, Dark and the clock take 44 px', tones.length >= 2 && tones.every((g) => !g.miss.includes('0,-21') && !g.miss.includes('0,21') && g.size[0] >= 44), tones);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await app.emulateDpr(1, 1366, 768);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.reorg-top-search')", { label: 'page', timeout: 20000 }); await sleep(1500);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.wz-reorg-rail [data-rail-search]')", { label: 'page', timeout: 20000 }); await sleep(1500);
    await ev("location.hash = '#/'; null"); await sleep(500); await ev("location.hash = '#/page/p1'; null"); await app.waitFor("!!document.querySelector('.wz-reorg-rail .wz-rail-more')", { label: 'page', timeout: 20000 }); await sleep(1500);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> const desk = await ev("(() => { const e = document.querySelector('.reorg-top-search'); return { after: getComputedStyle(e, '::after').content, h: Math.round(e.getBoundingClientRect().height) }; })()");
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const desk = await ev("(() => { const e = document.querySelector('.wz-reorg-rail [data-rail-search]'), n = document.querySelector('.wz-reorg-rail [data-category=reorg-docs]'); return { after: getComputedStyle(e, '::after').content, h: Math.round(e.getBoundingClientRect().height), next: n ? Math.round(n.getBoundingClientRect().height) : 0 }; })()");
    const desk = await ev("(() => { const e = document.querySelector('.wz-reorg-rail [data-category=reorg-docs]'), n = document.querySelector('.wz-reorg-rail [data-category=theme]'); return { after: getComputedStyle(e, '::after').content, h: Math.round(e.getBoundingClientRect().height), next: n ? Math.round(n.getBoundingClientRect().height) : 0 }; })()");
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; New Note, Export and Search left it, Search to the rail, Export's door to Publish). The old line, verbatim:
    //> ok('D1 with a mouse nothing changes: no added reach, the same drawing', (desk.after === 'none' || desk.after === 'normal') && desk.h <= 30, desk);
    ok('D1 with a mouse nothing changes: no added reach, the same drawing', (desk.after === 'none' || desk.after === 'normal') && desk.h <= desk.next + 2, desk);
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-TARGETS-DEC26 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
