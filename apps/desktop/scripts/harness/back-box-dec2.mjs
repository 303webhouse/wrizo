// THE BACK BOX (POLISH; Nick, Dec 2, note A2; Fable, Dec 2, 4:17 pm item 4: "the '‹ Back to …' text becomes one square box with a back arrow. Its hover names the place and offers 'Last places': the last
// three other places of this session. Nothing is saved"). Read live in each theme on the redesign as it ships (?reorg=1), at 1366 x 768: she visits four Pages, then opens a fifth from the Pages pop-out.
//
//   B1  where the words stood is one square box with a drawn arrow; the words are still inside it for a screen reader, and none are drawn
//   B2  on hover a card drops that names where the box goes; the page does not move
//   B3  "Last places" lists the last three other places of this session, newest first (not this one, not where the box goes)
//   B4  a place in that list is opened, and its own box leads back
//   B5  the box does what the words did: it goes back
//   B6  keyboard focus brings the card, Escape puts it away
//   B7  nothing is saved by any of it
//   B9  nothing lies over the card: every one of its lines is what a pointer would meet there (seen: a menu's tab drawn over it in Machina)
//   B8  the card stands whole inside the window, open to its list (seen in the first frames: it ran off the right edge)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/back-box-dec2.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];
const NAMES = { v: 'Violet page', y: 'Yellow page', a: 'Amber page', b: 'Blue page', c: 'Coral page', d: 'Dusk page' };
const click = (app, sel) => app.evalJs(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b) return false; b.click(); return true; })()`);
const PAGE = "(() => { const e = document.querySelector('.mode-page'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()";
const BOX = `(() => { const b = document.querySelector('.wz-back-to-board'); if (!b) return null; const r = b.getBoundingClientRect(); const w = [...b.querySelectorAll('span')].find((s) => (s.textContent || '').trim());
  const wr = w ? w.getBoundingClientRect() : null; return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), words: (b.textContent || '').trim(), drawn: !!wr && wr.width > 3 && wr.height > 3, arrow: !!b.querySelector('svg') }; })()`;
const TIP = `(() => { const t = document.querySelector('[data-back-tip]'); if (!t) return null; return { name: (t.querySelector('.wz-back-tip-name')?.textContent || '').trim(), last: !!t.querySelector('[data-back-last]'),
  places: [...t.querySelectorAll('[data-back-place]')].map((b) => (b.textContent || '').trim()) }; })()`;
const move = (app, x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', pointerType: 'mouse' });
const INSIDE = "(() => { const t = document.querySelector('[data-back-tip]'); if (!t) return null; const r = t.getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), w: innerWidth, h: innerHeight }; })()";
const ONTOP = "(() => { const t = document.querySelector('[data-back-tip]'); if (!t) return null; return [...t.querySelectorAll('.wz-back-tip-name, [data-back-last], [data-back-place]')].filter((e) => { const r = e.getBoundingClientRect(); return [0.06, 0.5, 0.94].some((f) => { const hit = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2); return !(hit && t.contains(hit)); }); }).map((e) => (e.textContent || '').trim()); })()";
const KEYS = "JSON.stringify(Object.keys(localStorage).filter((k) => !/draft|resume|ttfk|session|sync|wrizo-mode-page|wz-recent|first/i.test(k)).sort())";

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await ev(`(() => { const W = window; const p = W.wrizoCreateProject('Colours');
    Object.entries(${JSON.stringify(NAMES)}).forEach(([k, name], i) => W.wrizoCreateJournalPage({ id: 'bb-' + k, text: name, createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id, orderIndex: i }));
    W.wrizoFlushNow(); return true; })()`);

  for (const [theme, name] of THEMES) {
    await app.waitFor("typeof window.wrizoTheme === 'object' && !!window.wrizoTheme", { label: 'the theme seam', timeout: 20000 });
    await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bb-v'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('[data-reorg-rail]')", { label: 'the rail', timeout: 20000 }).catch(() => {});
    await sleep(900);
    for (const k of ['y', 'a', 'b', 'c']) { await ev(`location.hash = '#/page/bb-${k}'; null`); await sleep(900); }
    await click(app, '[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(900);
    await ev(`(() => { const b = [...document.querySelectorAll('.wz-cascade-panel .wz-reorg-list-open')].find((x) => (x.textContent || '').includes('${NAMES.d}')); b?.click(); return !!b; })()`);
    await app.waitFor("location.hash.includes('bb-d') && !!document.querySelector('.wz-back-to-board')", { label: 'the fifth page', timeout: 15000 }).catch(() => {});
    await sleep(1300);
    await move(app, 700, 400);

    const box = await ev(BOX);
    ok(`B1 [${name}]: one square box with a drawn arrow, its words kept for a screen reader and not drawn`,
      !!box && Math.abs(box.w - box.h) <= 1 && box.w <= 34 && box.arrow && !box.drawn && box.words === `‹ Back to ${NAMES.c}`, box);

    const keys0 = await ev(KEYS);
    const page0 = await ev(PAGE);
    await move(app, box?.x ?? 0, box?.y ?? 0); await sleep(400);
    const tip = await ev(TIP);
    const page1 = await ev(PAGE);
    ok(`B2 [${name}]: on hover the card names where the box goes, and the page does not move`, !!tip && tip.name === `Back to ${NAMES.c}` && tip.last && JSON.stringify(page0) === JSON.stringify(page1), { tip, page0, page1 });

    await click(app, '[data-back-last]'); await sleep(400);
    const open = await ev(TIP);
    const in8 = await ev(INSIDE);
    ok(`B8 [${name}]: the card stands whole inside the window, open to its list`, !!in8 && in8.left >= 0 && in8.right <= in8.w - 2 && in8.bottom <= in8.h, in8);
    const covered = await ev(ONTOP);
    ok(`B9 [${name}]: nothing lies over the card`, Array.isArray(covered) && covered.length === 0, { covered });
    ok(`B3 [${name}]: Last places lists the last three others, newest first`, !!open && JSON.stringify(open.places) === JSON.stringify([NAMES.b, NAMES.a, NAMES.y]), open);

    await click(app, '[data-back-place="bb-a"]'); await sleep(1500);
    const there = await ev('location.hash');
    const box2 = await ev(BOX);
    ok(`B4 [${name}]: a place in the list opens, and its box leads back`, there.includes('bb-a') && box2?.words === `‹ Back to ${NAMES.d}`, { there, box2 });

    await click(app, '.wz-back-to-board'); await sleep(1500);
    const back = await ev('location.hash');
    ok(`B5 [${name}]: the box does what the words did: it goes back`, back.includes('bb-d'), { back });

    await move(app, 700, 400);
    await ev(`location.hash = '#/page/bb-c'; null`); await sleep(900);
    await click(app, '[data-reorg-rail] [data-category="reorg-docs"]'); await sleep(900);
    await ev(`(() => { const b = [...document.querySelectorAll('.wz-cascade-panel .wz-reorg-list-open')].find((x) => (x.textContent || '').includes('${NAMES.d}')); b?.click(); return !!b; })()`);
    await sleep(1600);
    await move(app, 700, 400);
    await ev("document.querySelector('.wz-back-to-board')?.focus(); null"); await sleep(400);
    const ktip = await ev(TIP);
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 });
    await sleep(400);
    const gone = await ev(TIP);
    ok(`B6 [${name}]: keyboard focus brings the card, and Escape puts it away`, !!ktip && ktip.name === `Back to ${NAMES.c}` && gone === null, { ktip, gone });

    const keys1 = await ev(KEYS);
    ok(`B7 [${name}]: nothing new is saved on the device`, keys1 === keys0, { before: keys0, after: keys1 });
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nBACK-BOX-DEC2 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nBACK-BOX-DEC2 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
