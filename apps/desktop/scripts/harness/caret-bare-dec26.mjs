// THE CARET ON A LINE THAT HAS ITS SETTING AND NO WORDS YET (Fable, Dec 26). A list's, a heading's or a quote's mark is not drawn; it had no height either, and the caret behind it took its height from it: after Enter in
// a list, or Heading on an empty line, there was no caret at all until her first letter. Now the mark keeps the height of her letters and takes no room (store/draftDecoration.ts BARE; styles/15-boards-connected.css).
//   CB1  bullet, tick, a bullet one level in, number, heading, centered heading, quote, centered, right: the caret is as tall as her letters
//   CB2  and it stands where her first letter comes (the letter's own left edge, or for a line set right its right edge)
//   CB3  nothing of the mark is seen: its letters are not painted
//   CB4  Enter at the end of a list's line: the new bullet has its caret at once
//   CB6  Ctrl + B or Ctrl + U with nothing chosen: the caret stays as tall as it was and where it was, and her letter comes there
//   CB5  (control) one Backspace on the empty line still takes the setting off, and the words above are untouched
// Run: node scripts/harness/caret-bare-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 6;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 1100)}`}`); };
const KINDS = [['bullet', '- '], ['tick', '-+ '], ['inner bullet', '\t- '], ['number', '#. '], ['heading', '# '], ['centered heading', '>< # '], ['quote', '> '], ['centered', '>< '], ['right', '>> ']];
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams', 30000);
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina'); ${J(KINDS)}.forEach(([, lead], i) => { W.wrizoCreateJournalPage({ id: 'cb-' + i, text: 'Words above\\n' + lead, source: 'page', origin: 'loose', createdAt: '2026-04-0' + (i + 1) + 'T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-cb-' + i, 'drafting'); }); W.wrizoFlushNow(); return true; })()`);
    // where the caret is painted: the collapsed selection's own box
    const CARET = "(() => { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0).getClientRects()[0] ?? s.getRangeAt(0).getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, h: Math.round(r.height * 10) / 10 }; })()";
    const PLAIN = "(() => { const t = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT).nextNode(), r = document.createRange(); r.setStart(t, 0); r.setEnd(t, 1); return Math.round(r.getBoundingClientRect().height * 10) / 10; })()";
    const LETTER = "(() => { const w = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf('M'); if (i < 0) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); return { left: Math.round(b.left * 10) / 10, right: Math.round(b.right * 10) / 10 }; } return null; })()";
    const INK = "(() => { const m = getSelection().anchorNode?.parentElement?.closest('.md-mark'); if (!m) return null; const c = getComputedStyle(m); return { fill: c.webkitTextFillColor, opacity: c.opacity }; })()";
    const toEnd = async () => { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(150); await app.key('ArrowLeft'); await sleep(120); await app.key('ArrowRight'); await sleep(350); };
    const short = [], away = [], seen = [];
    for (let i = 0; i < KINDS.length; i += 1) {
      const [name] = KINDS[i];
      await ev(`location.hash = '#/page/cb-${i}'; null`); await until("/Words above/.test(document.querySelector('.forward-only-editor')?.textContent ?? '')", name); await sleep(900);
      await toEnd();
      const at = await ev(CARET), plain = await ev(PLAIN), ink = await ev(INK);
      if (!at || at.h < plain * 0.9) short.push([name, at, plain]);
      if (ink && ink.fill !== 'rgba(0, 0, 0, 0)' && Number(ink.opacity) > 0) seen.push([name, ink]);
      await app.typeKeys('M'); await sleep(350);
      const m = await ev(LETTER), centre = m ? (m.left + m.right) / 2 : null;
      const off = !m || !at ? null : name === 'right' ? at.x - m.right : name.startsWith('centered') ? at.x - centre : at.x - m.left;
      if (off === null || Math.abs(off) > 2) away.push([name, at, m, off]);
      if (name === 'bullet') {
        await app.key('Enter'); await sleep(450);
        const next = await ev(CARET), text = await ev("document.querySelector('.forward-only-editor').innerText");
        ok('CB4 Enter in a list: the new bullet has its caret at once', !!next && next.h >= plain * 0.9 && Math.abs(next.x - m.left) <= 2, { next, letter: m, plain, text });
      }
    }
    ok('CB1 the caret is as tall as her letters on every line that has its setting and no words yet', !short.length, { short });
    ok('CB2 and it stands where her first letter comes', !away.length, { away });
    ok('CB3 nothing of the mark is painted', !seen.length, { seen });
    const styled = [];
    for (const [key, vk] of [['b', 66], ['u', 85]]) {
      await ev(`window.wrizoCreateJournalPage({ id: 'cb-${key}', text: 'Words above\\nShe said ', source: 'page', origin: 'loose', createdAt: '2026-05-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-cb-${key}', 'drafting'); window.wrizoFlushNow(); location.hash = '#/page/cb-${key}'; null`);
      await until("/She said/.test(document.querySelector('.forward-only-editor')?.textContent ?? '')", key); await sleep(900); await toEnd();
      const was = await ev(CARET);
      for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key, code: `Key${key.toUpperCase()}`, windowsVirtualKeyCode: vk, modifiers: 2 });
      await sleep(400);
      const now = await ev(CARET); await app.typeKeys('M'); await sleep(350); const m = await ev(LETTER);
      if (!was || !now || !m || Math.abs(now.h - was.h) > 1 || Math.abs(now.x - was.x) > 1 || Math.abs(m.left - was.x) > 1.5) styled.push([key, { was, now, letter: m }]);
    }
    ok('CB6 a style pressed with nothing chosen leaves the caret in sight and where it was', !styled.length, { styled });
    await ev("location.hash = '#/page/cb-0'; null"); await sleep(1200);
    await toEnd();
    await app.key('Backspace'); await sleep(3000);
    const text = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'cb-0')?.text ?? null; })()");
    ok('CB5 (control) one Backspace on the empty line takes the setting off, and nothing else', text === 'Words above\n- M\n', { text });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`CARET-BARE-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
