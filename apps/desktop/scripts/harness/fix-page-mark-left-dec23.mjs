// THE LEFT PAGE MARK WAS CUT OFF (Fable, Dec 23, 10:44 am; FIX). A page break draws a mark in BOTH margins; since the page became a sheet (Dec 18) the
// page's scroller starts exactly at the left edge of her words, and the left mark stands 20 page units outside that, so it was clipped every time.
// The mend gives the scroller that room on the left and takes it back from its place. THE REAL APP, signed out, a three-page Page through the app's seam.
//
//   P1  the left mark is whole inside the scroller (all of its pieces), as the right one is
//   N1  nothing else moves: with the mend switched off and on again in the same tick, every element of the page, every line of her words, the caret,
//       a selection and the scroll stand exactly where they stood (Free Write is the Typewriter, so its line is in this too)
//   N2  a press in the page's left margin, beside a line, still takes the caret to that line
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/fix-page-mark-left-dec23.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400)}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const ED = '.forward-only-editor';
const SENTENCE = 'Pretty giant jumpy quips, my peppery yellow gypsy jig; a typical bigger query keeps people laughing and judging. ';
const TEXT = Array.from({ length: 12 }, (_, i) => SENTENCE.repeat(4 + (i % 3)).trim()).join('\n');
const THEMES = ['machina', 'plateau', 'flux', 'nomad'];
const SIZES = [{ w: 2560, h: 1250 }, { w: 1366, h: 768 }];
const OFF = '.desk-frame-stage--prose .mode-scroll{ margin-left:0 !important; padding-left:0 !important; }';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 15000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const dir = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'page-mark');
  fs.mkdirSync(dir, { recursive: true });
  let seq = 0;
  const open = async (theme, { w, h }) => {
    const id = `fix-pm-${seq += 1}`;
    await app.emulateDpr(1, w, h);
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-intake','0'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme', ${J(theme)}); ${theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'", 25000);
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); null`);
    await ev(`history.replaceState(null, '', '/?reorg=1${theme === 'nomad' ? '&nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await soft(`!!document.querySelector('${ED}') && !document.querySelector('.wz-splash')`, 25000);
    await sleep(900);
  };
  const toMode = async (mode) => {
    try { await app.click(mode); } catch { return false; }
    await sleep(1200);
    return true;
  };
  // the first left mark, scrolled to the middle of the view
  const toMark = async () => {
    const has = await soft(`!!document.querySelector('.wz-pb-mark[data-side="left"] i')`, 8000);
    if (!has) return false;
    await ev(`(() => { const m = document.querySelector('.wz-pb-mark[data-side="left"] i'); const sc = m.closest('.mode-scroll'); if (!sc) return null; const r = m.getBoundingClientRect(), s = sc.getBoundingClientRect(), k = s.height / (sc.offsetHeight || s.height); sc.scrollTop += (r.top - (s.top + s.height / 2)) / (k || 1); return null; })()`);
    await sleep(900);
    return true;
  };
  const marks = () => ev(`(() => { const pair = [...document.querySelectorAll('.wz-pb-pair')].map((p) => p).find((p) => { const r = p.querySelector('i').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }) || document.querySelector('.wz-pb-pair');
    if (!pair) return null; const sc = pair.closest('.mode-scroll'); if (!sc) return null; const s = sc.getBoundingClientRect();
    const box = (side) => [...pair.querySelectorAll('.wz-pb-mark[data-side="' + side + '"] i')].map((i) => { const r = i.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    return { sc: { l: s.left, r: s.right, t: s.top, b: s.bottom }, left: box('left'), right: box('right') }; })()`);
  // every element of the page but the scroller itself, every line of her words, the selection, the scroll; then the same with the mend switched off, in one tick
  const same = () => ev(`(() => {
    const page = document.querySelector('.mode-page'); const sc = page.querySelector('.mode-scroll'); const R = document.createRange();
    const put = (out, what, q) => out.push(what + ' ' + [q.left, q.top, q.width, q.height].map((v) => v.toFixed(2)).join(','));
    const read = () => { const out = [];
      for (const el of page.querySelectorAll('*')) if (el !== sc && !el.closest('.flux3-compile')) put(out, el.tagName + '.' + String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className).slice(0, 40), el.getBoundingClientRect());
      const w = document.createTreeWalker(page.querySelector(${J(ED)}), NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { R.selectNodeContents(n); for (const q of R.getClientRects()) put(out, 'line', q); }
      const s = getSelection(); if (s.rangeCount) for (const q of s.getRangeAt(0).getClientRects()) put(out, 'selection', q);
      out.push('scroll ' + sc.scrollTop + ',' + sc.scrollLeft + ',' + sc.scrollHeight + ',' + sc.clientHeight);
      return out; };
    const on = read(); const st = document.createElement('style'); st.textContent = ${J(OFF)}; document.head.appendChild(st);
    const off = read(); const offLeft = sc.getBoundingClientRect().left; st.remove();
    const diff = []; for (let i = 0; i < Math.max(on.length, off.length); i++) if (on[i] !== off[i]) diff.push([on[i], off[i]]);
    return { n: on.length, diff: diff.slice(0, 4), count: diff.length, typewriter: sc.getAttribute('data-typewriter'), selected: getSelection().toString().length, moved: offLeft - sc.getBoundingClientRect().left };
  })()`);
  // a stretch of her words in view, taken at a point (Free Write holds them in one long run, Draft in rows)
  const select = () => ev(`(() => { const ed = document.querySelector(${J(ED)}); const sc = ed.closest('.mode-scroll'); const s = sc.getBoundingClientRect(), e = ed.getBoundingClientRect();
    for (let y = s.top + s.height * 0.45; y < s.bottom - 20; y += 9) { const r = document.caretRangeFromPoint(e.left + e.width * 0.2, y); if (!r || !ed.contains(r.startContainer) || r.startContainer.nodeType !== 3 || r.startContainer.data.length < r.startOffset + 12) continue;
      getSelection().setBaseAndExtent(r.startContainer, r.startOffset, r.startContainer, r.startOffset + 12); return true; }
    return false; })()`);
  // a press in the left margin, beside a line in view. The line is named by its first letter (its row and offset), and both are read after the press, in the same scroll.
  const press = async () => {
    const at = await ev(`(() => { const ed = document.querySelector(${J(ED)}); const sc = ed.closest('.mode-scroll'); const s = sc.getBoundingClientRect(); const e = ed.getBoundingClientRect(); const k = e.width / (ed.offsetWidth || e.width);
      getSelection().removeAllRanges(); const y = s.top + s.height * 0.5;
      for (let dy = 0; dy < 200; dy += 7) { const r = document.caretRangeFromPoint(e.left + 2, y + dy); if (!r || r.startContainer.nodeType !== 3 || !ed.contains(r.startContainer) || r.startOffset >= r.startContainer.data.length) continue; const ch = document.createRange(); ch.setStart(r.startContainer, r.startOffset); ch.setEnd(r.startContainer, r.startOffset + 1); const q = ch.getBoundingClientRect(); if (q.height < 8) continue;
        const row = r.startContainer.parentElement.closest('.wz-row'); if (!row) return null; const rows = [...ed.querySelectorAll('.wz-row')];
        const pre = document.createRange(); pre.selectNodeContents(row); pre.setEnd(r.startContainer, r.startOffset);
        window.__line = { row: rows.indexOf(row), off: pre.toString().length }; return { x: Math.round(e.left - 8 * k), y: Math.round(q.top + q.height / 2) }; }
      return null; })()`);
    if (!at) return null;
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(600);
    const got = await ev(`(() => { const s = getSelection(); if (!s.rangeCount || !window.__line) return null; const ed = document.querySelector(${J(ED)}); const row = ed.querySelectorAll('.wz-row')[window.__line.row]; const n = s.anchorNode;
      const inRow = row && n && row.contains(n); const pre = document.createRange(); if (inRow) { pre.selectNodeContents(row); pre.setEnd(n, s.anchorOffset); }
      return { inRow: !!inRow, off: inRow ? pre.toString().length : -1, want: window.__line.off }; })()`);
    return { at, got };
  };

  for (const theme of THEMES) for (const size of SIZES) {
    const tag = `${theme} ${size.w}`;
    await open(theme, size);
    for (const mode of ['Draft', 'Revise', 'Free Write']) {
      if (!(await toMode(mode))) { ok(`${tag} ${mode}: the mode opens`, false); continue; }
      const marked = await toMark();
      // Free Write draws no marks in every theme; where a mode shows none there is nothing to cut off, and N1 still holds it
      // SUCCESSOR (FIX; Nick, Dec 30: a page's end is marked only in Revise and Publish). The old line, verbatim:
      //> if (marked) {
      if (marked && mode === 'Revise') {
        const m = await marks();
        const inside = (b) => !!m && b.length > 0 && b.every((p) => p.l >= m.sc.l - 0.25 && p.r <= m.sc.r + 0.25);
        ok(`P1 ${tag} ${mode}: the left mark is whole inside the scroller`, m && inside(m.left), m && { sc: m.sc.l, left: m.left.map((p) => p.l) });
        ok(`P1 ${tag} ${mode}: the right mark stays whole`, m && inside(m.right), m && { sc: m.sc.r, right: m.right.map((p) => p.r) });
        const clip = m && { x: Math.max(0, Math.round(m.left[0].l - 30)), y: Math.max(0, Math.round(m.left[0].t - 60)), width: 360, height: 130, scale: 2 };
        if (clip) fs.writeFileSync(path.join(dir, `${theme}-${size.w}-${mode.replace(' ', '')}.png`), Buffer.from((await app.cdp('Page.captureScreenshot', { format: 'png', clip })).data, 'base64'));
      // SUCCESSOR (FIX; Nick, Dec 30: a page's end is marked only in Revise and Publish). The old line, verbatim:
      //> } else if (mode !== 'Free Write') ok(`P1 ${tag} ${mode}: a three-page Page draws its marks`, false);
      } else if (mode === 'Revise') ok(`P1 ${tag} ${mode}: a three-page Page draws its marks`, false);
      // SUCCESSOR (FIX; Nick, Dec 30: a page's end is marked only in Revise and Publish). The old line, verbatim:
      //> else console.log(`note  ${tag} ${mode}: no mark drawn here`);
      else { const m = marked ? await marks() : null; ok(`P1 ${tag} ${mode}: no page's end is drawn here (Revise and Publish alone)`, !m || [...m.left, ...m.right].every((p) => !(p.r - p.l >= 1)), m && { left: m.left, right: m.right }); }
      await select();
      const n = await same();
      ok(`N1 ${tag} ${mode}: nothing on the page moves with the mend (${n.n} boxes, typewriter ${n.typewriter})`, n.count === 0 && n.n > 40 && n.selected > 0, n);
      const p = await press();
      if (mode !== 'Free Write') ok(`N2 ${tag} ${mode}: a press in the left margin takes the caret to that line`, !!(p && p.got && p.got.inRow && Math.abs(p.got.off - p.got.want) <= 1), p);
    }
  }
});

const failed = checks.filter((c) => !c.pass);
console.log(`\nFIX-PAGE-MARK-LEFT VERIFY: ${failed.length ? `FAIL — ${failed.length}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
if (failed.length) process.exitCode = 1;
