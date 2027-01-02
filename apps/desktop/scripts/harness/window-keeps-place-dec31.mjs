// A WINDOW KEEPS ITS PLACE (Nick, Dec 31, 1:53 am: "When I move back and forth between Worldbuilding and Research, the pop-out box moves up and down, which it shouldn't"). The row "It Makes" is one line for some answers and
// two for others, and the window was put in the middle again each time. Every answer's row has its room now, and the window's head stands still (reorg/holdTop.ts; GuidePanel.tsx).
//   K1  the New Project window: her pointer over every answer, there and back: its head and its height do not move; "It Makes" says the list of an answer that makes something at once, and its room is kept over one that asks further
//   K2  Something Else, and the next question: its head stays where it was, and all of it is on the screen
//   K3  in a low window, where the longer list would run out at the foot, it goes up by as much as it needs and no more
//   K4  what lies behind it is faded, and not blurred
// RED before reorg/holdTop.ts (K1, K2). Run: node scripts/harness/window-keeps-place-dec31.mjs (from apps/desktop; Actions or the box).
const { hand, sleep } = await import('../nomad-hand.mjs');
const BOX = "(() => { const e = document.querySelector('.guide-panel'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.left)]; })()";
await hand('WINDOW-KEEPS-PLACE-DEC31', 8, async (k) => {
  const { ev, ok } = k;
  for (const [theme, w, h] of [['machina', 2048, 1152], ['nomad', 1366, 600]]) {
    const tag = `[${theme} ${w}]`; await k.window(w, h); await k.fresh(); await k.go('zp', { theme }); await sleep(900);
    // SUCCESSOR (FIX, Jan 2: New Project is a gallery of pictures now (Fable, Jan 1); the Guide that asks, whose window this check holds in place, is behind its “Not Sure?”). The old line:
    //> await k.press('.wz-strip-item[data-category="reorg-projects"]', 1100); await k.press('.wz-one-new', 1300);
    await k.press('.wz-strip-item[data-category="reorg-projects"]', 1100); await k.press('.wz-one-new', 1300); await k.press('[data-project-guide]', 1300);
    const first = await ev(BOX), seen = [], says = [], answers = await ev("[...document.querySelectorAll('.guide-ans')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; })");
    for (const at of [...answers, ...answers.slice().reverse()]) { await k.app.mouseMove(...at); await sleep(140); seen.push(await ev(BOX)); says.push(await ev("[...document.querySelectorAll('[data-guide-makes]')].filter((e) => getComputedStyle(e).visibility === 'visible').map((e) => e.getAttribute('data-guide-makes')).join()")); }
    ok(`${tag} K1 over every answer its head and its height stay as they were`, !!first && answers.length >= 4 && seen.every((b) => b && b.join() === first.join()), { first, seen });
    ok(`${tag} K1 and "It Makes" says the list of the answer she is on, and nothing over an answer that asks further`, says[0] !== '' && says[0] === says[says.length - 1] && says.some((v) => v === '') && says.every((v) => !v.includes(',')), says);
    await k.press('[data-guide-more]', 700); const more = await ev(BOX); await k.press('.guide-ans', 900); const next = await ev(BOX);
    const fits = (b) => b && b[0] >= 13 && b[0] + b[1] <= h - 13, due = (b) => Math.max(14, Math.min(first[0], h - b[1] - 14));
    ok(`${tag} ${h > 800 ? 'K2 Something Else and the next question: its head stays, and all of it is on the screen' : 'K3 in a low window it goes up by as much as it needs and no more'}`, !!first && fits(more) && fits(next) && Math.abs(more[0] - due(more)) <= 1 && Math.abs(next[0] - due(next)) <= 1 && (h < 800 || (more[0] === first[0] && next[0] === first[0])), { first, more, next });
    const veil = await ev("(() => { const c = getComputedStyle(document.querySelector('.guide-backdrop')); return [Number((c.backgroundColor.match(/[\\d.]+/g) || [])[3] ?? 1), c.backdropFilter || 'none']; })()");
    ok(`${tag} K4 what lies behind it is faded, and not blurred`, veil[0] >= 0.34 && veil[0] <= 0.66 && veil[1] === 'none', veil); await k.key('Escape', 'Escape', 27); await sleep(500);
  }
});
