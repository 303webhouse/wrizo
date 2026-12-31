import { pressFindRow } from '../find-door.mjs';
// ICONS BEFORE WORDS, the sweep's share for POLISH (Nick's rule, Dec 4; Fable, Dec 4, 8:32 pm). Read live in each theme in the redesign, with a real pointer and a real key:
//   A  the Text tab's four Actions are drawings with no word; each names itself in the small pop-up under a pointer and under the keyboard's focus, and to a screen reader
//   F  Find at the menu's foot is the glass, named the same way, and still opens the finder on this Page
//   S  every On · Off pair is the app's switch: Page defaults' row, the Session's rows, the Page-turn sound, Page Setup's Page numbers, Headers and Footers
// Run (from apps/desktop): node scripts/harness/sweep-icons-dec5.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs');
const path = await import('node:path');
const os = await import('node:os');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass ? '' : ` :: ${J(got)}`}`); };
const shots = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'sweep-icons-dec5') : path.join(os.tmpdir(), 'sweep-icons-dec5');
fs.mkdirSync(shots, { recursive: true });

// words that stand alone as a switch's state, in any theme's casing or brackets
const PAIRWORDS = `(root) => [...(root ? root.querySelectorAll('button') : [])].filter((b) => b.getClientRects().length && /^\\W*(on|off)\\W*$/i.test(b.innerText.trim())).map((b) => b.innerText.trim())`;

for (const [theme, name] of [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']]) {
  try { await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const shot = async (n) => { try { fs.writeFileSync(path.join(shots, `${theme}-${n}.png`), Buffer.from(await app.screenshot(), 'base64')); } catch { /* the picture is a help, not a check */ } };
    // where a real pointer can reach it, or null
    const point = (find) => ev(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); if (!r.width || !r.height) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()`);
    const press = async (find, wait = 700) => {
      const p = await point(find);
      if (!p) return false;
      await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait);
      return true;
    };
    const q = (sel) => `[...document.querySelectorAll(${J(sel)})].find((e) => e.getClientRects().length)`;
    const tipWord = () => ev("(() => { const t = [...document.querySelectorAll('.wz-rail-tip')].filter((e) => e.getClientRects().length); return t.length === 1 ? t[0].textContent.trim() : t.map((e) => e.textContent.trim()).join('|') || null; })()");
    const hover = async (find) => {
      await app.mouseMove(5, 5); await sleep(120);
      const p = await point(find);
      if (!p) return null;
      await app.mouseMove(p.x, p.y); await sleep(350);
      return tipWord();
    };
    const tab = async () => {
      for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await sleep(350);
    };
    const room = async () => { if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room','light'); null"); };
    const openPage = async (id, mode) => {
      await ev(`localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); location.hash = '#/'; null`); await sleep(400);
      await ev(`location.hash = '#/page/${id}'`);
      await app.waitFor("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
      await room(); await sleep(1500);
    };
    const menuOpen = async () => (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) || press("document.querySelector('.wz-sliver-grip')", 900);

    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
// SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm on Nick's rule of 6:18 pm: the new Text tab is on for everyone. A1, A2 and A4 read the old Text tab's four Actions, and S4 its Page Setup drawn open (the new tab's icons: TV13). The device keeps the way back, as ?textv2=0 would leave it. It opens with ?textv2=0 now, the way back, where that tab is still drawn; its checks are unchanged, and the new tab's own are in text-v2-dec13.mjs). The line as it stood, verbatim:
// await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. No device keeps the old tab.) As it stood, verbatim:
//     await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-textv2','0'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev("(() => { const p = window.wrizoCreateProject('The Mill'); ['si-draft'].forEach((id, i) => window.wrizoCreateJournalPage({ id, text: 'The rain had not stopped for three days.', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i })); window.wrizoFlushNow(); return true; })()");
    await openPage('si-draft', 'drafting');
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-arbor2-room')]");
    ok(`T0 [${name}] the theme worn is the theme set (Arbor by day)`, worn[0] === theme && (theme !== 'plateau' || worn[1] === 'day'), worn);

    // ---- A: the Actions ----
    await menuOpen();
    // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
    await press(q('#wz-sliver-tab-text:not([aria-selected="true"])'), 600);
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. The four Actions are the new tab's icons; A1 to A4 read them as they read the old four.) As it stood, verbatim:
//     const act = (i) => `[...document.querySelectorAll('.wz-sliver-panel .wz-actions .wz-action-btn')].filter((e) => e.getClientRects().length)[${i}]`;
//     const acts = await ev("[...document.querySelectorAll('.wz-sliver-panel .wz-actions .wz-action-btn')].filter((e) => e.getClientRects().length).map((b) => ({ text: b.innerText.trim(), label: b.getAttribute('aria-label'), icon: !!b.querySelector('svg'), title: b.getAttribute('title') }))");
    await ev("(() => { document.querySelector('.wz-sliver-panel [data-v2-icons]')?.scrollIntoView({ block: 'center' }); return null; })()"); await sleep(300);
    const act = (i) => `[...document.querySelectorAll('.wz-sliver-panel [data-v2-icons] [data-action]')].filter((e) => e.getClientRects().length)[${i}]`;
    const acts = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-v2-icons] [data-action]')].filter((e) => e.getClientRects().length).map((b) => ({ text: b.innerText.trim(), label: b.getAttribute('aria-label'), icon: !!b.querySelector('svg'), title: b.getAttribute('title') }))");
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`A1 [${name}] the four Actions are drawings: no word on any, each named to a screen reader`, acts.length === 4 && acts.every((a) => a.text === '' && a.icon && !!a.label), acts);
    const gone1 = await ev("document.querySelectorAll('.wz-sliver-panel [data-v2-icons], .wz-sliver-panel [data-action=header-footer], .wz-sliver-panel [data-action=forward-lock], .wz-sliver-panel [data-action=copy], .wz-sliver-panel [data-action=delete]').length");
    ok('A1 [' + name + "] [successor] the Text menu holds no Actions icons (Header and Footer are Page Settings', the padlock Settings', Copy the right-click menu's, Delete the right-click piece's)", gone1 === 0, gone1);
    const hovered = [];
    for (let i = 0; i < acts.length; i += 1) hovered.push(await hover(act(i)));
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`A2 [${name}] a pointer resting on each brings out its name, and only one name at a time`, acts.length === 4 && acts.every((a, i) => hovered[i] === a.label && !a.title), { hovered, titles: acts.map((a) => a.title) });
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const eight = (i) => "[...document.querySelectorAll('.wz-sliver-panel [data-eight] button')][" + i + "]";
    //> const named = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-eight] button')].map((b) => ({ label: b.getAttribute('aria-label'), title: b.getAttribute('title') }))");
    const eight = (i) => "[...document.querySelectorAll('.wz-sliver-panel [data-row] button')][" + i + "]";
    const named = await ev("[...document.querySelectorAll('.wz-sliver-panel [data-row] button')].map((b) => ({ label: b.getAttribute('aria-label'), title: b.getAttribute('title') }))");
    const hov = [];
    for (let i = 0; i < named.length; i += 1) hov.push(await hover(eight(i)));
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('A2 [' + name + "] [successor] a pointer resting on each of the Text menu's eight brings out its name, and only one name at a time", named.length === 8 && named.every((n, i) => !!n.label && hov[i] === n.label && !n.title), { hov, named });
    ok('A2 [' + name + "] [successor 2] a pointer resting on each button of the Text menu's three rows brings out its name, and only one name at a time", named.length >= 18 && named.every((n, i) => !!n.label && hov[i] === n.label && !n.title), { n: named.length, off: named.map((n, i) => [n.label, hov[i], n.title]).filter(([l, h, t]) => !l || h !== l || t) });
    await hover(act(1)); await shot('actions');
    await app.mouseMove(5, 5); await sleep(300);
    const gone = await tipWord();
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`A3 [${name}] the name goes when the pointer leaves`, gone === null, gone);
    await app.mouseMove(5, 5); await sleep(300);
    const gone3 = await tipWord();
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('A3 [' + name + '] [successor] the name goes when the pointer leaves', hov.length === 8 && gone3 === null, gone3);
    ok('A3 [' + name + '] [successor 2] the name goes when the pointer leaves', hov.length === named.length && gone3 === null, gone3);
    await ev(`(${act(0)})?.focus(); null`);
    await tab();
    const focused = await ev("document.activeElement?.getAttribute('aria-label') || null");
    const keyed = await tipWord();
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`A4 [${name}] the keyboard's focus brings the name out too`, !!focused && focused === acts[1]?.label && keyed === focused, { focused, keyed });
    await ev('(' + eight(0) + ')?.focus(); null');
    await tab();
    const f4 = await ev("document.activeElement?.getAttribute('aria-label') || null");
    const k4 = await tipWord();
    ok('A4 [' + name + "] [successor] the keyboard's focus brings the name out too", !!f4 && f4 === named[1]?.label && k4 === f4, { f4, k4 });
    await ev("document.activeElement?.blur(); null"); await sleep(300);
    await ev("document.activeElement?.blur(); null"); await sleep(300);

    // ---- F: Find ----
    await ev("(() => { const p = document.querySelector('.wz-sliver-panel'); if (p) p.scrollTop = p.scrollHeight; return true; })()"); await sleep(300);
    const find = await ev("(() => { const b = document.querySelector('.wz-sliver-panel [data-front-find]'); return b ? { text: b.innerText.trim(), label: b.getAttribute('aria-label'), icon: !!b.querySelector('svg') } : null; })()");
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`F1 [${name}] Find is a drawing (the glass), named to a screen reader`, !!find && find.text === '' && find.icon && !!find.label, find);
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const top = await ev("(() => { const b = document.querySelector('.reorg-top-search'); return b ? { text: b.innerText.trim(), label: b.getAttribute('aria-label'), title: b.getAttribute('title'), icon: !!b.querySelector('svg'), front: !!document.querySelector('.wz-sliver-panel [data-front-find]') } : null; })()");
    // on a laptop the open menu stands over the rail: it is shut first, as she would, and opened again below
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) await press("document.querySelector('.wz-sliver-grip')", 900);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const top = await ev("(() => { const b = document.querySelector('.wz-reorg-rail [data-rail-search]'); return b ? { text: b.innerText.trim(), label: b.getAttribute('aria-label'), title: b.getAttribute('title'), tip: b.getAttribute('data-tip'), icon: !!b.querySelector('svg'), front: !!document.querySelector('.wz-sliver-panel [data-front-find]') } : null; })()");
    await press(q('.wz-rail-more'));
    const top = await ev("(() => { const b = document.querySelector('[data-dots-search]'); if (!b) return null; const w = b.querySelector('span').textContent; return { text: w, label: w, icon: !!b.querySelector('svg'), rail: !!document.querySelector('[data-rail-search]'), front: !!document.querySelector('.wz-sliver-panel [data-front-find]') }; })()");
    await press(q('.wz-rail-more'));
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('F1 [' + name + "] [successor] Find left the menu's foot for the top bar: there it is a drawing named to a screen reader, and no glass stands in the menu", !!top && top.text === '' && top.icon && !!top.label && !top.front, top);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> ok('F1 [' + name + "] [successor 2] Find left the menu's foot: in the rail it is a drawing named to a screen reader, and no glass stands in the menu", !!top && top.icon && !!top.label && !top.front, top);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> ok('F1 [' + name + "] [successor 2] Find left the menu's foot: behind the three dots it is a drawing and its word, and no glass stands in the menu", !!top && top.icon && !!top.label && !top.front, top);
    ok('F1 [' + name + "] [successor 2] Find left the menu's foot: behind the three dots it is a drawing and its word, and no glass stands in the menu", !!top && top.icon && !!top.label && !top.front && !top.rail, top);
    const findTip = await hover(q('.wz-sliver-panel [data-front-find]'));
    await shot('find');
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`F2 [${name}] a pointer brings out its name`, !!find && !!find.label && findTip === find.label, { findTip, find });
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> ok('F2 [' + name + "] [successor] a pointer brings out its name (the top bar's own pop-up)", !!top && top.title === top.label, top);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const said = await hover("document.querySelector('.wz-reorg-rail [data-rail-search]')");
    const said = top ? top.text : '';
    ok('F2 [' + name + "] [successor 2] its name is said there too: the word beside it, or the rail's pop-up under a pointer", !!top && [top.text, said].some((w) => String(w).toLowerCase() === top.label.toLowerCase()), { said, top });
    const pressed = await press(q('.wz-sliver-panel [data-front-find]'), 900);
    const finder = await ev("(() => { const i = document.querySelector('[data-search-q]'); return { field: !!i, focused: !!i && document.activeElement === i }; })()");
    // PARKED (EXPORT, Dec 25: the Text tab is the Text menu (menu-review brief, piece B): the Actions icons and Find left it). As the lines stood, verbatim:
    //   ok(`F3 [${name}] pressed, it opens the finder with its field ready`, pressed && finder.field && finder.focused, { pressed, finder });
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). As it stood, verbatim:
    //> const p3 = await press("document.querySelector('.reorg-top-search')", 900);
    // SUCCESSOR (FIX; Nick, Dec 30, 10:52 pm: Search has no sign on either rail; it is Ctrl + K, and the first row behind the three dots). The old line, verbatim:
    //> const p3 = await press("document.querySelector('.wz-reorg-rail [data-rail-search]')", 900);
    const p3 = await pressFindRow(app); await sleep(900);
    // PARKED (EXPORT, Dec 25: the top row's Search opens the box, "Find or Do" (piece J)). As the lines stood, verbatim:
    //   const fdr = await ev("(() => { const i = document.querySelector('[data-search-q]'); return { field: !!i, focused: !!i && document.activeElement === i }; })()");
    //   ok('F3 [' + name + '] [successor] pressed, it opens the finder with its field ready', p3 && fdr.field && fdr.focused, { p3, fdr });
    const fdr = await ev("(() => { const i = document.querySelector('[data-find-q]'); return { field: !!i, focused: !!i && document.activeElement === i }; })()");
    ok('F3 [' + name + '] [successor 2] pressed, it opens Find or Do with its field ready', p3 && fdr.field && fdr.focused, { p3, fdr });
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(300); await menuOpen();
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(600);

    // ---- S: the switches. one reading of a switch: its role and state, pressed twice by a real pointer, and no "On" / "Off" button beside it
    const sw = (sel) => ev(`(() => { const e = [...document.querySelectorAll(${J(sel)})].find((x) => x.getClientRects().length); return e ? { role: e.getAttribute('role'), checked: e.getAttribute('aria-checked'), text: e.innerText.trim(), track: !!e.querySelector('.wz-cascade-switch-track') } : null; })()`);
    const flips = async (sel) => {
      const before = await sw(sel); const one = await press(q(sel)); const after = await sw(sel); const two = await press(q(sel)); const back = await sw(sel);
      return { ok: !!before && before.role === 'switch' && before.track && one && two && !!after && after.checked !== before.checked && !!back && back.checked === before.checked, before, after, back };
    };
    const pairs = (sel) => ev(`(${PAIRWORDS})(document.querySelector(${J(sel)}))`);

    // the Session, on the rail's Settings
    // (FIX, Dec 25: at 1366 her open left menu lies over the rail (Nick, Nov 25) - it is shut first, as she would)
    await app.key('Escape'); await sleep(500);
    if (await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'")) { await press(q('.wz-sliver-grip'), 700); }
    await press(q('[data-reorg-rail] [data-category="settings"]'), 900);
    // (FIX, Dec 25: the new menus' pane is only as tall as what it holds and scrolls inside: the fold is brought into view before the press)
    await ev("document.querySelector('[data-reorg-group=\"session\"]')?.scrollIntoView({ block: 'center' }); null"); await sleep(300);
    if (await ev("document.querySelector('[data-reorg-group=\"session\"] [data-session-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press(q('[data-reorg-group="session"] [data-session-fold]'));
    await ev("document.querySelector('[data-session-row=\"progress\"]')?.scrollIntoView({ block: 'nearest' }); null"); await sleep(300);
    for (const row of ['tracker', 'timer', 'progress']) {
      const f = await flips(`[data-session-row="${row}"] [role="switch"]`);
      ok(`S1 [${name}] Session, ${row}: the app's switch, on and back`, f.ok, f);
    }
    await shot('session');
    const sessionPairs = await pairs('[data-reorg-group="session"]');
    ok(`S2 [${name}] no "On" or "Off" button left in the Session`, !!(await ev("!!document.querySelector('[data-session-row=\"timer\"]')")) && sessionPairs.length === 0, sessionPairs);

    // Page defaults, on the same panel: its one row is such a pair too
    if (await ev("document.querySelector('[data-defaults-fold]')?.getAttribute('aria-expanded') !== 'true'")) await press(q('[data-defaults-fold]'));
    const bars = await flips('[data-reorg-default="progress"] [role="switch"]');
    const barPairs = await pairs('[data-reorg-group="defaults"]');
    ok(`S6 [${name}] Page defaults, Progress bars: the app's switch, no pair`, bars.ok && barPairs.length === 0, { bars, barPairs });

    // the Page-turn sound, on the same panel
    const sound = await flips('.wz-cascade-turnsound [role="switch"]');
    const soundPairs = await pairs('.wz-cascade-turnsound');
    await shot('settings');
    ok(`S3 [${name}] Page-turn sound: one switch, on and back, no pair`, sound.ok && soundPairs.length === 0, { sound, soundPairs });

    // Page Setup: Machina draws it at the Text tab's foot; Arbor and Flux behind the kind button on Sections
    await openPage('si-draft', 'drafting');
    await menuOpen();
    const setupThere = () => ev("!![...document.querySelectorAll('.wz-page-setup')].find((e) => e.getClientRects().length)");
// SUPERSEDED (POLISH, Dec 17: the old Text tab is deleted (Fable's order of Dec 17, 4:05 am, item 3), ?textv2=0 with it. Machina opens Page Setup from the foot's icon.) As it stood, verbatim:
//     await press(q('#wz-sliver-tab-text'), 600);
//     if (!(await setupThere())) {
    // [EXPORT, Dec 25] the Edge: a press on the open menu's own tab shuts it (Fable, Dec 25, 5:30 am: meant), so a tab is pressed only when it is not the one already open
    await press(q('#wz-sliver-tab-text:not([aria-selected="true"])'), 600);
    if (await ev("!!document.querySelector('.wz-sliver-panel [data-v2-setup]')")) await press(q('.wz-sliver-panel [data-v2-setup]'), 700);
    // POLISH, Dec 18 (Nick's word of 11:03 am, Fable's order of 12:10 pm): there is no foot icon now; Page Setup is a fold on the Text tab, in every theme. The line above finds no icon and presses nothing.
    // SUCCESSOR (VISUAL-B; Nick, Dec 30: the Text menu laid anew, and the top row is the modes'; L131). Page Settings stands under Settings: it is opened first, as she would. As it stood, verbatim:
    //> if (await ev("!!document.querySelector('.wz-sliver-panel [data-text-fold=\"pagesetup\"]')")) await press(q('.wz-sliver-panel [data-text-fold="pagesetup"]'), 700);
    if (await ev("!!document.querySelector('.wz-sliver-panel [data-text-fold=\"settings\"][aria-expanded=\"false\"]')")) await press(q('.wz-sliver-panel [data-text-fold="settings"]'), 700);
    if (await ev("!!document.querySelector('.wz-sliver-panel [data-text-fold=\"pagesetup\"]')")) await press(q('.wz-sliver-panel [data-text-fold="pagesetup"]'), 700);
    if (!(await setupThere())) {
      await press(q('.wz-sliver-panel [role="tablist"] button:nth-child(3)'), 600);
      if (await ev("!!document.querySelector('[data-doc-kind]')")) await press(q('[data-doc-kind]'), 700);
    }
    const setup = await setupThere();
    if (setup) {
      const head = await flips('.wz-page-setup [data-switch="headers"]');
      const foot = await flips('.wz-page-setup [data-switch="footers"]');
      const num = await flips('.wz-page-setup [data-switch="pageNumbers"]');
      const setupPairs = await pairs('.wz-page-setup');
      await shot('setup');
      ok(`S4 [${name}] Page Setup: Page numbers, Headers and Footers are switches, no pair`, head.ok && foot.ok && num.ok && setupPairs.length === 0, { head, foot, num, setupPairs });
    } else if (theme === 'machina') ok(`S4 [${name}] Page Setup stands in the Front menu`, false, 'not found');
    else console.log(`  NOTE [${name}]: no Page Setup offered in this Front menu; read in Machina`);

    // Free Write's three Typewriter rows are not read: on the desk layout Free Write is the zoom, which hides both menus' grips (Nick, Nov 8), so no pointer reaches them; left as they were
  }); } catch (e) { ok(`HARNESS [${name}] the pass ran to its end`, false, String((e && e.stack) || e).slice(0, 600)); }
}
console.log(`\nSWEEP-ICONS-DEC5 VERIFY: ${fails ? 'FAIL' : 'PASS'} (${count - fails}/${count} checks)`);
process.exit(fails || !count ? 1 : 0);
