// THE + AT THE SIDES, AND ITS ROW, IN EVERY LOOK (Fable, Jan 1, 2027; more-land-jan1.mjs is how land is laid).
//   L10 nothing of it lies over the tools, the views, the legend's marks or the edge of the map, in all five looks on a laptop, and in Arbor on a large screen
// RED on L137 (no + is there). Run (from apps/desktop; dist-web built; a browser that can draw the map): node scripts/harness/more-land-looks-jan1.mjs.
import { seat, sleep } from './more-land/land.mjs';
const { hand } = await import('../nomad-hand.mjs');
const LOOKS = [[1366, 768, 'plateau', 'light'], [1366, 768, 'machina', 'light'], [1366, 768, 'flux', 'light'], [1366, 768, 'nomad', 'dark'], [1366, 768, 'volant', 'dark'], [2046, 1003, 'plateau', 'light']];
await hand('MORE-LAND-LOOKS-JAN1', LOOKS.length, async (k) => { const { ev, ok } = k, h = await seat(k, ['east']), { open, tool, middle, press, there } = h;
  const clear = async () => { await middle(); return ev("(() => { const R = (e) => e.getBoundingClientRect(), seen = (e) => !!e && !e.hidden && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', hits = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1, box = R(document.querySelector('.wz-atlas')); const ours = [...document.querySelectorAll('[data-atlas-grow], .wz-atlas-tray[data-tray=added]')].filter(seen), others = [...document.querySelectorAll('.wz-atlas-dock, .wz-atlas-top, .wz-atlas-legend, [data-board-ruler], [data-map-view], [data-map-look], .wz-atlas-dock button, .reorg-rail-glyph')].filter(seen), bad = []; for (const a of ours) { const r = R(a); if (r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1 || r.bottom > box.bottom + 1) bad.push(['out', a.dataset.atlasGrow || 'row']); for (const b of others) if (b !== a && !b.contains(a) && !a.contains(b) && hits(r, R(b))) bad.push([a.dataset.atlasGrow || 'row', b.className?.toString?.().slice(0, 30) || b.tagName]); } return { n: ours.length, bad }; })()"); };
  for (const [W, H, theme, tone] of LOOKS) {
    await k.window(W, H); await open(theme, tone); await tool('hand'); const c = await clear(), pressed = await press('north'); await there("!!document.querySelector('.wz-atlas-tray[data-tray=added]') && !document.querySelector('[data-atlas-again][disabled]')", 'the row', 30000); await sleep(1500); const d = await clear(); await k.shot(`6-${theme}-${W}`);
    ok(`L10 ${theme} ${W}: clear of the tools, the views and the edge, and so is the row`, pressed && c.n >= 3 && d.n >= 2 && !c.bad.length && !d.bad.length, { pressed, n: [c.n, d.n], bad: [c.bad.slice(0, 3), d.bad.slice(0, 3)] });
    await ev("document.querySelector('[data-atlas-added-done]')?.click(); null"); await h.undo(); await sleep(2300);
  }
});
