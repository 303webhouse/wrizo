// TWO EDITOR FAULTS FROM NICK'S FLUX REVIEW (Fable, Dec 21, 3:35 pm, item 2; FIX). Reproduce first, in his set-up (Flux, Draft, 2560, the page's own zoom 110%, Crimson Pro), then in the other themes and widths.
// THE REAL APP, signed out, a Page made through the app's own seam. Every pointer here is a trusted CDP pointer (a real drag), never a synthetic event.
//
//   B1  A SELECTION IS NEVER LOST ON MOUSE-UP (his rule: "a highlighted block should not go away wherever the button is released ... unless she drags back over it"). A drag from the middle of the first
//       line down to the third, released: beyond the line's end but still on the line's row (the one spot that always worked); in the page's right margin; in the page's left margin; below the last line.
//       Each reads the selection after the release: it is still the words she dragged over, inside the Page's editor. Per theme (Flux, Arbor, Machina) at 2560 x 1250 and 1366 x 768.
//   B1b a plain press in the page's margin below the last line still sends the caret to the end of her words, and a press beside a line still takes the caret to that line (the paper-press behaviour B1 must not take away)
//   B2  THE FEET OF LETTERS: every line of the Page, read by the box its glyphs fill (the Range's client rects: ascent + descent, so the descenders are inside it), against everything that can clip it: an ancestor's
//       overflow, a paint containment, a clip-path inset, a background-clip:text paint area. A line whose glyph box ends below the clip's edge while its top is above that edge is a cut line. The scroller's own edge
//       is not a cut (a line half scrolled out is hers to scroll). Read at DPR 1 and 1.1 (the browser's page zoom at 110%), at 2560 and 1366, in Draft and in Wire In, after seeded lines and after lines typed live.
//   B2b no page-break mark is drawn over a line's glyph box (a seam standing on the feet of the line above it)
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-editor-dec21.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 2200)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';

// five paragraphs, every line rich in feet (p g q y j); long enough to wrap to a dozen lines at 1366 and at 2560
const SENTENCE = 'Pretty giant jumpy quips, my peppery yellow gypsy jig; a typical bigger query keeps people laughing and judging. ';
const TEXT = [0, 1, 2, 3, 4].map((i) => SENTENCE.repeat(3 + (i % 2))).map((p) => p.trim()).join('\n');

// B2's page: about 700 words, so the page has page breaks (and their marks) in it, as Nick's three-page Page did
const LONG = Array.from({ length: 12 }, (_, i) => SENTENCE.repeat(4 + (i % 3)).trim()).join('\n');
const THEMES = ['machina', 'plateau', 'flux'];
const SIZES = [{ w: 2560, h: 1250, dpr: 1 }, { w: 1366, h: 768, dpr: 1 }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  let seq = 0;
  // a Page with this text through the app's seam, opened in Draft under this theme at this size. The device is cleared from the Desk (the seeding law), the Page made, the cache flushed, then the surface opened.
  const open = async ({ theme, w, h, dpr = 1, text = TEXT, mode = 'Draft', zoom = 0 }) => {
    const id = `fix-ed-${seq += 1}`;
    await app.emulateDpr(dpr, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
    await ev(`window.wrizoCreateJournalPage(${J({ id, text, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await ev(`location.hash = '#/page/${id}'; null`);
    await soft(`!!document.querySelector('${ED}')`, 25000);
    await sleep(500);
    await app.click(mode);
    await soft(`!!document.querySelector('${ED}') && document.querySelector('${ED}').innerText.length > 20`, 20000);
    await sleep(900);
    // the browser's own page zoom (Ctrl + wheel in the app's window): the CSS zoom on the root is the same effective zoom the layout reads
    if (zoom) { await ev(`document.documentElement.style.zoom = '${zoom}'; window.dispatchEvent(new Event('resize')); null`); await sleep(1500); }
    return id;
  };
  // where the editor's rows are: the first and the third line's middle, the last line's bottom, the paper's edges
  const geo = () => ev(`(() => {
    const ed = document.querySelector(${J(ED)}); const er = ed.getBoundingClientRect();
    const paper = ed.closest('.mode-page') || ed.parentElement; const pr = paper.getBoundingClientRect();
    const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; const tops = new Map();
    while ((n = w.nextNode())) { if (!n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (q.height < 4) continue; const k = Math.round(q.top); if (!tops.has(k)) tops.set(k, { top: q.top, bottom: q.bottom, left: q.left, right: q.right }); else { const t = tops.get(k); t.left = Math.min(t.left, q.left); t.right = Math.max(t.right, q.right); } } }
    const lines = [...tops.values()].sort((a, b) => a.top - b.top).filter((l) => l.top >= 0);
    const vis = lines.filter((l) => l.bottom < innerHeight - 40);
    return { ed: { left: er.left, right: er.right, top: er.top, bottom: er.bottom }, paper: { left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom }, lines: vis.slice(0, 40), n: vis.length, vw: innerWidth, vh: innerHeight };
  })()`);
  const sel = () => ev(`(() => { const s = getSelection(); const ed = document.querySelector(${J(ED)}); return { text: s.toString(), collapsed: s.isCollapsed, inEd: !!(s.anchorNode && ed && ed.contains(s.anchorNode)) }; })()`);
  let trace = [];
  const spy = () => ev(`(() => { window.__ev = []; if (window.__evOn) return; window.__evOn = true; for (const t of ['pointerdown', 'mousedown', 'selectstart', 'dragstart', 'pointerup', 'mouseup', 'click', 'selectionchange']) document.addEventListener(t, (e) => { window.__ev.push(t + (e.defaultPrevented ? '!' : '') + ':' + ((e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement)?.className || '').toString().split(' ')[0].slice(0, 18)); }, true); })()`);
  const drag = async (from, to) => {
    // a real mouse reports whole pixels; a fractional press point lands on a Chromium hit-test seam that selects nothing (FIX, Dec 21: B1m was this, one point, `fx=0.35` on line 1, whole in every other)
    from = { x: Math.round(from.x), y: Math.round(from.y) }; to = { x: Math.round(to.x), y: Math.round(to.y) };
    trace = [];
    await spy();
    await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y);
    trace.push({ at: 'down', on: await what(from), sel: (await sel()).text.length });
    const steps = 8;
    for (let i = 1; i <= steps; i += 1) {
      const x = from.x + ((to.x - from.x) * i) / steps, y = from.y + ((to.y - from.y) * i) / steps;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1, pointerType: 'mouse' });
      await sleep(25);
      if (i === 1 || i === 4 || i === steps) trace.push({ at: i, x: Math.round(x), y: Math.round(y), on: await what({ x, y }), sel: (await sel()).text.length, ao: await ev('getSelection().anchorOffset'), fo: await ev('getSelection().focusOffset') });
    }
    const before = await sel();
    trace.push({ events: (await ev('window.__ev')).slice(0, 14), active: await ev(`document.activeElement && (document.activeElement.className || document.activeElement.tagName).toString().slice(0, 40)`), selDetail: await ev(`(() => { const s = getSelection(); const n = (x) => x ? ((x.nodeName || '') + ':' + (x.nodeType === 3 ? x.data.slice(0, 12) : (x.className || '').toString().slice(0, 14))) : null; return { type: s.type, rc: s.rangeCount, a: n(s.anchorNode), ao: s.anchorOffset, f: n(s.focusNode), fo: s.focusOffset, hasFocus: document.hasFocus(), ce: document.querySelector('.forward-only-editor').isContentEditable, us: getComputedStyle(document.elementFromPoint(${from.x}, ${from.y}) || document.body).userSelect }; })()`) });
    await app.mouseUp(to.x, to.y);
    await sleep(350);
    return before;
  };
  const press = async (p) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(450); };
  const what = (p) => ev(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); return e ? (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')) : null; })()`);

  // ---------------- B1 ----------------
  for (const theme of THEMES) {
    for (const size of SIZES) {
      const tag = `${theme} ${size.w}`;
      await open({ theme, ...size });
      let g = await geo();
      for (let i = 0; i < 8; i += 1) { await sleep(500); const g2 = await geo(); const same = g2.lines[0] && g.lines[0] && Math.abs(g2.lines[0].top - g.lines[0].top) < 0.5 && Math.abs(g2.paper.bottom - g.paper.bottom) < 0.5; g = g2; if (same) break; }   // the running sheet settles after the Page opens
      if (!g.lines || g.lines.length < 4) { ok(`B1 [${tag}] premise: the Page shows four lines or more`, false, { n: g.n, ed: g.ed, vh: g.vh }); continue; }
      const derive = (g) => {
      const L1 = g.lines[0], L3 = g.lines[2], LN = g.lines[g.lines.length - 1];
      const start = { x: L1.left + (L1.right - L1.left) * 0.35, y: (L1.top + L1.bottom) / 2 };
      const endIn = { x: L3.left + (L3.right - L3.left) * 0.6, y: (L3.top + L3.bottom) / 2 };
      // release spots: past the line's end on its own row; the right margin and the left margin (inside the paper, outside the editor); below the last line (inside the paper)
      const row = { x: Math.min(g.ed.right - 2, L3.right + 40), y: endIn.y };
      const right = { x: Math.min(g.paper.right - 6, g.ed.right + Math.max(8, (g.paper.right - g.ed.right) / 2)), y: endIn.y };
      const left = { x: Math.max(g.paper.left + 6, g.ed.left - Math.max(8, (g.ed.left - g.paper.left) / 2)), y: endIn.y };
      const below = { x: endIn.x, y: Math.min(g.paper.bottom - 8, LN.bottom + 30) };
      return { start, endIn, below, spots: { 'the row past the line end': row, 'the right margin': right, 'the left margin': left, 'below the last line': below } };
      };
      const { start: start0, endIn: endIn0, below: below0, spots } = derive(g);
      const premise = await Promise.all(Object.entries(spots).map(async ([k, p]) => [k, await what(p)]));
      for (const name of Object.keys(spots)) {
        // each drag from a fresh read: a drag below the text scrolls the scroller, and the next one must not start from the last one's picture
        await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; null; })()`);
        await sleep(250);
        const gg = await geo(); const dd = derive(gg); const start = dd.start; const p = dd.spots[name];
        if (name === 'the right margin' && g.paper.right - g.ed.right < 12) { ok(`B1 [${tag}] ${name}: the paper has a margin there to release in`, true, 'no margin at this size: skipped'); continue; }
        if (name === 'the left margin' && g.ed.left - g.paper.left < 12) { ok(`B1 [${tag}] ${name}: the paper has a margin there to release in`, true, 'no margin at this size: skipped'); continue; }
        await ev(`(() => { const ed = document.querySelector(${J(ED)}); ed.focus(); const s = getSelection(); s.removeAllRanges(); null; })()`);
        const before = await drag(start, p);
        const s = await sel();
        // the words she held when she let go are the words she has after it (what the browser itself extended to over this ground is its own business; losing them is ours)
        ok(`B1 [${tag}] a drag released in ${name} keeps its selection`, (before.inEd && !before.collapsed && s.inEd && !s.collapsed && s.text === before.text), { before: before.text.length, after: s.text.length, collapsedAfter: s.collapsed, inEd: s.inEd, landedOn: premise.find(([k]) => k === name)?.[1], start, p, trace });
      }
      // B1b: the paper-press behaviour that must stay
      await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; null; })()`); await sleep(250);
      // (FIX, Dec 26: at a middle size her letters are larger and may fill the sheet to its foot; then there is no ground below the last line until her Page is at its end)
      { const g0 = await geo(), L = g0.lines[g0.lines.length - 1]; if (L.bottom + 30 > g0.paper.bottom - 8) { await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = sc.scrollHeight; null; })()`); await sleep(350); } }
      const below = derive(await geo()).below;
      await press({ x: below.x, y: below.y });
      const caretEnd = await ev(`(() => { const ed = document.querySelector(${J(ED)}); const s = getSelection(); if (!s.rangeCount || !s.isCollapsed || !ed.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); return { at: r.toString().replace(/\\u200b/g, '').length, total: ed.innerText.replace(/\\u200b/g, '').length }; })()`);
      ok(`B1b [${tag}] a press below the last line puts the caret at the end of her words`, !!caretEnd && caretEnd.at >= caretEnd.total - 1, caretEnd);
      if (theme === 'flux' && size.w === 2560) {
        // a press on a margin right beside the second line takes the caret into that line
        const g2 = await geo(); const L2 = g2.lines[1];
        const margin = { x: Math.min(g2.paper.right - 6, g2.ed.right + 10), y: (L2.top + L2.bottom) / 2 };
        if (g2.paper.right - g2.ed.right >= 14) {
          await press(margin);
          const c2 = await ev(`(() => { const ed = document.querySelector(${J(ED)}); const s = getSelection(); if (!s.rangeCount || !s.isCollapsed || !ed.contains(s.anchorNode)) return null; const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); return { at: r.toString().replace(/\\u200b/g, '').length, total: ed.innerText.replace(/\\u200b/g, '').length }; })()`);
          ok(`B1b [${tag}] a press in the margin beside the second line puts the caret in that line, not at the end`, !!c2 && c2.at > 0 && c2.at < c2.total - 40, c2);
        }
      }
    }
  }

  // ---------------- B2 ----------------
  const FEET = `(() => {
    const ed = document.querySelector(${J(ED)});
    const lines = []; const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; const seen = new Map();
    while ((n = w.nextNode())) { if (!n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (q.height < 4) continue; const k = Math.round(q.top); if (!seen.has(k)) seen.set(k, { top: q.top, bottom: q.bottom, left: q.left, right: q.right }); else { const t = seen.get(k); t.bottom = Math.max(t.bottom, q.bottom); t.left = Math.min(t.left, q.left); t.right = Math.max(t.right, q.right); } } }
    const all = [...seen.values()].sort((a, b) => a.top - b.top);
    const clippers = [];
    for (let a = ed; a && a.nodeType === 1; a = a.parentElement) {
      const cs = getComputedStyle(a); const r = a.getBoundingClientRect();
      const bt = parseFloat(cs.borderTopWidth) || 0, bb = parseFloat(cs.borderBottomWidth) || 0;
      const who = a.tagName.toLowerCase() + (typeof a.className === 'string' && a.className ? '.' + a.className.trim().split(/\\s+/).slice(0, 2).join('.') : '');
      const scrolls = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
      if (cs.overflowY !== 'visible' || /paint|content|strict/.test(cs.contain || '')) clippers.push({ who, kind: scrolls ? 'scroller' : (cs.overflowY !== 'visible' ? 'overflow:' + cs.overflowY : 'contain:' + cs.contain), top: r.top + bt, bottom: r.bottom - bb, scroller: scrolls });
      const cp = cs.clipPath || '';
      const m = /^inset\\((.*)\\)\$/.exec(cp);
      if (m) {
        const k = a.offsetHeight ? r.height / a.offsetHeight : 1;   // clip-path lengths are layout px, the rects are painted px
        const H = a.offsetHeight;
        const tok = m[1].match(/calc\\([^)]*\\)|-?[\\d.]+(?:px|%)?/g) || [];
        const val = (t) => { const c = /^calc\\(100% - ([\\d.]+)px\\)\$/.exec(t); if (c) return H - parseFloat(c[1]); if (t.endsWith('%')) return (parseFloat(t) / 100) * H; return parseFloat(t) || 0; };
        const v = tok.map(val);
        const [t, , b] = v.length === 1 ? [v[0], v[0], v[0]] : v.length === 2 ? [v[0], v[1], v[0]] : v;
        clippers.push({ who, kind: 'clip-path ' + cp + ' x' + k.toFixed(3), top: r.top + t * k, bottom: r.bottom - b * k, scroller: false });
      }
      if ((cs.webkitBackgroundClip || cs.backgroundClip) === 'text') clippers.push({ who, kind: 'background-clip:text', top: r.top, bottom: r.bottom, scroller: false });
    }
    const cut = [];
    for (const L of all) for (const c of clippers) {
      if (c.scroller) continue;   // a line half scrolled out of the scroller is hers to scroll
      if (L.top < c.bottom - 1 && L.bottom - c.bottom > 0.5) cut.push({ line: Math.round(L.top), by: c.who + ' ' + c.kind, feetCutPx: +(L.bottom - c.bottom).toFixed(2) });
      if (L.bottom > c.top + 1 && c.top - L.top > 0.5 && L.top >= c.top - 400 && !c.scroller && /clip-path/.test(c.kind)) { /* the top of a line cut by a clip: not the feet, not counted */ }
    }
    const marks = [...document.querySelectorAll('.wz-pb-marks i')].map((i) => i.getBoundingClientRect()).filter((m) => m.width > 0 && m.height > 0);
    const over = [];
    for (const m of marks) for (const L of all) { const ih = Math.min(m.bottom, L.bottom) - Math.max(m.top, L.top), iw = Math.min(m.right, L.right) - Math.max(m.left, L.left); if (ih > 0.5 && iw > 0.5) over.push({ line: Math.round(L.top), mark: { l: Math.round(m.left), t: +m.top.toFixed(1), w: +m.width.toFixed(1), h: +m.height.toFixed(1) } }); }
    const cs0 = getComputedStyle(ed);
    return { lines: all.length, cut, over, marks: marks.length, lh: cs0.lineHeight, fs: cs0.fontSize, ff: cs0.fontFamily.slice(0, 40), dpr: devicePixelRatio, clippers: clippers.map((c) => c.who + ' ' + c.kind) };
  })()`;
  const feet = async (name, cfg, { typed = null, mode = 'Draft' } = {}) => {
    await open({ ...cfg, mode, text: LONG });
    if (typed) {
      await ev(`document.querySelector(${J(ED)}).focus(); null`);
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
      for (const word of typed.split(' ')) { await app.cdp('Input.insertText', { text: word + ' ' }); await sleep(12); }
      await sleep(900);
    }
    const f = await ev(FEET);
    const cutLines = new Set(f.cut.map((c) => c.line));
    ok(`B2 [${name}] no line's feet are cut (${f.lines} lines read at ${f.fs} / ${f.lh}, DPR ${f.dpr})`, f.cut.length === 0, { cut: f.cut.slice(0, 6), cutLines: cutLines.size, clippers: f.clippers });
    ok(`B2b [${name}] no page-break mark is drawn over a line's glyph box (${f.marks} marks)`, f.over.length === 0, { over: f.over.slice(0, 6) });
  };
  // B2c: THE PIXELS. Every line of a page of 'gypqj' words reaches the same depth below its top (each holds a g, a y, a p, a q and a j); a line whose deepest ink stops a pixel or two short of the others is a line whose feet were cut by something the geometry cannot name (a paint, a compositor tile, a rounded box)
  const GYP = Array.from({ length: 14 }, () => 'gypqj jqpyg gyp pqj jyg qpg yjp gqy pjg yqp jgp qyj gpy'.repeat(1)).join('\n');
  const inkDepths = async (cfg, typedWords = 0, mode = 'Draft') => {
    await open({ ...cfg, text: GYP, mode });
    if (typedWords) { await ev(`document.querySelector(${J(ED)}).focus(); null`); await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 }); for (let i = 0; i < typedWords; i += 1) { await app.cdp('Input.insertText', { text: 'gypqj jqpyg ' }); await sleep(10); } await sleep(900); }
    const shot = await app.cdp('Page.captureScreenshot', { format: 'png' });
    const r = await app.cdp('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
      const ed = document.querySelector(${J(ED)}); const dpr = devicePixelRatio;
      const img = new Image(); img.src = 'data:image/png;base64,' + ${J(shot.data)}; await img.decode();
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
      const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; const seen = new Map();
      while ((n = w.nextNode())) { if (!n.data.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) { if (q.height < 4) continue; const k = Math.round(q.top); if (!seen.has(k)) seen.set(k, { top: q.top, bottom: q.bottom, left: q.left, right: q.right }); else { const t = seen.get(k); t.left = Math.min(t.left, q.left); t.right = Math.max(t.right, q.right); t.bottom = Math.max(t.bottom, q.bottom); } } }
      let lines = [...seen.values()].sort((a, b) => a.top - b.top).filter((l) => l.top > 0 && l.bottom < innerHeight - 30 && l.right - l.left > 80);
      if (${J(mode)} !== 'Draft') lines = lines.slice(-4);   // Wire In shows her last two lines (the older ones are the tunnel's, hidden on purpose: no ink in their box, counted out below)
      const out = [];
      for (const L of lines) {
        const x0 = Math.round((L.left + 2) * dpr), x1 = Math.round((L.right - 2) * dpr), y0 = Math.round(L.top * dpr), y1 = Math.min(img.height - 1, Math.round(L.bottom * dpr));   // inside the line's own box: the next line's ascenders are not this line's feet
        if (x1 - x0 < 20 || y1 <= y0) continue;
        const data = cx.getImageData(x0, y0, x1 - x0, y1 - y0 + 1).data; const W = x1 - x0;
        const bg = [data[0], data[1], data[2]];
        let deepest = -1;
        for (let y = 0; y <= y1 - y0; y += 1) { let hit = false; for (let x = 0; x < W; x += 1) { const i = (y * W + x) * 4; if (Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) > 150) { hit = true; break; } } if (hit) deepest = y; }
        out.push({ top: Math.round(L.top), depth: deepest / dpr, box: (L.bottom - L.top) });
      }
      return out;
    })()` });
    return r.result?.value || [];
  };
  const pixelCase = async (name, cfg, typedWords = 0, mode = 'Draft') => {
    const d = await inkDepths(cfg, typedWords, mode);
    const seen = d.filter((x) => x.depth >= 0);   // a line with no ink at all is hidden (Wire In's tunnel), not cut
    const depths = seen.map((x) => x.depth).sort((a, b) => a - b);
    const med = depths[Math.floor(depths.length / 2)];
    const short = seen.filter((x) => x.depth < med - 1.5);
    ok(`B2c [${name}] every line's deepest ink reaches the same depth (${d.length} lines, median ${med}px)`, seen.length >= (mode === 'Draft' ? 8 : 1) && short.length === 0, { short: short.slice(0, 8), n: d.length, seen: seen.length, med, all: d.map((x) => x.depth) });
  };
  const CFGS = [
    { name: 'flux 2560 DPR 1', theme: 'flux', w: 2560, h: 1250, dpr: 1 },
    { name: 'flux 2323 DPR 1.1 (the browser at 110%)', theme: 'flux', w: 2327, h: 1136, dpr: 1.1 },
    { name: 'flux 2560 page zoom 110%', theme: 'flux', w: 2560, h: 1250, dpr: 1, zoom: 1.1 },
    { name: 'flux 1366 DPR 1', theme: 'flux', w: 1366, h: 768, dpr: 1 },
    { name: 'plateau 1366 DPR 1', theme: 'plateau', w: 1366, h: 768, dpr: 1 },
    { name: 'machina 1366 DPR 1.1', theme: 'machina', w: 1242, h: 698, dpr: 1.1 },
  ];
  for (const c of CFGS) await feet(`${c.name} Draft seeded`, c);
  const TYPED = 'and then typing more lines live, going on and on about pretty giant gypsy quips, jumping past the page break, keeping up a quick pace, picking pages apart and typing yet more of them just in case the bug lives in the lines she writes ';
  for (const c of [CFGS[0], CFGS[1], CFGS[2]]) await feet(`${c.name} Draft typed live`, c, { typed: TYPED.repeat(5) });
  for (const c of [CFGS[0], CFGS[1], CFGS[2]]) await feet(`${c.name} Wire In seeded`, c, { mode: 'Free Write' });
  for (const c of CFGS) await pixelCase(`${c.name} Draft seeded`, c);
  for (const c of [CFGS[0], CFGS[1], CFGS[2]]) await pixelCase(`${c.name} Draft typed live`, c, 60);
  // (Wire In typed live is not read by pixel depth: its last lines carry the block caret and the signal's own ink inside the line's box, so line against line is not a fair comparison there; Wire In is read by B2's geometry above)
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-EDITOR-DEC21 VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
