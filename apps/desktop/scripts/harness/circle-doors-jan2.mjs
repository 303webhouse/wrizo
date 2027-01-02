// THE WORKSHOP BEFORE SHE HAS A CIRCLE (Fable, Jan 2, 2027): the three doors (Start Circle, Join by Invitation, Show My Circles) are what every writer sees there first. In Nomad and Fugue they hung over her own sheet, and two of the three
// were behind it; in Flux the hub's outline ran through them.
//   D1  in the five looks, at Nick's window and on a small laptop: each door can be pressed where it stands, and lies on no seat and no sheet
//   D2  (mutant) the doors hung lower, as they were in Nomad, are seen
// Run: node scripts/harness/circle-doors-jan2.mjs   (or the hosted runners)
process.env.WS_FUGUE = '1';
const { hand, sleep, J } = await import('../nomad-hand.mjs');
const DOORS = `(() => { const doors = [...document.querySelectorAll('.wz-table-mid button')].filter((e) => e.getClientRects().length); const box = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const seats = [...document.querySelectorAll('.wz-seat, .wz-sheet')].map(box), over = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2;
  const words = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r; };   // (a quiet door is its underlined words: the room round them is for the hand)
  return doors.map((e) => { const b = box(e.classList.contains('wz-circle-quiet') ? words(e) : e), top = document.elementFromPoint((b.l + b.r) / 2, (b.t + b.b) / 2); return { name: e.textContent.trim(), pressed: !!top && (top === e || e.contains(top)), on: seats.filter((s) => over(b, s)).length, hub: !!document.querySelector('.is-hub .is-core') && getComputedStyle(document.querySelector('.is-hub .is-core')).display !== 'none' }; }); })()`;
const good = (d) => Array.isArray(d) && d.length === 3 && d.every((x) => x.pressed && x.on === 0 && !x.hub);
await hand('CIRCLE-DOORS-JAN2', 11, async (k) => {
  const { ev, ok } = k; await k.window(2046, 1003, 1.25); await k.fresh();
  const workshop = async (theme) => { await ev("localStorage.setItem('wrizo-circle', '1'); null"); await k.go('zp', { theme, tone: 'dark' }); await sleep(900); await ev("[...document.querySelectorAll('.desk-mode-tab, button')].find((e) => e.getClientRects().length && /^workshop$/i.test((e.getAttribute('aria-label') || e.textContent || '').trim()))?.click(); null"); await sleep(1800); };
  for (const [W, H, d] of [[2046, 1003, 1.25], [1366, 625, 1]]) { await k.window(W, H, d); for (const theme of ['plateau', 'machina', 'flux', 'nomad', 'volant']) { await workshop(theme); const got = await ev(DOORS); ok(`D1 ${theme} at ${W}: three doors, each can be pressed, none on a seat or a sheet`, good(got), got); } }
  await k.window(2046, 1003, 1.25); await workshop('nomad'); await ev("(() => { const e = document.querySelector('.wz-table-mid'); e.style.translate = '-50% calc(var(--ring) * 1.44)'; })(); null"); await sleep(300); const low = await ev(DOORS); ok('D2 (mutant) the doors hung lower are seen', !good(low), J(low).slice(0, 300));
});
