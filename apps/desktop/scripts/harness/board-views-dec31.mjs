// MORE SAYS WHAT EACH VIEW IS FOR, THE WEB BEGINS WITH HER NOTES, THE WALK FILLS THE DESK (Fable, Dec 31, night; components/ShowAs.tsx, studio/web/WebStart.tsx, components/Walk.tsx, styles/83-board-views.css). Nick: "a lot of our Board UIs ... are very sparse, text-heavy,
// uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding".
//   V1  every view under More has its mark and a line that says what it is for, and the menu stands whole in the window
//   V2  the Web with no ties: her notes in a ring, and what to do with them
//   V3  she presses one, and it says so; Esc lets go; a second press ties the two, and the tie is the Board's own
//   V4  the second tie draws the Web itself
//   V5  from an open dot, "Tie to Another" and a press on another ties them
//   V6  the Walk: larger on a large screen, in the middle; the one before and the one after stand at its sides, and a press goes there
//   V7  its doors have one set of words
// RED on L136: V1, V2, V3, V5, V6, V7. Run (from apps/desktop; dist-web built): node scripts/harness/board-views-dec31.mjs.
const { hand, sleep } = await import('../nomad-hand.mjs');
await hand('BOARD-VIEWS-DEC31', 10, async (k) => { const { app, ev, ok } = k; await k.window(2560, 1250); await k.fresh();
  const AT = '2026-04-01T00:00:00.000Z', names = ['The Ninth Boat', 'The Ledger', 'The Bell', 'The Wall at Night', 'The Second Count', 'Jory Comes Home'];
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'bv', text: 'The Ninth Boat', createdAt: '${AT}', pageType: 'board', boxes: [${names.map((n, i) => `{ id: 'bv-${i}', kind: 'text', x: ${(0.03 + (i % 3) * 0.3).toFixed(2)}, y: ${(0.05 + Math.floor(i / 3) * 0.2).toFixed(2)}, w: .2, h: .12, z: ${i + 1}, seq: ${i}, text: ${JSON.stringify(`${n}\nIt left on time, and nobody said so.`)} }`).join(', ')}], source: 'page', origin: 'scratch' }); window.wrizoFlushNow(); return null; })()`);
  // (a Board keeps what she did a moment after she did it)
  const ties = async () => { await sleep(1700); return ev("(() => { window.wrizoFlushNow(); const b = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === 'bv'); return b.boxes.filter((x) => x.kind === 'connection').map((x) => [x.connA, x.connB].sort().join('+')); })()"); };
  const more = async () => { await ev("document.querySelector('[data-board-more]').click(); null"); await sleep(400); }, view = async (v) => { await more(); await ev(`document.querySelector('.wz-view-menu [data-view="${v}"]').click(); null`); await sleep(900); };
  for (const [theme, tone] of [['plateau', 'light'], ['nomad', 'dark']]) {
    await k.go('bv', { theme, tone }); await more();
    const m = await ev("(() => { const e = document.querySelector('.wz-view-menu'), r = e.getBoundingClientRect(), v = [...e.querySelectorAll('[data-view]')]; return { n: v.length, marks: v.filter((b) => b.querySelector(':scope > svg')?.getBoundingClientRect().width >= 20).length, says: v.map((b) => b.querySelector('.wz-view-say')?.textContent ?? ''), caps: v.some((b) => getComputedStyle(b.querySelector('.wz-view-say')).textTransform === 'uppercase'), whole: r.right <= innerWidth && r.bottom <= innerHeight }; })()");
    ok(`V1 [${theme}] every view under More has its mark and its line`, m.n >= 3 && m.marks === m.n && m.says.every((s) => s.length > 8) && !m.caps && m.whole, m); await app.key('Escape'); await sleep(250);
  }
  await k.go('bv', { theme: 'plateau', tone: 'light' }); await view('web');
  const start = () => ev("(() => { const e = document.querySelector('.wz-webstart'); return e && { notes: e.querySelectorAll('[data-web-note]').length, say: e.querySelector('h3').textContent, lines: e.querySelectorAll('line:not([data-live])').length, tying: e.hasAttribute('data-tying') }; })()");
  const s0 = await start(), apart = await ev("(() => { const r = [...document.querySelectorAll('[data-web-note], .wz-webstart-say')].map((e) => e.getBoundingClientRect()); return r.every((a, i) => r.slice(i + 1).every((b) => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); })()");
  ok('V2 the Web with no ties shows her notes in a ring, none over another, and what to do', s0?.notes === 6 && s0.say.length > 8 && apart, { s0, apart });
  await k.press('[data-web-note="bv-0"]', 300); const s1 = await start(); await k.key('Escape', 'Escape', 27); await sleep(300); const s2 = await start();
  ok('V3 a press takes one up and names it; Esc lets it go', s1.tying && s1.say.includes('The Ninth Boat') && !s2.tying && (await ties()).length === 0, { s1, s2 });
  await k.press('[data-web-note="bv-0"]', 250); await k.press('[data-web-note="bv-2"]', 500); const s3 = await start(), t1 = await ties();
  ok('V3 two presses tie two notes, and the tie is the Board\u2019s own', t1.join() === 'bv-0+bv-2' && s3.lines === 1, { t1, s3 });
  await k.press('[data-web-note="bv-1"]', 250); await k.press('[data-web-note="bv-3"]', 1200); ok('V4 at the second tie the Web itself stands', await ev("!document.querySelector('.wz-webstart') && document.querySelectorAll('[data-web-sheet] [data-web-dot]').length") === 6, await ties());
  await k.press('[data-web-dot="bv-0"]', 500); await k.press('[data-web-tie]', 300); const lit = await ev("document.querySelector('[data-web-tie]').getAttribute('aria-pressed')"); await k.press('[data-web-dot="bv-4"]', 900); const t3 = await ties();
  ok('V5 from an open dot, Tie to Another and a press on another ties them', lit === 'true' && t3.length === 3 && t3.includes('bv-0+bv-4'), { lit, t3 });
  await view('walk'); const walk = () => ev("(() => { const c = document.querySelector('.walk-card[aria-current=step]'), r = c.getBoundingClientRect(), s = (d) => document.querySelector(`.walk-side[data-side='${d}']`)?.getBoundingClientRect(), a = s('prev'), b = s('next'); return { id: c.dataset.boxId, w: Math.round(r.width), mid: Math.round((r.top + r.bottom) / 2 / innerHeight * 100), prev: a && a.right <= r.left, next: b && b.left >= r.right }; })()");
  const w0 = await walk(); await k.press(".walk-side[data-side='next']", 900); const w1 = await walk(); await k.press(".walk-side[data-side='prev']", 900); const w2 = await walk();
  ok('V6 the Walk is larger on a large screen, about the middle, with the next one at its side', w0.w > 850 && w0.mid > 25 && w0.mid < 62 && w0.next === true && !w0.prev, w0); ok('V6 a press on the one at its side goes there, and back', w1.id !== w0.id && w1.prev === true && w2.id === w0.id, { w0, w1, w2 });
  const words = {}; for (const th of ['plateau', 'flux', 'machina']) { await ev(`window.wrizoTheme.set('${th}'); null`); await sleep(500); words[th] = await ev("[...document.querySelectorAll('.walk-door')].map((e) => e.textContent).join('|')"); }
  // SUCCESSOR (FIX, Jan 1: L138 takes "a" out of names, buttons and lists). The old line:
  //> ok('V7 its doors say the same in every theme', new Set(Object.values(words)).size === 1 && words.plateau.startsWith('Edit|Write This|Place a Page'), words);
  ok('V7 its doors say the same in every theme', new Set(Object.values(words)).size === 1 && words.plateau.startsWith('Edit|Write This|Place Page'), words);
});
