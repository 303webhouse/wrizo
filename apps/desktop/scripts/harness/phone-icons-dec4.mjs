// THE PHONE'S FIVE ICONS (Fable, Dec 4, 8:32 pm, from Nick's "Icons before words": "MOBILE-B, the phone's own: Wall · List, Sketch, Add Photo (a camera), Add Card as its icon alone, Undo in Sketch.").
// The head's rule: "Every icon-only item names itself in a small pop-up on hover and on keyboard focus, and to a screen reader. Nothing changes shape or grows a word on hover."
//
// The phone at 390x844 in Arbor, Flux and Machina (each theme read back from <html data-dress>), light room chosen. Real pointer and real Tab key.
//   P0              each theme is worn
//   BOARD-<theme>   Wall and List are icons alone, named to a screen reader, 48 px or more, and List still turns the Board into the list
//   CARD-<theme>    Add Card is its icon alone (Flux names it "Add node"), and it still opens the sheet for this Board
//   SHEET-<theme>   Sketch and Add Photo are icons alone, two different pictures, and Add Photo still asks for a picture; Sketch still opens the pad
//   UNDO-<theme>    Undo is an icon alone, off while there is nothing to take back, and it still takes the last line back
//   TIP-<theme>     none of the five shows its pop-up at rest; each shows it, whole on the screen and nothing's shape changed, on Tab and under a pointer;
//                   and on a touch screen a tap leaves no pop-up behind
//   PICK-<theme>    (Fable, Dec 4, 10:41 pm) inside a Doc in Send To's place list, Back is its arrow alone, named, with its pop-up, and it goes back
//
// Run: node apps/desktop/scripts/harness/phone-icons-dec4.mjs   (Actions, or a box turn)
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

await withHarness(async (app) => {
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "if (location.pathname.indexOf('/m/') === 0 && !/[?&]anew/.test(location.search)) history.replaceState(history.state, '', location.pathname + (location.search ? location.search + '&' : '?') + 'anew=0' + location.hash);" });   // THE OLD FRAME, asked for by name (MOBILE-B, Dec 27; Fable, 4:41 am: the new phone is the phone; `?anew=0` keeps the old frame, which still serves the tablet, and this check reads it)
  const js = (e) => app.evalJs(e);
  const until = async (expr, ms = 8000) => { const end = Date.now() + ms; while (Date.now() < end) { try { if (await js(`!!(${expr})`)) return true; } catch { /* the page is changing */ } await sleep(120); } return false; };

  /** What a control shows and says. `shown` is innerText: a hidden pop-up is not in it. */
  const read = (sel) => js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); const s = e.querySelector('svg');
    return { shown: e.innerText.trim(), name: e.getAttribute('aria-label'), pic: s ? s.innerHTML : '', w: Math.round(r.width), h: Math.round(r.height) }; })()`);
  const iconOnly = (r, name) => !!r && r.shown === '' && !!r.pic && r.name === name && r.w >= 48 && r.h >= 48;
  const at = (sel) => js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel) => {
    if (!(await until(`document.querySelector(${J(sel)})`))) return false;
    const p = await at(sel); if (!p) return false;
    await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(350); return true;
  };

  /** The pop-up of one control: how it shows (visible, its words, whole on the screen and not cut by a scrolling box), and the control's own size. */
  const tip = (sel) => js(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const t = e.querySelector('.mc-tip'); const b = e.getBoundingClientRect(); const size = Math.round(b.width) + 'x' + Math.round(b.height);
    if (!t) return { shows: false, size };
    const cs = getComputedStyle(t); const r = t.getBoundingClientRect(); let whole = r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { if (getComputedStyle(a).overflowY === 'visible' && getComputedStyle(a).overflowX === 'visible') continue; const c = a.getBoundingClientRect(); if (r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1) whole = false; }
    return { shows: cs.visibility === 'visible' && Number(cs.opacity) > 0.9, words: t.textContent, whole, size }; })()`);
  const tabTo = async (sel) => { for (let i = 0; i < 40; i += 1) { if (await js(`document.activeElement === document.querySelector(${J(sel)})`)) return true; await app.key('Tab'); await sleep(40); } return false; };
  /** At rest, on Tab, under a pointer. */
  const tipOf = async (sel, name) => {
    await app.mouseMove(1, 1); await js('document.activeElement && document.activeElement.blur && document.activeElement.blur(); true'); await sleep(250);
    const rest = await tip(sel);
    const reached = await tabTo(sel); await sleep(350);
    const keys = await tip(sel);
    await js('document.activeElement && document.activeElement.blur && document.activeElement.blur(); true'); await sleep(250);
    const p = await at(sel); if (p) await app.mouseMove(p.x, p.y); await sleep(450);
    const hover = await tip(sel);
    await app.mouseMove(1, 1); await sleep(150);
    const good = (s) => !!s && s.shows && s.words === name && s.whole && s.size === rest?.size;
    return { ok: !!rest && !rest.shows && reached && good(keys) && good(hover), name, rest, reached, keys, hover };
  };

  /** A finger on a touch screen: after the tap the control is still under it, and no pop-up stays. */
  const tapped = async (sel) => {
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await sleep(400);
    await js('document.activeElement && document.activeElement.blur && document.activeElement.blur(); true');
    const p = await at(sel);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] });
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(600);
    const state = await js(`({ touch: matchMedia('(hover: none) and (pointer: coarse)').matches, under: document.querySelector(${J(sel)}).matches(':hover') })`);
    const after = await tip(sel);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
    await app.emulateDpr(1, 390, 844); await sleep(400);
    return { ...state, shows: after?.shows };
  };

  let phoneAt = '';
  const phone = async (hash) => {
    phoneAt = `${app.base}/m/index.html#${hash}`;
    await app.cdp('Page.navigate', { url: 'about:blank' }); await sleep(100);
    await app.cdp('Page.navigate', { url: phoneAt });
    await until("document.querySelector('#mc-main')", 20000);
    await sleep(700);
  };

  for (const [theme, T] of THEMES) {
    // the desk first: her theme and a Board with two Cards, through the app's own seams
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await js(`localStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
    await js(`(() => { window.wrizoCreateJournalPage({ id: 'pi-board', text: 'Wall', pageType: 'board', createdAt: '2026-04-04T00:00:00.000Z', source: 'page', origin: 'loose', boxes: [{ id: 'c1', kind: 'text', x: .1, y: .1, w: .3, h: .12, z: 1, text: 'The flood' }, { id: 'c2', kind: 'text', x: .5, y: .2, w: .3, h: .12, z: 2, text: 'The ferry' }] }); window.wrizoFlushNow(); return true; })()`);
    await app.emulateMedia([{ name: 'prefers-color-scheme', value: 'light' }]);
    await app.emulateDpr(1, 390, 844);

    await phone('/board/pi-board/wall');
    const dress = await js("document.documentElement.getAttribute('data-dress')");
    ok(`P0 [${T}] the theme is worn`, dress === theme, dress);

    // ---- the Board ----
    const wall = await read('[data-as="wall"]'), list = await read('[data-as="list"]');
    // SUCCESSOR (FIX, Jan 1: L137 calls a Card a Note). The old line:
    //> const addName = theme === 'flux' ? 'Add node' : 'Add Card';
    const addName = theme === 'flux' ? 'Add node' : 'Add Note';
    const add = await read('[data-add-card]');
    const tips = [];
    tips.push(await tipOf('[data-as="wall"]', 'Wall'));
    tips.push(await tipOf('[data-as="list"]', 'List'));
    tips.push(await tipOf('[data-add-card]', addName));
    const touch = await tapped('[data-as="wall"]');
    await press('[data-as="list"]');
    const turned = await until("location.hash.endsWith('/list') && document.querySelector('.mc-boardroom ul.mc-list .mc-card')", 5000);
    ok(`BOARD-${T} Wall and List are icons alone, named, 48 px or more, and List turns the Board into the list`, iconOnly(wall, 'Wall') && iconOnly(list, 'List') && wall.pic !== list.pic && turned, { wall, list, turned });
    await press('[data-add-card]');
    const opened = await until("document.querySelector('[data-send-to]')", 5000);
    ok(`CARD-${T} Add Card is its icon alone, and it opens the sheet for this Board`, iconOnly(add, addName) && opened && (await js("document.querySelector('[data-send-to]').textContent.includes('Wall')")), { add, opened });

    // ---- the sheet, from the Desk ----
    await phone('/desk');
    await press('.mc-plus');
    await until("document.querySelector('[data-sketch]')", 5000);
    const sketch = await read('[data-sketch]'), photo = await read('button[data-photo]');
    tips.push(await tipOf('[data-sketch]', 'Sketch'));
    tips.push(await tipOf('button[data-photo]', 'Add Photo'));
    await js("window.__asked = 0; document.querySelector('input[data-photo-input]')?.addEventListener('click', (e) => { window.__asked += 1; e.preventDefault(); }); true");
    await press('button[data-photo]');
    const asked = await js('window.__asked');
    await press('[data-sketch]');
    const pad = await until("document.querySelector('canvas[data-sketch-page]')", 8000);
    ok(`SHEET-${T} Sketch and Add Photo are icons alone and each does its job`, iconOnly(sketch, 'Sketch') && iconOnly(photo, 'Add Photo') && sketch.pic !== photo.pic && asked === 1 && pad, { sketch, photo, asked, pad });

    // ---- Undo ----
    await sleep(500);
    const inked = () => js("(() => { const c = document.querySelector('canvas[data-sketch-page]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n += 1; return n; })()");
    const undo = await read('[data-undo]');
    const offAtFirst = await js("!!document.querySelector('[data-undo]')?.disabled");
    const blank = await inked();
    const c = await js("(() => { const r = document.querySelector('canvas[data-sketch-page]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; })()");
    const mouse = (type, x, y, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x: Math.round(x), y: Math.round(y), button: 'left', buttons, clickCount: 1 });
    await mouse('mousePressed', c.x + c.w * 0.2, c.y + c.h * 0.3, 1);
    for (let i = 1; i <= 8; i += 1) await mouse('mouseMoved', c.x + c.w * (0.2 + i * 0.07), c.y + c.h * (0.3 + i * 0.04), 1);
    await mouse('mouseReleased', c.x + c.w * 0.76, c.y + c.h * 0.62, 0);
    await sleep(500);
    const drawn = await inked();
    tips.push(await tipOf('[data-undo]', 'Undo'));
    await press('[data-undo]');
    await sleep(400);
    const taken = await inked();
    ok(`UNDO-${T} Undo is an icon alone, off with nothing to take back, and it takes the last line back`, iconOnly(undo, 'Undo') && offAtFirst && drawn > blank && taken === blank, { undo, offAtFirst, blank, drawn, taken });

    const bad = tips.filter((t) => !t.ok);
    const said = (s) => `${s?.shows ? 'shown' : 'hidden'}${s?.whole === false ? ' CUT' : ''}`;
    const media = await js("['(hover: hover)', '(hover: none)', '(pointer: fine)', '(pointer: coarse)'].filter((m) => matchMedia(m).matches).join(' ')");
    ok(`TIP-${T} each of the six names itself on Tab and under a pointer, never at rest, and a tap leaves none`, tips.length === 6 && bad.length === 0 && touch.touch && touch.under && !touch.shows,
      { bad: bad.map((t) => `${t.name}: reached=${t.reached} rest=${said(t.rest)} tab=${said(t.keys)} pointer=${said(t.hover)}`), touch, media });

    // ---- the place list's Back, inside a Doc with no Board (made only now, so the sheet above is the one a bare desk opens)
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.waitFor("typeof window.wrizoCreateProject === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams', timeout: 20000 });
    await js(`(() => { const p = window.wrizoCreateProject('The Mill', 'fiction'); window.wrizoCreateJournalPage({ id: 'pi-page', text: 'Chapter One', createdAt: '2026-04-05T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: 0 }); window.wrizoFlushNow(); return true; })()`);
    await app.emulateDpr(1, 390, 844);
    await phone('/desk');
    await press('.mc-plus');
    await press('[data-change]');
    if (!(await js("!!document.querySelector('.mc-pick-back')"))) await press('[data-place-doc]');
    const inside = await until("document.querySelector('.mc-pick-back')", 5000);
    const back = await read('.mc-pick-back');
    const backTip = await tipOf('.mc-pick-back', 'Back');
    await press('.mc-pick-back');
    const out = await until("!document.querySelector('.mc-pick-back') && document.querySelector('[data-place-doc]')", 5000);
    ok(`PICK-${T} the place list's Back is its arrow alone, named, and it goes back to the list`, inside && iconOnly(back, 'Back') && backTip.ok && out,
      { inside, back, tip: { reached: backTip.reached, rest: said(backTip.rest), tab: said(backTip.keys), pointer: said(backTip.hover) }, out });
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name}${c.pass ? '' : '\n     ' + String(c.detail).slice(0, 900)}`);
const EXPECTED = 21;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nPHONE-ICONS-DEC4 VERIFY: PASS (${checks.length} checks)` : `\nPHONE-ICONS-DEC4 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED})`}`);
process.exit(pass ? 0 : 1);
