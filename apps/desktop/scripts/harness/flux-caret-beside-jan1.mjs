// flux-caret-beside-jan1.mjs - IN FLUX HER CURSOR GOES WITH HER PAGE (Fable, Jan 1, 2027). The block is drawn by the app; a Board that opens beside her Page narrows the Page with no resize of the window, and the block stood where the Page had
// been, hundreds of pixels from her words, until her next letter.
//   B1  a Board opens beside her Page: the block stands at her words      B2  the divider is pulled: it goes along      B3  the Board is put away: it stands at her words again
// RED before components/FluxBlockCaret.tsx watched the Page's column (B1 to B3). Run (from apps/desktop; dist-web built): node scripts/harness/flux-caret-beside-jan1.mjs
import { hand } from '../nomad-hand.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), AT = '2026-12-01T00:00:00.000Z';
await hand('FLUX-CARET-BESIDE-JAN1', 3, async (k) => {
  const { ev, ok } = k; await k.window(2046, 1003); await k.fresh();
  await ev(`window.wrizoCreateJournalPage({ id: 'fc-page', text: 'The harbor book. Nobody had counted the boats since the spring.', createdAt: '${AT}', source: 'page' }); window.wrizoCreateJournalPage({ id: 'fc-board', text: 'Board', pageType: 'board', createdAt: '${AT}', source: 'page', boxes: [] }); window.wrizoFlushNow(); null`);
  await k.go('fc-page', { theme: 'flux', tone: 'dark' }); await sleep(800);
  await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t = null; for (let n = w.nextNode(); n; n = w.nextNode()) if (n.data.trim()) t = n; getSelection().collapse(t, t.data.trimEnd().length); return null; })()"); await sleep(600);
  const off = () => ev("(() => { const b = document.querySelector('.flux-block-caret')?.getBoundingClientRect(), s = getSelection(), r = s.rangeCount ? s.getRangeAt(0).getBoundingClientRect() : null; return b && r && r.height ? { x: Math.round(b.left - r.left), y: Math.round(b.top - r.top), at: Math.round(r.left) } : null; })()");
  const still = (v) => !!v && Math.abs(v.x) <= 3 && Math.abs(v.y) <= 6, first = await off();
  await ev("window.wrizoSplit.open('fc-page', { entryId: 'fc-board' }); null"); await sleep(2600); const open = await off();
  ok('B1 a Board opens beside her Page: her words move, and the block stands at them', still(first) && still(open) && Math.abs(open.at - first.at) > 60, { first, open });
  const bar = await ev("(() => { for (const e of document.querySelectorAll('[role=separator]')) { const r = e.getBoundingClientRect(); if (r.height > 200) return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; } return null; })()");
  if (bar) { const say = (type, x, buttons) => k.app.cdp('Input.dispatchMouseEvent', { type, x, y: bar[1], button: 'left', buttons, clickCount: 1 }); await k.app.mouseMove(...bar); await say('mousePressed', bar[0], 1); for (let i = 1; i <= 6; i += 1) { await say('mouseMoved', bar[0] - i * 30, 1); await sleep(50); } await say('mouseReleased', bar[0] - 180, 0); await sleep(1600); }
  const pulled = await off(); ok('B2 the divider is pulled: the block goes along with her words', !!bar && still(pulled), { bar, pulled });
  await ev("window.wrizoSplit.close?.(); null"); await sleep(2600); const shut = await off();
  ok('B3 the Board is put away: it stands at her words again', still(shut) && Math.abs(shut.at - first.at) < 40, { first, shut });
});
