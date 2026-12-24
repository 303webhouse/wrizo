// nomad-menus-live.mjs - TWO FLAWS IN NOMAD'S MENUS (Fable, Dec 5, 12:53 am: "Your two 'seen': yes, one small tip for both, red first for the right-click"; Fable, Dec 2: orange text on the day
// room's sand is about 2:1, so a choice there is ink with the hand-stroked orange underline). A fresh device asks for Nomad in the day room (both read back from <html>), takes a Page, and every
// gesture is real input, read from what is on screen:
//   D1   the Front menu, Settings, Themes and the Back menu: no word anywhere in them is drawn orange.
// SUPERSEDED (POLISH, Dec 5; Fable, 3:07 pm: Page-turn sound is a switch, `89ea2761b`): the line as it stood, verbatim:
// //   D2   the chosen Pages Kind, Margins and Page-turn sound say so with ink and the orange underline.
//   D2   the chosen Pages Kind and Margins say so with ink and the orange underline; Page-turn sound is one switch that says on or off.
//   G0   premise: a right-click on the bare ground right of her page is Nomad's (it opens the Back menu).
//   G1   a right-click on bare space INSIDE the open Back menu is left to the browser.
//   G2   and inside the open Front menu.
// Run: node scripts/harness/nomad-menus-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const PAGE = 'nomad-menus';
const ORANGE = 'rgb(255, 152, 0)';
// every drawn word under `sel`, with the orange ones named
const WORDS = (sel) => `(() => { let n = 0; const orange = [];
  for (const root of document.querySelectorAll(${JSON.stringify(sel)})) for (const el of root.querySelectorAll('*')) {
    if (![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
    const b = el.getBoundingClientRect(), s = getComputedStyle(el); if (b.width < 2 || b.height < 2 || s.visibility === 'hidden' || s.fontSize === '0px') continue;
    n++; if (s.color === '${ORANGE}') orange.push(el.textContent.trim().slice(0, 24) + ' <' + String(el.className).slice(0, 60) + '>'); }
  return { words: n, orange }; })()`;
const CHOSEN = (sel) => `(() => [...document.querySelectorAll(${JSON.stringify(sel)})].filter((el) => el.getBoundingClientRect().width > 2).map((el) => { const s = getComputedStyle(el), u = getComputedStyle(el, '::after');
  return { text: el.textContent.trim(), color: s.color, line: u.content !== 'none' && /255, 152, 0/.test(u.backgroundImage) }; }))()`;
const inked = (c) => c.color !== ORANGE && c.line;
// a point inside `panel` where nothing but the panel's own ground lies, and where the pointer really lands
const BARE = (panel) => `(() => { const p = document.querySelector(${JSON.stringify(panel)}); if (!p) return null; const r = p.getBoundingClientRect();
  for (let y = Math.min(r.bottom, innerHeight) - 14; y > r.top + 60; y -= 12) for (let x = r.left + 14; x < r.right - 14; x += 24) {
    const el = document.elementFromPoint(x, y); if (!el || !el.closest(${JSON.stringify(panel)})) continue;
    if (el.closest('input, textarea, select, button, a, label, [contenteditable], [role=menu], [role=dialog], [role=row], .wz-row')) continue;
    return { x: Math.round(x), y: Math.round(y), on: String(el.className).slice(0, 60) }; }
  return null; })()`;

await withHarness(async (app) => {
  const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel) => {
    const p = await app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; const b = el.getBoundingClientRect(); if (!b.width) return null; const x = b.left + b.width / 2, y = b.top + b.height / 2; const hit = document.elementFromPoint(x, y); return hit && el.contains(hit) ? { x: Math.round(x), y: Math.round(y) } : null; })()`);
    if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(700); return true; };
  const away = async () => { await app.mouseMove(960, 300); await sleep(400); };
  const reset = async () => { await app.key('Escape'); await sleep(200); await app.key('Escape'); await app.evalJs('document.activeElement && document.activeElement.blur()'); await away(); await sleep(500); };
  const rightClick = async (p) => {
    await app.evalJs("window.__ctx = null; if (!window.__ctxOn) { window.__ctxOn = 1; window.addEventListener('contextmenu', (e) => { window.__ctx = { taken: e.defaultPrevented }; }); }");
    await app.mouseMove(p.x, p.y);
    await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'right', buttons: 2, clickCount: 1 });
    await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'right', buttons: 0, clickCount: 1 });
    await sleep(500);
    return app.evalJs('window.__ctx');
  };

  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: PAGE, text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  // the day room, asked the way the Room row asks (<html data-room>), then her page opens in it; read back below
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1600);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await away();
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");

  const seen = {}; const chosen = {};
  // G0 first, while no menu is open: bare ground right of the page
  const page = await app.evalJs("(() => { const r = document.querySelector('.mode-page').getBoundingClientRect(); return { right: r.right, top: r.top }; })()");
  const ground = { x: Math.round(page.right + 140), y: 620 };
  const g0 = await rightClick(ground);
  const opened = await soft("!!document.querySelector('.wz-tutor-panel[data-open=\"true\"]')", 4000);
  ok('G0 premise: a right-click on the bare ground right of her page is Nomad\'s and opens the Back menu', g0?.taken === true && opened, JSON.stringify({ g0, opened, ground }));
  await sleep(700); await away();
  seen.back = await app.evalJs(WORDS('.wz-tutor-panel'));
  const back = await app.evalJs(BARE('.wz-tutor-panel'));
  const g1 = back ? await rightClick(back) : null;
  ok('G1 a right-click on bare space inside the open Back menu is left to the browser', !!back && g1?.taken === false, JSON.stringify({ back, g1 }));
  await reset();

  await app.keyCombo('['); await sleep(1100); await away();
  seen.front = await app.evalJs(WORDS('.wz-sliver-panel'));
  // PARKED, NOT DELETED (NOMAD N2 mend B, Dec 21: Pages Kind is one of the Text tab's parts, shown when her press picks its glyph). As it stood:
  //>chosen.kind = await app.evalJs(CHOSEN(".wz-sliver-page-kind .wz-page-setup-chip[aria-checked='true']"));
  // the successor's press scrolls the menu to what it presses first (mend I: a menu taller than its room scrolls inside itself), then lands it by the pointer as press() does
  const reach = async (sel) => { await app.evalJs(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (el) el.scrollIntoView({ block: 'nearest' }); })()`); await sleep(200); return press(sel); };
  await reach(".wz-sliver-panel .nomad-part[data-part='kind']"); await away();
  chosen.kind = await app.evalJs(CHOSEN(".wz-sliver-page-kind .wz-page-setup-chip[aria-checked='true']"));
  // SUPERSEDED (POLISH, Dec 16; Fable's order of 6:20 pm: the new Text tab is on for everyone, and there Page Setup opens from an icon at the tab's foot, so Margins is read with it open and it is shut again for G2). The line below is as it stood; the two presses are new.
// SUPERSEDED (POLISH, Dec 18; Nick's word of 11:03 am, Fable's order of 12:10 pm: Page Setup is a fold on the Text tab, no foot icon). As it stood, verbatim:
//   const setupIcon = '.wz-sliver-panel [data-v2-setup]';
  const setupIcon = '.wz-sliver-panel [data-text-fold="pagesetup"]';
  // PARKED, NOT DELETED (NOMAD N2 mend I, Dec 21: Page Setup can stand under the cut of a menu taller than its room). As it stood:
  //>await press(setupIcon); await away();
  await reach(setupIcon); await away();
  chosen.margins = await app.evalJs(CHOSEN(".wz-sliver-panel .wz-page-setup-chip[aria-checked='true']:not([data-page-kind])"));
  // PARKED, NOT DELETED (as above). As it stood:
  //>await press(setupIcon); await away();
  await reach(setupIcon); await away();
  const front = await app.evalJs(BARE('.wz-sliver-panel'));
  const g2 = front ? await rightClick(front) : null;
  ok('G2 and inside the open Front menu', !!front && g2?.taken === false, JSON.stringify({ front, g2 }));
  await reset();

  await press('.nomad-here');
  const toSettings = await press(".wz-strip-foot .wz-strip-item[data-category='settings']");
  await away();
  seen.settings = await app.evalJs(WORDS('.wz-cascade-panel'));
  // SUPERSEDED (POLISH, Dec 5; Fable, 3:07 pm: the switch has no chosen chip to find): the line as it stood, verbatim:
  // chosen.sound = await app.evalJs(CHOSEN(".wz-cascade-turnsound button[aria-pressed='true']"));
  const SOUND = "[...document.querySelectorAll('.wz-cascade-turnsound [role=\"switch\"]')].filter((el) => el.getBoundingClientRect().width > 2).map((el) => ({ text: el.textContent.trim(), checked: el.getAttribute('aria-checked') }))";
  chosen.sound = await app.evalJs(SOUND);
  // the mutant: the same switch saying neither on nor off
  await app.evalJs("(() => { const el = document.querySelector('.wz-cascade-turnsound [role=\"switch\"]'); if (el) { el.dataset.was = el.getAttribute('aria-checked'); el.removeAttribute('aria-checked'); } return null; })()");
  const soundMutant = await app.evalJs(SOUND);
  await app.evalJs("(() => { const el = document.querySelector('.wz-cascade-turnsound [role=\"switch\"]'); if (el) el.setAttribute('aria-checked', el.dataset.was); return null; })()");
  await reset();

  await press('.nomad-here');
  const toThemes = await press(".wz-strip-foot .wz-strip-item[data-category='theme']");
  await away();
  seen.themes = await app.evalJs(WORDS('.wz-cascade-panel'));
  await reset();

  const orange = Object.entries(seen).flatMap(([where, v]) => (v?.orange ?? []).map((w) => `${where}: ${w}`));
  ok('D1 by day no word in the Front menu, Settings, Themes or the Back menu is drawn orange', worn[0] === 'nomad' && worn[1] === 'light' && toSettings && toThemes && ['front', 'settings', 'themes', 'back'].every((k) => (seen[k]?.words ?? 0) >= 3) && orange.length === 0,
    JSON.stringify({ worn, words: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v?.words])), orange }));
  // SUPERSEDED (POLISH, Dec 5; Fable, 3:07 pm): the line as it stood, verbatim:
  // ok('D2 the chosen Pages Kind, Margins and Page-turn sound are ink with the orange underline', ['kind', 'margins', 'sound'].every((k) => (chosen[k]?.length ?? 0) >= 1 && chosen[k].every(inked)), JSON.stringify(chosen));
  // SUPERSEDED (VISUAL-B, Dec 23; walk row 10, Title Case). The line as it stood, verbatim:
  //> const says = (m) => m?.length === 1 && /Page-turn sound/.test(m[0].text) && (m[0].checked === 'true' || m[0].checked === 'false');
  const says = (m) => m?.length === 1 && /Page-Turn Sound/.test(m[0].text) && (m[0].checked === 'true' || m[0].checked === 'false');
  ok('D2 [switch successor] the chosen Pages Kind and Margins are ink with the orange underline, and Page-turn sound is one switch that says on or off', ['kind', 'margins'].every((k) => (chosen[k]?.length ?? 0) >= 1 && chosen[k].every(inked)) && says(chosen.sound), JSON.stringify(chosen));
  ok('D2 (mutant) a switch that says neither on nor off is caught', soundMutant?.length === 1 && !says(soundMutant), JSON.stringify(soundMutant));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 5 ? `NOMAD-MENUS-LIVE VERIFY: PASS (${checks.length} checks)` : `NOMAD-MENUS-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length >= 5 ? 0 : 1);
