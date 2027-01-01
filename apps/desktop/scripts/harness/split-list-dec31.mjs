// A LIST OF THE RAIL WITH SOMETHING BESIDE HER PAGE (Fable, Dec 31, 2026; a sitting as a new writer). At his laptop's size her Page shrank to half under the list and what stood beside it grew; at his screen's the list lay over the first inches of
// every line; over a script it opened at 560. Now it is 320, and her words stand between it and what is beside them.
//   L1  with the list open none of her words is under it, none under what is beside her Page, and her letters keep at least six tenths of their size (more than eight at his laptop's and his screen's): a Page and a script, at his laptop, a small one and his screen, and in Fugue, whose list has its own width
//       (one clear pixel at the right, not two: where a screen's own pixels are in quarters her last letter stands a pixel and a half clear)
//   L2  what is beside her Page does not move for a list, and when the list shuts her Page stands exactly where it stood
//   W1  the same with the Workshop beside her Page, and laid in a few looks: the two had sent each other round without end, and the window locked (FIX found it: beside-sizes-dec25)
//   M1  the new Map in a narrow pane: every tool is in sight, none under another thing (the dice)          M2  in Fugue, where tools are words, the row above the map has its marks where the words have no room
// RED before components/DeskFrame.tsx besideYieldFor, store/scriptYield.ts `beside` and studio/atlas/atlas.css's narrow rows. Run: node scripts/harness/split-list-dec31.mjs (from apps/desktop; the browser draws the new Map with WS_WEBGL, set here).
process.env.WS_WEBGL ??= '1';
const { hand, sleep } = await import('../nomad-hand.mjs');
const BOX = (q) => `(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 2 ? [r.left, r.top, r.right, r.bottom].map((x) => Math.round(x * 10) / 10) : null; })()`;
// her words' own left and right, by the letters
const WORDS = "(() => { let l = 1e9, r = -1e9; for (const e of document.querySelectorAll('.mode-page .forward-only-editor .wz-row, .script-sheet .script-el')) { const g = document.createRange(); g.selectNodeContents(e); for (const b of g.getClientRects()) if (b.width > 2 && b.left > -2000 && b.top < innerHeight && b.bottom > 0) { l = Math.min(l, b.left); r = Math.max(r, b.right); } } return r > l ? [Math.round(l), Math.round(r)] : null; })()";
const PAGE = '.mode-page, .script-sheet', LIST = '.wz-cascade-panel[data-visible="true"]', SIDE = '.wz-split-asset', PAGES = '.wz-strip-item[data-category="reorg-docs"]';
const near = (a, b) => !!a && !!b && [0, 1, 2].every((i) => Math.abs(a[i] - b[i]) <= 1);   // left, top, right: a Page's foot is the notice's too, which comes and goes
await hand('SPLIT-LIST-DEC31', 22, async (k) => {
  const { app, ev, ok } = k; await k.window(1536, 864, 1.25); await k.fresh();
  await ev(`(() => { localStorage.setItem('wrizo-fugue', '1'); localStorage.setItem('wrizo-fugue-knows', '1'); const W = window, at = '2026-04-07T00:00:00.000Z', el = (t, text, i) => ({ id: 'e' + i, t, text });
    W.wrizoCreateJournalPage({ id: 'zs', text: 'INT. KITCHEN - NIGHT', pageType: 'script', createdAt: at, source: 'page', origin: 'loose' });
    W.wrizoPatchEntry('zs', { script: { v: 1, scenes: [{ id: 'e0', heading: el('scene', 'INT. KITCHEN - NIGHT', 0), body: [el('action', 'Mara lights the lamp and counts the hulls again. The ledger lies open on the table, and the second number is hers.', 1), el('character', 'MARA', 2), el('dialogue', 'Eleven.', 3)] }] } });
    W.wrizoCreateJournalPage({ id: 'zm', text: 'The Salt Coast', pageType: 'board', createdAt: at, source: 'page', origin: 'loose', boxes: [{ id: 'zm-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at }] }); W.wrizoFlushNow(); return null; })()`);
  await app.reload(); await sleep(1200);
  for (const [theme, W, H, d] of [['machina', 1536, 864, 1.25], ['machina', 1366, 768, 1], ['machina', 2048, 1152, 1.25], ['volant', 2048, 1152, 1.25]]) for (const id of ['zp', 'zs']) {
    await k.window(W, H, d); await k.go(id, { theme }); await sleep(900); await ev(`window.wrizoSplit.open('${id}', { entryId: 'zb' }); null`); await sleep(1700); await app.mouseMove(W - 300, H - 60); await sleep(300);
    const tag = `[${theme} ${W}, ${id === 'zp' ? 'a Page' : 'a script'}]`, page0 = await ev(BOX(PAGE)), side0 = await ev(BOX(SIDE));
    await k.press(PAGES, 1500); const words = await ev(WORDS), list = await ev(BOX(LIST)), page = await ev(BOX(PAGE)), side = await ev(BOX(SIDE));
    ok(`${tag} L1 her words stand between the list and what is beside them, their size kept`, !!words && !!list && !!side && !!page0 && words[0] >= list[2] + 2 && words[1] <= side[0] - 1 && (page[2] - page[0]) / (page0[2] - page0[0]) >= 0.6, { words, list, side, page, page0 });
    if (theme === 'machina' && W === 1536) await k.shot(`split-list-${id}`);
    await k.press(PAGES, 1500); const page1 = await ev(BOX(PAGE)), side1 = await ev(BOX(SIDE)), shut = !(await ev(BOX(LIST)));
    ok(`${tag} L2 what is beside her Page did not move, and her Page is back where it stood`, near(side, side0) && near(side1, side0) && near(page1, page0) && shut, { side0, side, side1, page0, page1, shut });
  }
  for (const [theme, W, H, d] of [['machina', 1536, 864, 1.25], ['machina', 2560, 1250, 1], ['volant', 2048, 1152, 1.25], ['nomad', 2048, 1152, 1.25]]) {
    await k.window(W, H, d); await k.go('zp', { theme }); await sleep(900);
    await ev("(() => { const set = CSSStyleDeclaration.prototype.setProperty; window.__laid = 0; CSSStyleDeclaration.prototype.setProperty = function (n, ...r) { if (n === '--wz-k') window.__laid += 1; return set.call(this, n, ...r); }; document.querySelector('[data-mode-key=\"workshop\"]')?.click(); return null; })()"); await sleep(1700); await app.mouseMove(W - 300, H - 60); await sleep(300);
    const page0 = await ev(BOX(PAGE)), side0 = await ev(BOX(SIDE)); await ev('window.__laid = 0; null');
    await k.press(PAGES, 1500); const words = await ev(WORDS), list = await ev(BOX(LIST)), page = await ev(BOX(PAGE)), side = await ev(BOX(SIDE)); await k.press(PAGES, 1500); const page1 = await ev(BOX(PAGE)), laid = await ev('window.__laid');
    ok(`[${theme} ${W}] W1 beside the Workshop too: her words between the list and it, her Page back where it stood, laid in a few looks`, !!words && !!list && !!side0 && !!page0 && words[0] >= list[2] + 2 && words[1] <= side[0] - 1 && (page[2] - page[0]) / (page0[2] - page0[0]) >= 0.6 && near(side, side0) && near(page1, page0) && laid <= 30, { words, list, side0, side, page0, page, page1, laid });
  }
  // the Map in a narrow pane
  for (const theme of ['machina', 'volant']) {
    await k.window(1536, 864, 1); await k.go('zp', { theme }); await sleep(700); await ev("window.wrizoSplit.open('zp', { entryId: 'zm' }); null"); await app.waitFor("!!document.querySelector('[data-atlas][data-stands]')", { label: 'the new map', timeout: 90000 }).catch(() => {}); await sleep(1500);
    if (theme === 'machina') {
      const tools = await ev("(() => { const pane = document.querySelector('.wz-atlas'), p = pane.getBoundingClientRect(); return [...pane.querySelectorAll('.wz-atlas-dock button')].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return [b.dataset.atlasTool || b.textContent.trim(), r.left >= p.left - 1 && r.right <= p.right + 1 && r.bottom <= p.bottom + 1 && r.width > 20 && b.contains(hit)]; }); })()");
      ok('M1 every tool of the Map in sight in a narrow pane, none under anything', tools.length >= 10 && tools.every((x) => x[1]), tools); await k.shot('split-map-narrow');
    } else {
      const marks = await ev("[...document.querySelectorAll('.wz-atlas .wz-atlas-top button')].map((b) => [b.getAttribute('aria-label') || b.textContent.trim(), [...b.children].some((c) => { const r = c.getBoundingClientRect(); return r.width > 6 && getComputedStyle(c).display !== 'none'; }) || !b.children.length])");
      ok('M2 in Fugue the row above it has a mark for each', marks.length >= 5 && marks.every((x) => x[1]), marks);
    }
  }
});
