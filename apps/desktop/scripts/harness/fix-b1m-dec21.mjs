// B1m AND B1c (Fable, Dec 21, 5:49 pm, FIX item 1 and 2). THE REAL APP, signed out, a Page made through the app's own seam; every pointer is a trusted CDP pointer.
//
//   B1m  Machina at 1366: a drag from her words selected nothing ("the caret follows the pointer"). ANSWER (FIX, Dec 21): HARNESS. It was one fractional press point; a real mouse gives whole pixels, and every press is rounded here. WAS: REAL OR HARNESS? The same drag in every theme at 1242, 1366, 1440, 1600, 1920 and 2560 wide;
//        the Front menu shut and open; a fast drag and a slow one with pauses. Every case prints what the page is in (the mode it truly shows, whether the editor is the typewriter's, whether the
//        press began on the words) so a failure names its cause. PASS: the drag forms a selection of the words she dragged over, and it is still there after she lets go inside the words.
//   B1c  Her words say a highlight should not go away "no matter where I let up the mouse button". A drag from her words released OFF THE SHEET: on the desk beside the page, on the top bar, over an open
//        Front menu: the selection she held is the selection she has after (it is cleared only by a press, never by a release).
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-b1m-dec21.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 2600)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const SENTENCE = 'Pretty giant jumpy quips, my peppery yellow gypsy jig; a typical bigger query keeps people laughing and judging. ';
const TEXT = [0, 1, 2, 3, 4].map((i) => SENTENCE.repeat(3 + (i % 2))).map((p) => p.trim()).join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  let seq = 0;
  const open = async ({ theme, w, h, dpr = 1, mode = 'Draft' }) => {
    const id = `fix-b1m-${seq += 1}`;
    await app.emulateDpr(dpr, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-theme', ${J(theme)}); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await ev(`location.hash = '#/page/${id}'; null`);
    await soft(`!!document.querySelector('${ED}')`, 25000);
    await sleep(500);
    let clicked = 'ok';
    try { await app.click(mode); } catch (e) { clicked = String(e.message || e).slice(0, 160); }
    await soft(`!!document.querySelector('${ED}') && document.querySelector('${ED}').innerText.length > 20`, 20000);
    await sleep(1200);
    return { id, clicked };
  };
  // what the page truly is: the attributes the surface carries up its own chain, the buttons that read as on, whether the editor is editable and selectable
  const state = () => ev(`(() => {
    const ed = document.querySelector(${J(ED)}); if (!ed) return { none: true };
    const chain = []; for (let a = ed; a && a !== document.body && chain.length < 9; a = a.parentElement) { const d = [...a.attributes].filter((t) => /^data-/.test(t.name) && t.value.length < 24).map((t) => t.name.replace('data-', '') + '=' + t.value).slice(0, 4); chain.push((a.className && typeof a.className === 'string' ? a.className.split(' ')[0] : a.tagName.toLowerCase()) + (d.length ? '{' + d.join(',') + '}' : '')); }
    const on = [...document.querySelectorAll('[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"]')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim().slice(0, 16)).filter(Boolean).slice(0, 10);
    const cs = getComputedStyle(ed);
    return { chain: chain.join(' < '), on, ce: ed.isContentEditable, us: cs.userSelect, ceAttr: ed.getAttribute('contenteditable'), sliverOpen: document.querySelector('.wz-sliver')?.getAttribute('data-open'), vw: innerWidth, vh: innerHeight };
  })()`);
  const geo = () => ev(`(() => {
    const ed = document.querySelector(${J(ED)}); const er = ed.getBoundingClientRect();
    const paper = ed.closest('.mode-page') || ed.parentElement; const pr = paper.getBoundingClientRect();
    const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let n; const tops = new Map();
    while ((n = w.nextNode())) { if (!n.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) { if (q.height < 4) continue; const k = Math.round(q.top); if (!tops.has(k)) tops.set(k, { top: q.top, bottom: q.bottom, left: q.left, right: q.right }); else { const t = tops.get(k); t.left = Math.min(t.left, q.left); t.right = Math.max(t.right, q.right); } } }
    const lines = [...tops.values()].sort((a, b) => a.top - b.top).filter((l) => l.top >= 0 && l.bottom < innerHeight - 40);
    return { ed: { left: er.left, right: er.right, top: er.top, bottom: er.bottom }, paper: { left: pr.left, right: pr.right, top: pr.top, bottom: pr.bottom }, lines: lines.slice(0, 40), vw: innerWidth, vh: innerHeight };
  })()`);
  const sel = () => ev(`(() => { const s = getSelection(); const ed = document.querySelector(${J(ED)}); return { text: s.toString(), collapsed: s.isCollapsed, inEd: !!(s.anchorNode && ed && ed.contains(s.anchorNode)) }; })()`);
  const settle = async () => { let g = await geo(); for (let i = 0; i < 8; i += 1) { await sleep(400); const g2 = await geo(); const same = g2.lines[0] && g.lines[0] && Math.abs(g2.lines[0].top - g.lines[0].top) < 0.5 && Math.abs(g2.paper.bottom - g.paper.bottom) < 0.5; g = g2; if (same) break; } return g; };
  const what = (p) => ev(`(() => { const e = document.elementFromPoint(${p.x}, ${p.y}); return e ? (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')) : null; })()`);
  // a drag by trusted pointer; slow = 24 steps with a pause at each of 140 ms, and a long stop at the middle
  const drag = async (from, to, slow) => {
    // a real mouse reports whole pixels; a fractional press point lands on a Chromium hit-test seam that selects nothing (FIX, Dec 21: B1m was this, one point, `fx=0.35` on line 1, whole in every other)
    from = { x: Math.round(from.x), y: Math.round(from.y) }; to = { x: Math.round(to.x), y: Math.round(to.y) };
    await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y);
    const steps = slow ? 24 : 8; let midSel = -1;
    for (let i = 1; i <= steps; i += 1) {
      const x = from.x + ((to.x - from.x) * i) / steps, y = from.y + ((to.y - from.y) * i) / steps;
      await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1, pointerType: 'mouse' });
      await sleep(slow ? 140 : 25);
      if (i === Math.floor(steps / 2)) { if (slow) await sleep(600); midSel = (await sel()).text.length; }
    }
    const before = await sel();
    await app.mouseUp(to.x, to.y);
    await sleep(350);
    return { before, midSel };
  };
  const openMenu = async () => { await ev(`(() => { const g = document.querySelector('.wz-sliver-grip'); if (g && document.querySelector('.wz-sliver')?.getAttribute('data-open') !== 'true') g.click(); return null; })()`); await soft(`document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'`, 6000); await sleep(900); };
  // who touches the selection during a drag: every Selection method that can collapse or move it, with the app frame that called it
  const spySel = () => ev(`(() => { window.__sc = []; if (window.__scOn) return null; window.__scOn = true; for (const m of ['collapse', 'collapseToStart', 'collapseToEnd', 'removeAllRanges', 'empty', 'setBaseAndExtent', 'setPosition', 'addRange', 'removeRange', 'extend', 'modify']) { const o = Selection.prototype[m]; if (!o) continue; Selection.prototype[m] = function (...a) { const st = (new Error().stack || '').split('\\n').slice(2, 5).map((x) => x.replace(/^.*\\/(assets|src)\\//, '').replace(/https?:[^ )]*\\//, '').trim().slice(0, 70)).join(' < '); window.__sc.push(m + ' @ ' + st); return o.apply(this, a); }; } return null; })()`);
  const startOf = (g) => { const L1 = g.lines[0]; return { x: L1.left + (L1.right - L1.left) * 0.35, y: (L1.top + L1.bottom) / 2 }; };
  const endOf = (g) => { const L3 = g.lines[2]; return { x: L3.left + (L3.right - L3.left) * 0.6, y: (L3.top + L3.bottom) / 2 }; };

  // ---------------- B1m ----------------
  const WIDTHS = [[1242, 698], [1366, 768], [1440, 800], [1600, 900], [1920, 1000], [2560, 1250]];
  for (const theme of ['machina', 'plateau', 'flux']) {
    for (const [w, h] of WIDTHS) {
      for (const menu of ['shut', 'open']) {
        const tag = `${theme} ${w} menu ${menu}`;
        const o = await open({ theme, w, h });
        if (menu === 'open') await openMenu();
        const g = await settle();
        const st = await state();
        if (!g.lines || g.lines.length < 4) { ok(`B1m [${tag}] premise: four lines show`, false, { lines: g.lines && g.lines.length, st, clicked: o.clicked }); continue; }
        for (const slow of [false, true]) {
          await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; const ed = document.querySelector(${J(ED)}); ed.focus(); getSelection().removeAllRanges(); null; })()`);
          await sleep(300);
          const gg = await geo(); const a = startOf(gg), b = endOf(gg);
          const landed = await what(a);
          await spySel();
          const stack = await ev(`document.elementsFromPoint(${a.x}, ${a.y}).slice(0, 5).map((e) => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '')).join(' > ')`);
          const r = await drag(a, b, slow);
          const calls = await ev(`(() => { const c = window.__sc || []; const k = {}; for (const x of c) k[x] = (k[x] || 0) + 1; return Object.entries(k).slice(0, 6).map(([x, n]) => n + 'x ' + x); })()`);
          const focus = await ev('document.hasFocus()');
          const s = await sel();
          const formed = r.before.inEd && !r.before.collapsed && r.before.text.length > 20;
          ok(`B1m [${tag}] a ${slow ? 'slow, pausing' : 'quick'} drag over the words selects them and keeps them on release`, formed && s.inEd && !s.collapsed && s.text === r.before.text, { before: r.before.text.length, mid: r.midSel, after: s.text.length, landed, stack, focus, calls, clicked: o.clicked, st });
          console.log(`INFO  B1m [${tag}] ${slow ? 'slow' : 'quick'}: formed=${formed} before=${r.before.text.length} focus=${focus} stack=${stack} calls=${JSON.stringify(calls)}`);
        }
      }
    }
  }

  // ---------------- B1c: released off the sheet ----------------
  for (const theme of ['flux', 'plateau', 'machina']) {
    for (const [w, h] of [[2560, 1250], [1366, 768]]) {
      const tag = `${theme} ${w}`;
      await open({ theme, w, h });
      const g = await settle();
      if (!g.lines || g.lines.length < 4) { ok(`B1c [${tag}] premise: four lines show`, false, { lines: g.lines && g.lines.length }); continue; }
      const spots = (g) => {
        const L3 = g.lines[2]; const y = (L3.top + L3.bottom) / 2;
        const deskL = { x: Math.max(3, g.paper.left / 2), y };
        const deskR = { x: Math.min(g.vw - 3, g.paper.right + (g.vw - g.paper.right) / 2), y };
        const top = { x: (g.paper.left + g.paper.right) / 2, y: 12 };
        const bottom = { x: (g.paper.left + g.paper.right) / 2, y: g.vh - 6 };
        return { 'the desk beside the page (left)': deskL, 'the desk beside the page (right)': deskR, 'the top bar': top, 'the window foot': bottom };
      };
      for (const name of Object.keys(spots(g))) {
        await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; const ed = document.querySelector(${J(ED)}); ed.focus(); getSelection().removeAllRanges(); null; })()`);
        await sleep(300);
        const gg = await geo(); const p = spots(gg)[name]; const a = startOf(gg);
        if (Math.abs(p.x - gg.paper.left) < 8 && name.includes('desk')) { ok(`B1c [${tag}] ${name}: there is desk to release on`, true, 'no desk at this size: skipped'); continue; }
        const landed = await what(p);
        const r = await drag(a, p, false);
        const s = await sel();
        const formed = r.before.inEd && !r.before.collapsed && r.before.text.length > 5;
        ok(`B1c [${tag}] a drag from her words released on ${name} keeps its selection`, (formed && s.inEd && !s.collapsed && s.text === r.before.text), { before: r.before.text.length, after: s.text.length, collapsedAfter: s.collapsed, inEd: s.inEd, landed, p });
      }
      // over an open Front menu (the drawer is a panel on the page's side; the release lands on it)
      await ev(`(() => { const sc = document.querySelector('.mode-scroll'); if (sc) sc.scrollTop = 0; null; })()`);
      await openMenu();
      const g2 = await settle();
      const panel = await ev(`(() => { const p = document.querySelector('.wz-sliver-panel'); if (!p) return null; const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; })()`);
      if (!panel || g2.lines.length < 4) { ok(`B1c [${tag}] premise: the Front menu opens`, false, { panel, lines: g2.lines.length }); continue; }
      const aa = startOf(g2);
      const pp = { x: Math.min(g2.vw - 4, Math.max(panel.left + 12, (panel.left + panel.right) / 2)), y: Math.min(g2.vh - 80, (panel.top + panel.bottom) / 2) };
      await ev(`(() => { const ed = document.querySelector(${J(ED)}); ed.focus(); getSelection().removeAllRanges(); null; })()`);
      await sleep(300);
      const landedP = await what(pp);
      const r2 = await drag(aa, pp, false);
      const s2 = await sel();
      const formed2 = r2.before.inEd && !r2.before.collapsed && r2.before.text.length > 5;
      ok(`B1c [${tag}] a drag from her words released over the open Front menu keeps its selection`, (formed2 && s2.inEd && !s2.collapsed && s2.text === r2.before.text), { before: r2.before.text.length, after: s2.text.length, collapsedAfter: s2.collapsed, inEd: s2.inEd, landed: landedP, p: pp, panel });
    }
  }
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-B1M-DEC21 VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
