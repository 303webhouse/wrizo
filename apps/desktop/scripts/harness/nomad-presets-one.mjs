// nomad-presets-one.mjs - NOMAD: PRESETS ON A BOARD, ONE LAYER AT A TIME (Nick, Dec 17, 8:22 pm, ruling 6: "Presets on the Board (when opened) go almost all the way to the bottom of the screen and
// confuse the User since the first step of options remains on the screen"; Fable's order item 2e: "when Presets opens, the first step's menu (Add Card, New Page, Place Pages, From a Preset) is gone
// from the screen; the panel fits the window with clear ground under it at 1366 x 768 and at 2560 x 1250, and scrolls inside itself"). The first step is the Front menu's Board rows (Sliver.tsx).
// On a Board in Nomad, at 2560 x 1250 and at 1366 x 768, night and day: the Front menu opened with Ctrl+[ (nomad/keys.ts; real key events), then "From a Preset" pressed with a real click, then the panel's
// first door (its preset cards, the long view Nick saw reach the foot) pressed with a real click. Read live:
//   P1  the first step's menu is gone from the screen: none of its rows (Add Card, New Page, Place Pages, From a Preset) is shown once Presets is open
//   P2  the panel fits its window: it starts below the top bar and ends with clear ground under it (96 px or more at 1366 x 768; at 2560 x 1250 its bottom in the upper three quarters)
//   P3  the panel scrolls inside itself: the page does not scroll, and no preset card is cut off with no way to reach it (every card inside the panel, or the panel's list scrolls)
//   P4  the Presets open at all four (theme, room and size read back) and a door inside shows its preset cards, so P1 to P3 are not read on nothing
// Verdict: `NOMAD-PRESETS-ONE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const BOXES = [
  { id: 'pr-a', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: 'The bell rings at low water.' },
  { id: 'pr-b', kind: 'text', x: 0.4, y: 0.3, w: 0.2, h: 0.1, z: 2, text: 'Mara counts the steps.' },
];

// THE PRODUCT LOOK, as she has it and as the frames job draws it: the reorg's chrome and the flourish on, no account (runtime-verify.mjs pins both off for older files)
Object.assign(process.env, { WS_REORG: '1', WS_FLOURISH: '1', WS_ANON: '1' });

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const mouse = (type, x, y) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'mouse' });
  const press = async (p) => { await app.mouseMove(p.x, p.y); await mouse('mousePressed', p.x, p.y); await sleep(40); await mouse('mouseReleased', p.x, p.y); };
  const SHOWN = `const shown = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.right <= 0 || r.left >= innerWidth || r.bottom <= 0 || r.top >= innerHeight) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false; } return true; };`;
  const rows = `[...document.querySelectorAll('button.wz-sliver-item-btn')]`;

  const run = async (size, room) => {
    await app.emulateDpr(1, size[0], size[1]);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`window.wrizoCreateJournalPage(${J({ id: 'pr-board', text: 'The crossing', pageType: 'board', boxes: BOXES, createdAt: '2026-12-02T00:00:00.000Z', origin: null, source: null })})`);
    await sleep(400);
    await ev("location.hash = '#/page/pr-board'");
    if (!(await soft("!!document.querySelector('.board-canvas [data-box-id=\"pr-b\"]')", 20000))) throw new Error('the Board did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(size[0] - 6, size[1] - 6);
    await sleep(900);
    // the Front menu, as she opens it in Nomad: Ctrl+[ (its tab sits inside the closed menu, so a press on it opens nothing - the first runs pressed it and read nothing)
    await ev("document.activeElement && document.activeElement.blur && document.activeElement.blur()");
    for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: '[', code: 'BracketLeft', windowsVirtualKeyCode: 219, nativeVirtualKeyCode: 219, modifiers: 2 });
    const tab = true;
    await sleep(900);
    const before = await ev(`(() => { ${SHOWN} return ${rows}.filter(shown).map((b) => b.textContent.trim()); })()`);
    const btn = await ev(`(() => { ${SHOWN} const b = ${rows}.find((x) => /preset/i.test(x.textContent) && shown(x)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    if (btn) await press(btn);
    const opened = await soft("!!document.querySelector('.deck-wizard-dialog--presets')", 6000);
    await app.mouseMove(size[0] - 6, size[1] - 6);
    await sleep(1200);   // the Front menu's own fade has run out
    // the long view: the panel's first door (not "help me choose") pressed with a real click, its preset cards shown
    const door = await ev("(() => { const b = document.querySelector('.deck-wizard-dialog--presets .wz-door[data-door]:not(.wz-bp-guide)'); if (!b) return null; const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), name: b.getAttribute('data-door') } : null; })()");
    if (door) await press(door);
    await soft("document.querySelectorAll('.deck-wizard-dialog--presets .wz-bp-cards .wz-bp-grid > *').length > 0", 6000);
    await app.mouseMove(size[0] - 6, size[1] - 6);
    await sleep(700);
    const after = await ev(`(() => { ${SHOWN}
      const d = document.querySelector('.deck-wizard-dialog--presets'), top = document.querySelector('.chrome-top.sprint-nav[data-reorg-top-row]');
      const r = d && d.getBoundingClientRect(), t = top && top.getBoundingClientRect();
      const scrollers = d ? [...d.querySelectorAll('*')].filter((e) => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 4).length : 0;
      const se = document.scrollingElement;
      return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), w: innerWidth, h: innerHeight,
        rows: ${rows}.filter(shown).map((b) => b.textContent.trim()), panel: r && { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), w: Math.round(r.width) },
        barBottom: t ? Math.round(t.bottom) : null, scrollers, cards: d ? d.querySelectorAll('.wz-bp-cards .wz-bp-grid > *').length : 0, cut: d ? [...d.querySelectorAll('.wz-bp-cards .wz-bp-grid > *')].filter((c) => c.getBoundingClientRect().bottom > r.bottom + 1).length : 0, pageScrolls: se.scrollHeight > innerHeight + 2 };
    })()`);
    return { size, room, tab: !!tab, btn: !!btn, opened, before, door: door && door.name, ...after };
  };

  const seen = [];
  for (const size of [[2560, 1250], [1366, 768]]) for (const room of ['dark', 'light']) seen.push(await run(size, room));
  console.log('seen', J(seen));
  const brief = (f) => J(seen.map((s) => ({ size: s.size[0], room: s.room, ...f(s) })));
  ok('P4 the Presets open from the Front menu at both sizes, night and day', seen.length === 4 && seen.every((s) => s.theme === 'nomad' && s.tab && s.btn && s.opened && s.before.length >= 4 && !!s.door && s.cards >= 1 && s.w === s.size[0]) && seen.filter((s) => s.room === 'dark').length === 2,
    brief((s) => ({ tab: s.tab, btn: s.btn, opened: s.opened, before: s.before, door: s.door, cards: s.cards, room2: s.room })));
  ok('P1 once Presets is open, the first step\'s menu is gone from the screen', seen.every((s) => s.opened && s.rows.length === 0), brief((s) => ({ rows: s.rows })));
  const fits = (s) => !!s.panel && s.barBottom !== null && s.panel.top >= s.barBottom && (s.size[0] === 1366 ? s.h - s.panel.bottom >= 96 : s.panel.bottom <= s.h * 0.75);
  ok('P2 the panel fits its window, below the top bar, with clear ground under it', seen.every(fits), brief((s) => ({ panel: s.panel, bar: s.barBottom, h: s.h, under: s.panel ? s.h - s.panel.bottom : null })));
  ok('P3 the panel scrolls inside itself; the page does not scroll', seen.every((s) => s.opened && s.cards >= 1 && !s.pageScrolls && (s.cut === 0 || s.scrollers >= 1)), brief((s) => ({ cards: s.cards, cut: s.cut, scrollers: s.scrollers, pageScrolls: s.pageScrolls })));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 4 ? 0 : 1);
console.log(failed ? `NOMAD-PRESETS-ONE VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-PRESETS-ONE VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
