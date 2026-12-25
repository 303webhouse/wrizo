// A PRESET DEALT FROM A BOARD'S OWN PRESETS, ONTO CARDS OF HERS (PRESETS-B; Fable, Dec 23, 11:30 am; the arithmetic is preset-under-unit.mjs). In Machina and in Arbor, by a real press:
//   U1  every dealt Card stands under the lowest of hers, and hers are where she left them
//   U2  she is shown them: the highest dealt Card is inside the Board's view, under its top edge
//   U3  only the Board's own view moved: the window has not scrolled and the view's frame is where it was
//   U4  an empty Board is dealt as before, at the top, its view not moved
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/preset-under.mjs
import { openDoorFor } from './presets-b/board-door.mjs';
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';   // the app as it ships: the harness keeps the old layout for a file that does not ask
process.env.WS_ARBOR2 = 'default';   // PRESETS-B, Dec 25: Arbor read as she gets it: in its old look a Board has neither the squares on its edges nor a Tools handle
const { withHarness } = await import('../runtime-verify.mjs');

const WANT = 8;
await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const click = async (find) => { const p = await q(`(() => { const b = (${find}); if (!b) return null; b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(50); await app.mouseUp(p.x, p.y); await sleep(600); return true; };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const VIEW = `(() => { const w = document.querySelector('.board-canvas-wrap'); const r = w.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), scroll: Math.round(w.scrollTop), win: Math.round(window.scrollY + document.documentElement.scrollTop + document.body.scrollTop) }; })()`;

  const open = async (id, boxes) => {
    await q("location.hash = '#/'"); await sleep(300);
    await q(`window.wrizoCreateJournalPage(${J({ id, text: id, pageType: 'board', boxes, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await q(`location.hash = '#/page/${id}'`);
    await waitSoft("!!document.querySelector('.board-canvas-wrap')", 'the Board');
    await sleep(900);
  };
  // The door is found by its own mark, never its word. And it is pressed only where it is what a pointer would hit: the shut menu's buttons still have boxes (24px wide, under the canvas), so a
  // press on one landed on the Board and made a blank Card. The menu is opened by its grip until the door is on top
  const dealTimeline = async () => {
    // SUPERSEDED (PRESETS-B, Dec 25: the door is the preset square on the Board’s edge; where none is drawn, the lines as they stood). As they stood:
    //> const PRESETS = "document.querySelector('.wz-sliver-panel [data-add-preset]')";
    //> const ON_TOP = `(() => { const b = ${PRESETS}; if (!b) return false; const r = b.getBoundingClientRect(); return !!r.width && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()`;
    //> if (!(await q(ON_TOP))) await click("document.querySelector('.wz-sliver-grip')");
    //> const pressed = (await waitSoft(ON_TOP, 'the Board\'s menu')) && (await click(PRESETS));
    const SQUARE = "document.querySelector('[data-board-edge=preset]')";
    let pressed;
    if (await q(`!!${SQUARE}`)) pressed = await click(SQUARE);
    else {
      const PRESETS = "document.querySelector('.wz-sliver-panel [data-add-preset]')";
      const ON_TOP = `(() => { const b = ${PRESETS}; if (!b) return false; const r = b.getBoundingClientRect(); return !!r.width && b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()`;
      if (!(await q(ON_TOP))) await click("document.querySelector('.wz-sliver-grip')");
      pressed = (await waitSoft(ON_TOP, 'the Board\'s menu')) && (await click(PRESETS));
    }
    await waitSoft("!!document.querySelector('.deck-wizard-dialog')", 'the wizard');
    await q(openDoorFor('timeline')); await sleep(300);
    await q("document.querySelector('[data-deck-id=\"timeline\"]')?.click()"); await sleep(500);
    await q("document.querySelector('[data-option-id=\"three\"]')?.click()"); await sleep(1500);
    return pressed;
  };
  const cardsNow = () => q("window.wrizoBoard().filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, dealt: !!b.deckStep }))");

  for (const theme of ['machina', 'plateau']) {
    const T = `[${theme}]`;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await app.reload();
    await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
    await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(500);

    const hers = [{ id: `${theme}-a`, kind: 'text', text: 'First', x: 0.1, y: 0.05, w: 0.22, h: 0.12, z: 1 }, { id: `${theme}-b`, kind: 'text', text: 'Lowest', x: 0.5, y: 0.9, w: 0.22, h: 0.12, z: 2 }];
    await open(`pu-full-${theme}`, hers);
    const before = await q(VIEW);
    const pressed = await dealTimeline();
    const cards = await cardsNow();
    const mine = cards.filter((c) => !c.dealt), dealt = cards.filter((c) => c.dealt);
    const lowest = Math.max(...mine.map((c) => c.y + c.h));
    ok(`${T} U1 the dealt Cards stand under the lowest of hers, and hers have not moved`, pressed && dealt.length === 3 && dealt.every((c) => c.y >= lowest + 0.079) && hers.every((h) => mine.some((c) => c.id === h.id && c.x === h.x && c.y === h.y)), J({ pressed, lowest, dealt: dealt.map((c) => c.y), mine: mine.map((c) => [c.x, c.y]) }));
    const seen = await q(`(() => { const w = document.querySelector('.board-canvas-wrap').getBoundingClientRect(); const top = ${J(dealt.map((c) => c.id))}.map((id) => document.querySelector('.board-box[data-box-id="' + id + '"]')?.getBoundingClientRect()).filter(Boolean).sort((a, b) => a.top - b.top)[0]; return top ? { card: Math.round(top.top), bottom: Math.round(top.bottom), from: Math.round(w.top), to: Math.round(Math.min(w.bottom, innerHeight)) } : null; })()`);
    ok(`${T} U2 she is shown them: the highest dealt Card is in the Board's view`, !!seen && seen.card >= seen.from && seen.bottom <= seen.to, J(seen));
    const after = await q(VIEW);
    ok(`${T} U3 only the Board's view moved: the window has not scrolled, the view's frame is where it was`, after.scroll > before.scroll && after.win === 0 && after.top === before.top, J({ before, after }));

    await open(`pu-bare-${theme}`, []);
    const bare = await q(VIEW);
    const pressedBare = await dealTimeline();
    const first = await cardsNow();
    const still = await q(VIEW);
    ok(`${T} U4 an empty Board is dealt at the top, its view not moved`, pressedBare && first.length === 3 && first.every((c) => c.y < 0.1) && still.scroll === bare.scroll, J({ pressedBare, ys: first.map((c) => c.y), bare, still }));
  }
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 500)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nPRESET-UNDER VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
