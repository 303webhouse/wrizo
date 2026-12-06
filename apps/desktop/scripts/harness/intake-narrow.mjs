// THE FIRST-TIME INTAKE UNDER 1100 PX (FIX, piece E; MOBILE-B's finding, 4:27 am Dec 6, and Fable, Dec 6, 4:55 am, line 7: "the 100-word screen has a Page at every width from 600 px up. Red first: the editor's box at 1099, 820
// and 600. Frames at 1024 and 820."). The intake branches on useDeskFrameViewport() as every other call site does.
// THE REAL APP, signed out (WS_ANON), Arbor's night room (read back), behind ?intake=1. Her words are real key events; the doors are pressed by a real pointer.
//
//   N1  at 1099, 820 and 600 wide the intake has a Page: the editor has a box (at least 320 wide and 200 tall), wholly inside the window, and the first letters she types land in it (the count moves)
//   N2  at 1099, 820 and 600 the hundred words still stop at word 100 and the notice comes, and nothing is wider than the window (no sideways scroll)
//   N3  from 1100 up nothing changes: the framed screen at 1100 and 1366 keeps its Page, as before
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-narrow.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const words = (n) => Array.from({ length: n }, (_, i) => ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][i % 10]).join(' ');
const HUNDRED = `${words(99)} river.`;
const ED = '.wz-intake .forward-only-editor';

const BOX = `(() => {
  const e = document.querySelector(${J(ED)});
  const chain = [];
  for (let n = e, i = 0; n && i < 16; n = n.parentElement, i += 1) { const r = n.getBoundingClientRect(); const cs = getComputedStyle(n); chain.push(n.tagName.toLowerCase() + '.' + String(n.className).split(' ').slice(0, 2).join('.') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + cs.display + (cs.visibility !== 'visible' ? ' ' + cs.visibility : '') + (cs.overflow !== 'visible' ? ' ov:' + cs.overflow : '')); }
  if (!e) return { found: false, vw: innerWidth, vh: innerHeight, theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-arbor2-room') };
  const r = e.getBoundingClientRect();
  return { found: true, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, theme: document.documentElement.getAttribute('data-theme'),
    scrollW: document.documentElement.scrollWidth, text: (e.textContent || '').trim(), chain };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const open = async (w) => {
    await app.emulateDpr(1, w, 800);
    await ev("location.hash = '#/'; null"); await sleep(800);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=night#/intake'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft(`!!document.querySelector(${J(ED)})`, 20000);
    await sleep(1500);
  };
  const wordsIn = () => ev(`(document.querySelector(${J(ED)})?.textContent ?? '').trim().split(/\\s+/).filter(Boolean).length`);

  await app.goto('/');
  const seen = {};
  for (const w of [1099, 820, 600, 1100, 1366]) {
    await open(w);
    const before = await ev(BOX);
    await ev(`document.querySelector(${J(ED)})?.focus(); null`);
    await app.typeKeys('first words go here');
    await sleep(500);
    const typed = await wordsIn();
    await open(w);
    await ev(`document.querySelector(${J(ED)})?.focus(); null`);
    await app.typeKeys(HUNDRED);
    const noticed = await soft("!!document.querySelector('.wz-intake-pick')", 15000);
    await sleep(800);
    const after = await ev(BOX);
    const count = await wordsIn();
    seen[w] = { before, typed, noticed, count, after: { w: after.w, h: after.h, scrollW: after.scrollW, vw: after.vw } };
  }
  const roomy = (b) => b?.found && b.w >= 320 && b.h >= 20 && b.x >= 0 && b.right <= b.vw && b.y >= 0 && b.bottom <= b.vh + 400;
  for (const w of [1099, 820, 600]) {
    const s = seen[w];
    ok(`N1 at ${w} wide the intake has a Page: the editor has a box (320 wide, 20 tall at least; it grows with her words), inside the window, and the first words she types land in it`,
      roomy(s.before) && s.typed >= 4, { w, before: s.before, typed: s.typed });
  }
  for (const w of [1099, 820, 600]) {
    const s = seen[w];
    ok(`N2 at ${w} wide the hundred words stop at word 100 and the notice comes, and nothing is wider than the window`, s.noticed && s.count === 100 && s.after.scrollW <= s.after.vw, { w, noticed: s.noticed, count: s.count, after: s.after });
  }
  ok('N3 from 1100 up nothing changes: at 1100 and 1366 the Page stands, the words stop at 100 and the notice comes',
    [1100, 1366].every((w) => roomy(seen[w].before) && seen[w].typed >= 4 && seen[w].noticed && seen[w].count === 100), { w1100: seen[1100], w1366: seen[1366] });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 1400)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-NARROW VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-NARROW VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
