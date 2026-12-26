// SUPERSEDED IN PART (POLISH, Dec 13: the house rule, Title Case on buttons: "Full Screen", "Sign Out", "Log Out", "Ask Before Deleting", "Delete My Account", "Download Everything"; Fable, 6:55 am, item 2).
// The lines below stood as follows, verbatim (line numbers are those of the file before this header); the live lines carry the new words:
//   42: return { worn: document.documentElement.getAttribute('data-theme'), full: read('Full screen'), out: read('Sign out'), bar: box('.chrome-top.sprint-nav'), plate: box('.machina2-nameplate') };
//   66: for (const [word, r] of [['Full screen', m.full], ['Sign out', m.out]]) {
// "FULL SCREEN" AND "SIGN OUT" ON A NARROW DESK (POLISH; seen by VISUAL-B; Fable, Dec 3, 3:25 pm: "at 900 px wide in Machina and Arbor they sit on the dark header and can hardly be read. Check it on main, then
// mend it, red first, with the contrast measured"). Read live on the redesign as it ships (?reorg=1), signed in (the account answer is stood in for), on a Page.
//
//   H1  each of the two can be read: its words at 4.5:1 or more against what is drawn behind it
//   H2  each can be seen and hit by a pointer
//   H3  neither lies over another control
//   H4  Machina's name plate still sits on its bar
//   H5  at 1366, where the corner holds the "...", Arbor's and Machina's bar is still drawn flush at the window's top
//   H6  Arbor and Machina, scrolled down: the words are not left lying over the bar (the check's own Machina Page loads scrolled by 48 px)
//   H7  Arbor and Machina, on a screen with no top bar (Drawers at 900): the words stand fixed in the corner as before
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/header-corner-dec3.mjs
// READS BOTH ROOMS (Fable, Dec 4: the harness pins Arbor's and Machina's room to night; this file runs whole by night, then whole by day, each read back).
import { bothRooms } from './helpers/both-rooms.mjs';
await bothRooms(import.meta.url);
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// PARKED (Fable, Dec 24, L117: the harness's own server signs in 'test-user', and this check's stand-in signed in somebody else on the same device; where the start's emptying met the app's own note late, her Page was set aside for the first account, as it should be, and there was no Page to look at: 11 red lines, one launch in two). As it stood:
//>if (s.includes('/auth/me')) return Promise.resolve(new Response(JSON.stringify({ id: 'harness-user', email: '' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
const ACCOUNT = `(() => { const real = window.fetch.bind(window); window.fetch = (u, o) => { const s = String(u?.url || u);
  if (s.includes('/auth/me')) return Promise.resolve(new Response(JSON.stringify({ id: 'test-user', email: '' }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  if (s.includes('/api/')) return Promise.reject(new Error('offline (header check)'));
  return real(u, o); }; })()`;
const PROBE = `(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const g = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (top, under) => [0, 1, 2].map((i) => Math.round(top[i] * top[3] + under[i] * (1 - top[3])));
  const lum = (c) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const read = (word) => { const b = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === word && e.getBoundingClientRect().width > 1); if (!b) return null;
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const stack = document.elementsFromPoint(x, y); const mine = stack.findIndex((e) => e === b || b.contains(e));
    const layers = []; for (const e of stack.slice(Math.max(mine, 0))) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    let ground = [255, 255, 255]; for (let i = layers.length - 1; i >= 0; i -= 1) ground = over(layers[i], ground);
    const ink = over(rgba(getComputedStyle(b).color), ground);
    const others = [];
    for (const px of [r.left + 2, x, r.right - 2]) for (const e of document.elementsFromPoint(px, y)) { const c = e.closest('button, a, input, select, [role="button"], [role="tab"]'); if (c && c !== b && !others.includes(c)) others.push(c); }
    return { ratio: ratio(ink, ground), ink, ground, hit: mine === 0, box: [r.left, r.top, r.right, r.bottom].map(Math.round), over: others.map((c) => (c.textContent.trim() || c.getAttribute('aria-label') || c.className).slice(0, 30)) }; };
  const box = (s) => { const e = [...document.querySelectorAll(s)].find((n) => n.getBoundingClientRect().height > 1); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
  return { worn: document.documentElement.getAttribute('data-theme'), full: read('Full Screen'), out: read('Sign Out'), bar: box('.chrome-top.sprint-nav'), plate: box('.machina2-nameplate') };
})()`;

// scroll the window and every scroller to `to`; answers how far the document could be scrolled
const SCROLL = (to) => `(() => { const all = [document.scrollingElement, ...document.querySelectorAll('*')].filter((e) => e && e.scrollHeight > e.clientHeight + 1 && (e === document.scrollingElement || /auto|scroll/.test(getComputedStyle(e).overflowY))); let room = 0; for (const e of all) { room = Math.max(room, e.scrollHeight - e.clientHeight); e.scrollTop = ${to}; } return room; })()`;
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: ACCOUNT });
  // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
  //> await app.emulateDpr(1, 900, 700);
  await app.emulateDpr(1, 600, 700);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev("window.wrizoCreateJournalPage({ id: 'hc-1', text: 'The ferry\\nWords.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page' }); window.wrizoFlushNow(); null");

  for (const [theme, name] of [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']]) {
    await app.waitFor("!!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-mode-page-hc-1', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/hc-1'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 20000 }).catch(() => {});
    await sleep(1800);
    await ev(SCROLL('0'));
    await sleep(600);
    const m = await ev(PROBE);
    for (const [word, r] of [['Full Screen', m.full], ['Sign Out', m.out]]) {
      ok(`H1 [${name}]: "${word}" reads at 4.5:1 or more`, m.worn === theme && !!r && r.ratio >= 4.5, { worn: m.worn, r });
      ok(`H2 [${name}]: "${word}" can be seen and hit`, !!r && r.hit, r);
      ok(`H3 [${name}]: "${word}" lies over no other control`, !!r && r.over.length === 0, r);
      console.log(`MEASURE [${name}] ${word}: ${r ? `${r.ratio}:1 ink ${r.ink} on ${r.ground} over ${JSON.stringify(r.over)}` : 'not found'}`);
    }
    if (theme !== 'flux') {
      const room = await ev(SCROLL('e.scrollHeight'));
      await sleep(600);
      const down = await ev(PROBE);
      const fine = (r) => !r || r.box[3] <= 0 || (r.ratio >= 4.5 && r.over.length === 0);
      ok(`H6 [${name}]: scrolled down, neither word is left lying over the page's bar (they leave with the page, or still read and cover nothing)`, room > 20 && fine(down.full) && fine(down.out), { room, full: down.full, out: down.out });
      await ev(SCROLL('0'));
    }
    if (theme === 'machina') ok(`H4 [${name}]: the name plate sits on the bar`, !!m.bar && !!m.plate && (m.plate[1] + m.plate[3]) / 2 > m.bar[1] && (m.plate[1] + m.plate[3]) / 2 < m.bar[3], { bar: m.bar, plate: m.plate });
    if (theme !== 'flux') {
      await app.emulateDpr(1, 1366, 768);
      await sleep(1500);
      const wide = await ev(PROBE);
      ok(`H5 [${name}]: at 1366 the bar is still drawn flush at the window's top`, !!wide.bar && Math.abs(wide.bar[1]) <= 1, { bar: wide.bar });
      // SUPERSEDED (MOBILE-B, Dec 26, one app at every width: the desk stands from 640 px (Fable, Dec 26, 12:12 am), so the old narrow look is read below 640). As it stood:
      //> await app.emulateDpr(1, 900, 700);
      await app.emulateDpr(1, 600, 700);
      await ev("location.hash = '#/drawers'; null");
      await sleep(1500);
      const away = await ev("(() => { const c = document.querySelector('[data-corner-inline]'); return { at: location.hash, worn: document.documentElement.getAttribute('data-theme'), bar: !!document.querySelector('.chrome-top.sprint-nav'), position: c ? getComputedStyle(c).position : null }; })()");
      ok(`H7 [${name}]: on a screen with no top bar (Drawers) the words stand fixed in the corner as before`, away.at === '#/drawers' && away.worn === theme && !away.bar && away.position === 'fixed', away);
    }
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nHEADER-CORNER-DEC3 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nHEADER-CORNER-DEC3 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
