// WHAT SHE SELECTS CAN BE READ (Nick, Jan 1, 1:32 pm, of Arbor by night: "Highlighting in dark mode hides the text and creates weird orange lines"). In every theme, by day and by night, on a light page and on a dark one: the selected words against the
// wash under them, as the browser will paint them, at 4.5 to 1 or better; and no lines over or under them.
//   S1 to S4  one line a theme                         S5  her drag over a line selects it, and it stays selected
// Run (the Actions harness, WS_CI_RUNNER=1):  node apps/desktop/scripts/harness/selection-read-jan1.mjs
import { hand } from '../nomad-hand.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const READ = `(() => {
  const num = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const over = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
  const lum = (c) => { const f = (v) => { const x = v / 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const e = document.querySelector('.forward-only-editor'), s = getComputedStyle(e, '::selection'), layers = [];
  for (let n = e; n; n = n.parentElement) layers.push(num(getComputedStyle(n).backgroundColor));
  let page = { r: 0, g: 0, b: 0, a: 1 }; for (const l of layers.reverse()) page = over(l, page);
  const wash = over(num(s.backgroundColor), page), ink = over(num(s.color), wash), a = lum(ink), b = lum(wash);
  return { ratio: Math.round(((Math.max(a, b) + .05) / (Math.min(a, b) + .05)) * 10) / 10, lines: s.textDecorationLine, page: document.documentElement.dataset.page };
})()`;
await hand('SELECTION-READ-JAN1', 5, async (k) => {
  const { app, ev, ok } = k; await k.window(1536, 864, 1); await k.fresh();
  await ev("(() => { window.wrizoCreateJournalPage({ id: 'sel-1', text: 'The ferry left at six with nobody on it but the dog. Maren counted the boats twice and wrote the number on her hand, because nobody at the harbor would believe her without one.', createdAt: '2026-12-01T00:00:00.000Z', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()");
  for (const [n, theme, name] of [['S1', 'plateau', 'Arbor'], ['S2', 'machina', 'Machina'], ['S3', 'flux', 'Flux'], ['S4', 'nomad', 'Nomad']]) {
    const got = {};
    for (const page of ['light', 'dark']) for (const tone of ['light', 'dark']) { await ev(`localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: '${page}', fade: 'on' })); null`); await k.go('sel-1', { theme, tone }); await sleep(300); got[`${page} page, ${tone} room`] = await ev(READ); }
    ok(`${n} ${name}: the words she selects can be read on every page, and no line is drawn over or under them`, Object.values(got).every((x) => x.ratio >= 4.5 && x.lines === 'none'), got);
  }
  await ev("localStorage.setItem('wrizo-theme-prefs', JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' })); null"); await k.go('sel-1', { theme: 'plateau', tone: 'dark' }); await sleep(500);
  const b = await ev("(() => { const n = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT).nextNode(), r = document.createRange(); r.setStart(n, 4); r.setEnd(n, 60); const c = r.getClientRects()[0]; return [c.left + 1, c.top + c.height / 2, c.right - 1]; })()");
  await app.mouseMove(b[0], b[1]); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: b[0], y: b[1], button: 'left', buttons: 1, clickCount: 1 });
  for (let i = 1; i <= 8; i += 1) { await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: b[0] + ((b[2] - b[0]) * i) / 8, y: b[1], button: 'left', buttons: 1 }); await sleep(40); }
  await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b[2], y: b[1], button: 'left', buttons: 0, clickCount: 1 }); await sleep(900);
  const held = await ev('String(getSelection())'); await k.shot('selected');
  ok('S5 her drag over a line selects it, and it stays selected', held.length > 40 && /^ferry left/.test(held), held.slice(0, 80));
});
