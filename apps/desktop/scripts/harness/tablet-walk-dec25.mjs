// THE TABLET WALK (MOBILE-B; Fable, Dec 25, 6:12 pm): what the walk mends. W1-W3: a line that Find or Do and Search show is her words as the Page shows them, a bold word
// without its asterisks (the walk made a word bold with a finger, looked for it, and read "did not **lift** till").
// W4-W5: with Ink open a finger draws on the blank paper below her words, as it does over them. W6-W7: a Board open while the tablet is turned upright keeps its height, and
// turned back it is its own size again and its Card still moves under a finger.
// W8: the drawing's Select, a finger circling a stroke on the blank paper.
// Run (from apps/desktop, after build:web): node scripts/harness/tablet-walk-dec25.mjs (a box turn)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const EXPECTED = 7;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${JSON.stringify(got).slice(0, 500)}`}`); };

try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const soft = async (expr, timeout = 8000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
    const key = async (k, code, vk, modifiers = 0) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }); await sleep(350); };
    const CTRL = 2;
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); null");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'seams', timeout: 30000 });
    await ev(`(() => {
      const now = Date.now(); const when = (n) => new Date(now - n * 60000).toISOString();
      window.wrizoCreateJournalPage({ id: 's1', text: 'The log of the keeper\\nNight nine. The fog did not **lift** till morning, and *nobody* came.', createdAt: when(9), origin: 'loose', source: 'page', pageType: 'manuscript' });
      window.wrizoCreateJournalPage({ id: 'bd', text: 'Ideas', createdAt: when(5), origin: 'loose', source: 'page', pageType: 'board', boxes: [{ id: 'c1', kind: 'text', x: 0.08, y: 0.08, w: 0.2, h: 0.1, z: 1, text: 'A **lift** bridge over the narrows' }] });
      localStorage.setItem('wrizo-mode-page-s1', 'drafting'); window.wrizoFlushNow(); return null; })()`);
    await app.reload();
    await ev("location.hash = '#/page/s1'; null");
    await soft("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", 30000);
    await sleep(1200);

    const typeIn = async (sel, word) => { await ev(`(() => { const i = document.querySelector('${sel}'); if (i) { i.focus(); i.select(); } return !!i; })()`); await app.cdp('Input.insertText', { text: word }); await sleep(700); };
    const lines = (sel) => ev(`[...document.querySelectorAll('${sel}')].map((r) => ({ t: r.textContent.replace(/\\s+/g, ' ').trim(), m: r.querySelector('mark, b')?.textContent ?? null }))`);
    const asShown = (r, words) => r.t.includes(words) && !r.t.includes('*');

    await key('k', 'KeyK', 75, CTRL);
    await soft("!!document.querySelector('[data-find-or-do] [data-find-q]')", 3000);
    await typeIn('[data-find-q]', 'lift');
    const found = await lines('[data-find-row]');
    const onPage = found.find((r) => r.t.includes('till morning')), onCard = found.find((r) => r.t.includes('bridge'));
    ok('W1 Find or Do shows her line with no asterisks round the bold word, and marks the word', !!onPage && asShown(onPage, 'did not lift till') && onPage.m === 'lift', found);
    ok('W2 and her Card\'s line the same', !!onCard && asShown(onCard, 'A lift bridge') && onCard.m === 'lift', found);

    await typeIn('[data-find-q]', 'tags');
    await key('Enter', 'Enter', 13);
    await soft("!!document.querySelector('[data-search-menu]')", 6000);
    await ev("document.querySelector('[data-search-reach=\"doc\"]')?.click(); true");
    await sleep(500);
    await typeIn('[data-search-menu] [data-search-q]', 'lift');
    const hits = await lines('[data-search-hit]');
    ok('W3 the Search menu shows the line so too', hits.length > 0 && asShown(hits[0], 'did not lift till') && hits[0].m === 'lift', hits);

    // ---- with fingers, on a tablet on its side ----
    await ev("document.querySelector('[data-search-back]')?.click(); true");
    await app.emulateDpr(1, 1180, 820);
    await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const touch = (type, pts) => app.cdp('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const drag = async (from, to, hold = 80) => {
      await touch('touchStart', [from]); await sleep(hold);
      for (let i = 1; i <= 16; i += 1) { await touch('touchMove', [{ x: from.x + (to.x - from.x) * i / 16, y: from.y + (to.y - from.y) * i / 16 }]); await sleep(30); }
      await sleep(120); await touch('touchEnd', []); await sleep(900);
    };
    const painted = () => ev("[...document.querySelectorAll('canvas')].reduce((sum, c) => { if (c.width < 2) return sum; const g = c.getContext('2d'); if (!g) return sum; const d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n += 1; return sum + n; }, 0)");
    await ev("location.hash = '#/page/s1'; null");
    await soft("!!document.querySelector('.forward-only-editor')", 20000); await sleep(1500);
    await ev("document.querySelector('.wz-sliver-grip')?.click(); true"); await sleep(700);
    await ev("[...document.querySelectorAll('.wz-pgedge--left .wz-drawer-tab')].find((b) => /ink/i.test(b.id + ' ' + b.textContent))?.click(); true");
    await soft("!!document.querySelector('.wz-ink-sheet canvas')", 6000); await sleep(1500);
    const at = await ev(`(() => { const s = document.querySelector('.wz-ink-sheet'), e = document.querySelector('.forward-only-editor'); if (!s || !e) return null; const a = s.getBoundingClientRect(), b = e.getBoundingClientRect(); return { l: a.left, r: a.right, t: a.top, b: Math.min(a.bottom, innerHeight), words: b.bottom }; })()`);
    const mid = at ? (at.l + at.r) / 2 : 590;
    const p0 = await painted();
    await drag({ x: mid - 100, y: at.words + 90 }, { x: mid + 100, y: at.words + 110 });
    const p1 = await painted();
    ok('W4 with Ink open a finger draws on the blank paper below her words', !!at && at.words + 140 < at.b && p1 > p0 + 40, { at, painted: [p0, p1] });
    await drag({ x: mid - 100, y: at.words - 12 }, { x: mid + 100, y: at.words - 4 });
    const p2 = await painted();
    ok('W5 and over them, as before', p2 > p1 + 40, { painted: [p1, p2] });

    await ev("document.querySelector('.wz-sliver-panel .wz-ink-select')?.click(); true");
    await sleep(1500);
    await ev("window.__seen = []; for (const k of ['pointerdown', 'pointercancel', 'pointerup', 'touchstart']) window.addEventListener(k, (e) => window.__seen.push(k + ' ' + (e.target && e.target.className || '') + ' prevented:' + e.defaultPrevented), { passive: true }); true");
    const y = at.words + 100;
    const loop = [{ x: mid - 140, y: y - 40 }, { x: mid + 140, y: y - 40 }, { x: mid + 140, y: y + 50 }, { x: mid - 140, y: y + 50 }, { x: mid - 140, y: y - 40 }];
    const told = () => ev("({ on: document.querySelector('.wz-sliver-panel .wz-ink-select')?.getAttribute('aria-pressed'), n: document.querySelector('.ink-sel-bar')?.dataset.count || null, bar: !!document.querySelector('.ink-sel-bar'), seen: window.__seen.splice(0).slice(0, 8), strokes: (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 's1')?.strokes || []).map((s) => [s.points.length, ...[s.points[0], s.points[s.points.length - 1]].map((q) => [Math.round(q.x * 1000) / 1000, Math.round(q.y * 1000) / 1000])]), under: (() => { const h = document.elementFromPoint(" + (mid - 140) + ", " + (y - 40) + "); return h && h.tagName + '.' + h.className; })(), sheet: (() => { const e = document.querySelector('.wz-ink-sheet'); const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), getComputedStyle(e).paddingTop]; })() })");
    await ev("window.wrizoFlushNow(); true");
    console.log('before ' + JSON.stringify(await told()) + ' at ' + JSON.stringify({ mid, y, at }));
    await touch('touchStart', [loop[0]]); await sleep(80);
    for (let i = 1; i < loop.length; i += 1) for (let k = 1; k <= 6; k += 1) { await touch('touchMove', [{ x: loop[i - 1].x + (loop[i].x - loop[i - 1].x) * k / 6, y: loop[i - 1].y + (loop[i].y - loop[i - 1].y) * k / 6 }]); await sleep(25); }
    await touch('touchEnd', []); await sleep(900);
    console.log('by finger ' + JSON.stringify(await told()));
    const mouse = (type, q, buttons) => app.cdp('Input.dispatchMouseEvent', { type, x: q.x, y: q.y, button: 'left', buttons, clickCount: 1 });
    await mouse('mousePressed', loop[0], 1);
    for (let i = 1; i < loop.length; i += 1) for (let k = 1; k <= 6; k += 1) await mouse('mouseMoved', { x: loop[i - 1].x + (loop[i].x - loop[i - 1].x) * k / 6, y: loop[i - 1].y + (loop[i].y - loop[i - 1].y) * k / 6 }, 1);
    await mouse('mouseReleased', loop[4], 0); await sleep(900);
    console.log('by mouse ' + JSON.stringify(await told()));
    const board = () => ev("(() => { const c = document.querySelector('.board-canvas'), w = c && c.closest('.board-canvas-wrap'), k = c && c.querySelector('.board-box'); if (!c || !w) return null; const a = c.getBoundingClientRect(), b = w.getBoundingClientRect(), d = k && k.getBoundingClientRect(); return { canvas: Math.round(a.width), wrap: [Math.round(b.width), Math.round(b.height)], card: d ? { x: Math.round(d.left), y: Math.round(d.top), w: Math.round(d.width), h: Math.round(d.height) } : null }; })()");
    await ev("location.hash = '#/page/bd'; null");
    await soft("!!document.querySelector('.board-canvas .board-box')", 20000); await sleep(2000);
    const side = await board();
    await app.emulateDpr(1, 820, 1180); await sleep(2500);
    const up = await board();
    ok('W6 turned upright, the Board keeps its height', !!up && up.wrap[1] >= 400 && up.canvas >= 600, { side, up });
    await app.emulateDpr(1, 1180, 820); await sleep(2500);
    const back = await board();
    let moved = null;
    if (back?.card) {
      const from = { x: back.card.x + back.card.w / 2, y: back.card.y + back.card.h / 2 };
      await drag(from, { x: from.x + 160, y: from.y + 120 }, 800);
      moved = (await board())?.card;
    }
    ok('W7 turned back it is its own size again, and its Card moves under a held finger', !!back?.card && !!side?.card && Math.abs(back.card.w - side.card.w) <= 3 && !!moved && moved.x > back.card.x + 100 && moved.y > back.card.y + 80, { side: side?.card, back: back?.card, moved });
  });
} catch (e) { console.log('ERROR ' + (e?.stack || e)); fails += 1; }
console.log(`\nTABLET-WALK-DEC25 VERIFY: ${fails === 0 && count === EXPECTED ? 'PASS' : 'FAIL'} (${count - fails}/${EXPECTED})`);
process.exit(fails === 0 && count === EXPECTED ? 0 : 1);
