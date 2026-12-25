// THE BOARD CARD'S MENU: the menu key opens the SELECTED card's menu, and the selected card wears three dots (POLISH; Nick, Dec 1, "defaults"; Fable's 10:19 pm and 3:00 am entries;
// claude/nov30-review-plan.md section 4). Read live in each theme, at 1366 x 768, on a Board of three cards.
//
//   C1  a card that is not selected wears no three dots; the selected one wears exactly one
//   C2  the three dots open the card's menu (the same list as its right-click: Delete, and Ungroup/Edit copy where they apply), and a press on them does not move the card
//   C3  the menu key and Shift+F10 open that list for the selected card, and the right-click opens the same
//   C4  with no card selected the key opens nothing of ours; with a card's own pop-up open it is left alone
//   C5  Esc closes the menu and the card is where it was (an overlay: nothing moved)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/menus-board-nov30.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const THEMES = [['plateau', 'Arbor'], ['flux', 'Flux'], ['machina', 'Machina']];

const LIST = "[...document.querySelectorAll('.wz-ctx [role=\"menuitem\"]')].map((b) => (b.textContent || '').trim())";
const RECT = (id) => `(() => { const e = document.querySelector('.board-box[data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })()`;
const mouse = (app, type, x, y, clickCount, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount, pointerType: 'mouse' });
const clickAt = async (app, p) => { await mouse(app, 'mouseMoved', p.x, p.y, 0, 0); await mouse(app, 'mousePressed', p.x, p.y, 1, 1); await mouse(app, 'mouseReleased', p.x, p.y, 1, 0); };
const pointIn = (app, id, dx, dy) => app.evalJs(`(() => { const e = document.querySelector('.board-box[data-box-id="${id}"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + ${dx}), y: Math.round(r.top + ${dy}) }; })()`);
const esc = (app) => app.evalJs("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); null");
const key = (app, how) => app.evalJs(`(() => { const ev = new KeyboardEvent('keydown', ${how === 'f10' ? "{ key: 'F10', shiftKey: true, bubbles: true, cancelable: true }" : "{ key: 'ContextMenu', bubbles: true, cancelable: true }"}); return !document.body.dispatchEvent(ev); })()`);
const rightClick = (app, id) => app.evalJs(`(() => { const e = document.querySelector('.board-box[data-box-id="${id}"]'); const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + 10, r.top + 10) || e; t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 10, button: 2 })); return true; })()`);

async function open(app, theme) {
  await app.evalJs(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '/?reorg=1#/page/bm-board'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('[data-box-id=\"bm-a\"]')", { label: 'the board cards', timeout: 20000 }).catch(() => {});
  await sleep(1000);
}

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({
    id: 'bm-board', text: 'Menu board', pageType: 'board', origin: 'loose', source: 'page', createdAt: '2026-05-01T00:00:00.000Z',
    boxes: [
      { id: 'bm-a', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.14, z: 1, text: 'Card A' },
      { id: 'bm-b', kind: 'text', x: 0.4, y: 0.08, w: 0.2, h: 0.14, z: 1, text: 'Card B' },
      { id: 'bm-c', kind: 'text', x: 0.7, y: 0.08, w: 0.2, h: 0.14, z: 1, text: 'Card C' },
    ],
  })}); window.wrizoFlushNow(); null`);

  for (const [theme, name] of THEMES) {
    await open(app, theme);
    const none = await app.evalJs("document.querySelectorAll('.board-card-more').length");
    // C4a: nothing selected, the key opens nothing of ours
    const k0 = await key(app, 'key'); await sleep(300);
    const noneOpen = await app.evalJs("!!document.querySelector('.wz-ctx')");

    const p = await pointIn(app, 'bm-b', 14, 14);
    await clickAt(app, p); await sleep(500);
    const dotsOnB = await app.evalJs("[...document.querySelectorAll('.board-card-more')].map((b) => b.getAttribute('data-card-more'))");
    ok(`C1 [${name}]: an unselected card wears no three dots, and the selected one wears one`, none === 0 && same(dotsOnB, ['bm-b']), { none, dotsOnB });

    const before = await app.evalJs(RECT('bm-b'));
    const dp = await app.evalJs("(() => { const b = document.querySelector('.board-card-more'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (dp) await clickAt(app, dp);
    await sleep(500);
    const byDots = await app.evalJs(LIST);
    // PARKED (Fable, Dec 25: what goes to the Trash says Trash), the old line verbatim:
    // ok(`C2 [${name}]: the three dots open the card's menu, and the card did not move`, byDots.length >= 1 && /Delete/i.test(byDots[byDots.length - 1]) && same(await app.evalJs(RECT('bm-b')), before), { byDots, before });
    ok(`C2 [${name}]: the three dots open the card's menu, and the card did not move`, byDots.length >= 1 && /Trash/i.test(byDots[byDots.length - 1]) && same(await app.evalJs(RECT('bm-b')), before), { byDots, before });
    await esc(app); await sleep(300);
    const gone = await app.evalJs("!document.querySelector('.wz-ctx')");

    // Esc also puts the selection down (the Board's own Esc), so the card is picked again before each
    const pick = async () => { await clickAt(app, await pointIn(app, 'bm-b', 14, 14)); await sleep(500); };
    await pick();
    const k1 = await key(app, 'key'); await sleep(400);
    const byKey = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await pick();
    const k2 = await key(app, 'f10'); await sleep(400);
    const byF10 = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    await pick();
    await rightClick(app, 'bm-b'); await sleep(400);
    const byRight = await app.evalJs(LIST);
    await esc(app); await sleep(300);
    ok(`C3 [${name}]: the menu key and Shift+F10 open the selected card's list, the same as the right-click`, k1 && k2 && byKey.length >= 1 && same(byKey, byDots) && same(byF10, byDots) && same(byRight, byDots), { k1, k2, byKey, byF10, byRight, byDots });

    ok(`C4 [${name}]: with no card selected the key opens nothing of ours`, !k0 && !noneOpen, { k0, noneOpen });
    ok(`C5 [${name}]: Esc closes the menu, and the card is where it was`, gone && same(await app.evalJs(RECT('bm-b')), before), { gone, before });

    // C6 (Fable, Dec 2 3:22 pm): a quick double press on the three dots opens only the menu. The premise: the same double press on the card itself does open its pop-up, so the check can see one.
    const twice = async (p) => { await mouse(app, 'mouseMoved', p.x, p.y, 0, 0); for (const n of [1, 2]) { await mouse(app, 'mousePressed', p.x, p.y, n, 1); await mouse(app, 'mouseReleased', p.x, p.y, n, 0); await sleep(60); } await sleep(600); };
    const SEEN = "({ menu: !!document.querySelector('.wz-ctx'), card: !!document.querySelector('.board-popup-editor') })";
    await twice(await pointIn(app, 'bm-b', 14, 14));
    const onCard = await app.evalJs(SEEN);
    await open(app, theme);
    await pick();
    const dp2 = await app.evalJs("(() => { const b = document.querySelector('.board-card-more'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (dp2) await twice(dp2);
    const onDots = await app.evalJs(SEEN);
    ok(`C6 [${name}]: a quick double press on the three dots opens only the menu, never the card's own pop-up`, !!dp2 && onCard.card === true && onDots.card === false && onDots.menu === true, { onCard, onDots });
    await esc(app); await sleep(300);
  }
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 500)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nMENUS-BOARD-NOV30 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nMENUS-BOARD-NOV30 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
