// NO NAME OVER NOMAD'S LAND IS CUT BY A WINDOW'S EDGE (Fable, Dec 30). The top row came up that day (Nick: "some real estate at the top of the screen too if we move the rail up a bit"), and the windows as tall as the screen
// began in the middle of its words. They begin under them now. On his own window (2048 x 1152 at 1.25), on a laptop, and on a low one.
//   W1  Export over a Page      W2  New, every kind of Page      W3  Faces over a Board      W4  Build Index over an Index
//       every name in the top row stands whole (above the window, or clear of it at a side), the window ends inside the screen, and no gray lies over the land
const { hand, sleep, J } = await import('../nomad-hand.mjs');
const look = (q) => `(() => { const w = document.querySelector(${J(q)}); if (!w) return null; const r = w.getBoundingClientRect(), words = [];
  for (const e of document.querySelectorAll('.reorg-top *')) { if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue; const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); if (b.width > 2) words.push([e.textContent.trim().slice(0, 18), Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]); }
  const over = w.parentElement, gray = getComputedStyle(over).backgroundColor; return { window: [r.left, r.top, r.right, r.bottom].map(Math.round), high: innerHeight, words: words.length, cut: words.filter((b) => b[1] < r.right && b[3] > r.left && b[2] < r.top && b[4] > r.top), gray }; })()`;
const T = '2026-04-01T00:00:00.000Z';
await hand('NOMAD-WINDOWS-NAMES-DEC30', 12, async (k) => { const { app, ev, ok } = k;
  const there = (q) => app.waitFor(`!!document.querySelector(${J(q)})`, { label: q, timeout: 15000 }).then(() => sleep(900), () => {});
  const say = async (tag, of, q) => { const g = await ev(look(q)) ?? await ev("({ none: location.hash, dialogs: [...document.querySelectorAll('[role=dialog]')].map((e) => e.className).slice(0, 4), page: document.querySelector('.mode-page')?.innerText.slice(0, 120) ?? null })"); await k.shot(`names-${of.split(' ')[0]}-${k.W}x${k.H}`); ok(`${tag} ${of}: no name over the land is cut by the window's edge, the window ends inside the screen, and nothing grays the land`, !!g && !!g.window && g.words >= 5 && g.cut.length === 0 && g.window[3] <= g.high - 6 && /rgba\(0, 0, 0, 0\)|transparent/.test(g.gray), g); };
  for (const [W, H, d] of [[2048, 1152, 1.25], [1366, 768, 1], [1366, 625, 1]]) {
    const tag = `[${W} x ${H}]`; await k.window(W, H, d); await k.fresh();
    await ev(`(() => { const p = window.wrizoCreateProject('Bread and Brine'), mk = (id, text, i, name) => { window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:0' + i + '.000Z', origin: 'project', source: 'page', projectId: p.id, pageType: 'manuscript' }); window.wrizoPatchEntry(id, { orderIndex: i, pageSettings: { name } }); };
      mk('ch', 'Maren salted the cod on the quay. The brine was strong enough to float an egg.', 0, 'The Quay'); mk('ix', '', 1, 'Index');
      window.wrizoPatchProject(p.id, { docSettings: { index: { v: 1, entries: { brine: { term: 'brine', at: '${T}' }, cod: { term: 'cod', at: '${T}' } } } } }); window.wrizoFlushNow(); return true; })()`);
    await k.go('zp'); await app.keyCombo('e', { shift: true }); await there('[data-export-window]'); await say(tag, 'W1 Export', '[data-export-window]');
    await k.go('zp'); await k.press('.wz-reorg-rail [data-category="reorg-docs"]', 900); await there('[data-onelist]'); await k.press('[data-onelist] [data-new="window"]', 900); await there('[data-new-window]'); await say(tag, 'W2 New', '[data-new-window]');
    await k.go('zb'); await app.keyCombo('k'); await there('[data-find-q]'); await app.cdp('Input.insertText', { text: 'faces' }); await sleep(600); await app.key('Enter'); await there('[data-faces-window]'); await say(tag, 'W3 Faces', '[data-faces-window]');
    await k.go('ix'); await there('[data-index-edit]'); await k.press('[data-index-edit]', 900); await there('[data-index-window]'); await say(tag, 'W4 Index', '[data-index-window]');
  }
});
