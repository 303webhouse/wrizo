// THE RAIL ONLY OPENS, AND ITS MARKS ARE A FIFTH LARGER: EVERY LOOK (NOMAD, Dec 30; Nick, 6:49 am: "remove the ability for Users to make edits to the pinned projects directly from the side rail ... keep all of the customization options in the
// opened Projects menu"; "all of the rail menu icons (on the left and top) 20% bigger"; Fable, g and h). reorg/ReorgRail.tsx, reorg/panels/PinnedGroup.tsx, styles/77-marks-larger.css
//   R1  in the rail a pin has no ⋯, no switch of List and Boxes, and cannot be dragged
//   R2  a right-click on it opens Projects with its own row's menu open: its box, its color, Unpin
//   R3  in Projects the pins stand in a group at the top, in the rail's order; Alt + Down moves one, and the rail follows
//   R4  Unpin there takes it out of the rail
//   R5  every mark of the rail is drawn a fifth larger than it is laid out (Flux's pixel marks a quarter; its Notes mark, drawn in lines in the pixel marks' 16, by half), the rail is as wide as it was, and More stands above the foot in a window 590 high
//   R6  a press on a pinned Page still opens it
const { hand, J } = await import('../nomad-hand.mjs');
const WIDTH = { nomad: 84, machina: 84, plateau: 84, flux: 84 };
const PINS = "[...document.querySelectorAll('.wz-reorg-rail [data-reorg-pin]')].map((e) => e.dataset.reorgPin)", ROWS = "[...document.querySelectorAll('[data-pinned-group] [data-pinned-row]')].map((e) => e.dataset.pinnedRow)";
await hand('RAIL-ONLY-OPENS-DEC30', 24, async (k) => { const { app, ev, ok } = k;
  for (const theme of ['nomad', 'machina', 'plateau', 'flux']) {
    const tag = `[${theme}]`; await k.window(1366, 768); await k.fresh();
    // two pins, as her account keeps them: her Page and her Board
    await ev(`(() => { const now = '2026-12-01T10:00:00.000Z'; localStorage.setItem('writer-studio-rail', JSON.stringify({ rail: { pins: { zp: { order: 0, at: now, kind: 'page' }, zb: { order: 1, at: now, kind: 'board' } }, boxes: {}, first: { id: 'zp', at: now } }, pending: {} })); return null; })()`); await k.go('zp', { theme }); await app.mouseMove(700, 700); const pins = await ev(PINS);
    const bare = await ev("[document.querySelectorAll('.wz-reorg-rail [data-pin-more]').length, document.querySelectorAll('.wz-reorg-rail [data-pin-view-btn]').length, document.querySelectorAll('.wz-reorg-rail [draggable=\"true\"]').length]"); ok(`${tag} R1 the rail holds its pins and nothing to change them by`, pins.length >= 2 && J(bare) === '[0,0,0]', { pins, bare });
    await k.press('.wz-reorg-rail [data-reorg-pin="zb"]', 1300, 'right'); const menu = await ev("(() => { const m = document.querySelector('[data-pin-menu]'); return { of: m?.dataset.pinMenu, box: !!m?.querySelector('[data-pin-show]'), color: !!m?.querySelector('[data-pin-colour]'), unpin: !!m?.querySelector('[data-pin-unpin]'), list: document.querySelector('.wz-onelist')?.dataset.onelist }; })()"); await k.shot(`rail-${theme}`);
    ok(`${tag} R2 a right-click opens Projects on its row, with the row's menu open`, menu.of === 'zb' && menu.box && menu.color && menu.unpin && menu.list === 'projects', menu);
    await k.key('Escape', 'Escape', 27); const rows = await ev(ROWS); await ev("document.querySelector('[data-pinned-row] .wz-one-open').focus(); null"); await k.key('ArrowDown', 'ArrowDown', 40, 1, 500); const after = [await ev(ROWS), await ev(PINS)];
    ok(`${tag} R3 the group stands in the rail's order, Alt + Down moves a pin, and the rail follows`, J(rows) === J(pins) && after[0][0] === rows[1] && after[0][1] === rows[0] && J(after[0]) === J(after[1]), { rows, pins, after });
    await k.press('[data-pinned-row="zb"] [data-pin-more]', 500); await k.press('[data-pin-menu="zb"] [data-pin-unpin]', 600); const left = [await ev(ROWS), await ev(PINS)]; ok(`${tag} R4 Unpin there takes it out of the rail`, !left[0].includes('zb') && !left[1].includes('zb') && left[1].includes('zp'), left);
    await k.window(1366, 590); await k.go('zb', { theme }); const g = await ev("(() => { const out = []; for (const e of document.querySelectorAll('.wz-reorg-rail .wz-strip-item')) { const s = e.querySelector('.wz-strip-glyph'), v = s?.querySelector('svg'); if (!s || !s.getClientRects().length) continue; if (v && v.getClientRects().length) out.push([Math.round(v.getBoundingClientRect().width / parseFloat(getComputedStyle(v).width) * 100) / 100, v.matches('.theme-icon-pixels')]); else { const c = getComputedStyle(s, '::before'); if (parseFloat(c.width) > 6) out.push([parseFloat(c.scale) || 1, false]); } } const rail = document.querySelector('.desk-frame-strip').getBoundingClientRect(), more = document.querySelector('.gh-corner-glyph')?.getBoundingClientRect(); return { out, wide: Math.round(rail.width), more: more && Math.round(more.bottom) }; })()");
    ok(`${tag} R5 the marks a fifth larger, the rail as wide as it was, More above the foot at 590`, g.out.length >= 6 && g.out.filter(([v, px]) => Math.abs(v - (px ? 1.25 : 1.2)) >= 0.03).every(([v]) => theme === 'flux' && v === 1.5) && g.out.filter(([v]) => v === 1.5).length <= 1 && Math.abs(g.wide - WIDTH[theme]) <= 1 && g.more && g.more <= 590, g);
    await k.press('.wz-reorg-rail [data-reorg-pin="zp"]', 1500); const there = await ev('location.hash'); ok(`${tag} R6 a press on a pinned Page opens it`, /zp/.test(there), there);
  }
});
