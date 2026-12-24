// FREE WRITE ON VERY LONG PAGES, LIVE (MOBILE-B; Fable, Dec 24, 8:58 am). Arbor by day and Flux (Wire In) at 1366. Real keys. A Page of 90 paragraphs in Free Write.
//   F1  a short Page has no chunk
//   F2  a long one is chunked, and what she reads and copies is her words letter for letter
//   F3  typing goes on at the end: letters, a Space, Enter; the words saved are what she typed
//   F4  a strike writes the long Page again, chunked, and the saved words are right (a strike across an edge is the unit file's U4: her strikes never reach back a chunk)
//   F5  her caret's line is kept in view as she types (the Typewriter's own hold)
//   F6  lines she adds become a chunk at her pause, never in a key, and her words do not change by one letter
//   F7  Flux's Wire In still draws the lines above her caret on a long Page
//   F8  a wash painted over words in her last lines still stands after her pause (Fable, Dec 24)
//
// Run:  node apps/desktop/scripts/harness/fw-chunks-live-dec24.mjs   (on the runner; a box turn on this machine)
import { withHarness } from '../runtime-verify.mjs';

Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${(typeof detail === 'string' ? detail : J(detail)).slice(0, 900)}]` : ''}`); };
const WANT = 8;
const para = (n) => `Line ${n} of the tide, and the boats came in under the quay one by one until the light went out. `.repeat(3).trim();
const long = (lines) => Array.from({ length: lines }, (_, i) => para(i)).join('\n');

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const fresh = async () => { await ev('window.__was = 1; null'); await app.reload(); await app.waitFor("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'a fresh app', timeout: 60000 }); };
  let n = 0;
  const open = async (text, theme = 'plateau') => {
    const id = `fw-${Date.now().toString(36)}-${++n}`;
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-first-run-done','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); null");
    await fresh();
    await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page', shelved: true }); localStorage.setItem('wrizo-mode-page-' + ${J(id)}, 'journal'); W.wrizoFlushNow(); return null; })()`);
    await ev(`window.wrizoTheme.set(${J(theme)}); history.replaceState(null, '', '/?reorg=1&plans=1#/page/${id}'); null`);
    await fresh();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'light'); null");
    await sleep(2000);
    await ev("document.querySelector('.forward-only-editor').focus(); null");
    return id;
  };
  const type = async (words) => { for (const c of words) { await app.cdp('Input.insertText', { text: c }); await sleep(12); } };
  const key = async (name, code, vk) => { await app.cdp('Input.dispatchKeyEvent', { type: name === 'Enter' ? 'keyDown' : 'rawKeyDown', key: name, code, windowsVirtualKeyCode: vk, ...(name === 'Enter' ? { text: '\r' } : {}) }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk }); await sleep(120); };
  const CHUNKS = "document.querySelectorAll('.forward-only-editor > .fo-chunk').length";
  const INNER = "document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '')";
  const LIVE = "(() => { const ed = document.querySelector('.forward-only-editor'); const w = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let s = '', n; while ((n = w.nextNode())) if (!n.parentElement.closest('.fo-struck')) s += n.data; return s.replace(/\\u200b/g, ''); })()";
  const saved = (id) => ev(`(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((e) => e.id === ${J(id)}).text; })()`);
  const inView = "(() => { const s = getSelection(); if (!s.rangeCount) return null; const r = s.getRangeAt(0).getClientRects()[0] ?? s.anchorNode.parentElement.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })()";
  const run = async (name, fn) => { try { const [pass, detail] = await fn(); ok(name, pass, detail); } catch (e) { ok(name, false, String(e && e.message || e)); } };

  await run('F1 a short Page has no chunk', async () => { await open(long(10)); const c = await ev(CHUNKS); return [c === 0, { c }]; });
  await run('F2 a long one is chunked, and what she reads and copies is her words', async () => {
    await open(long(90));
    const c = await ev(CHUNKS), inner = await ev(INNER), copied = await ev("(() => { const s = getSelection(); s.selectAllChildren(document.querySelector('.forward-only-editor')); const t = s.toString(); s.collapseToEnd(); return t.replace(/\\u200b/g, ''); })()");
    return [c >= 2 && inner.trimEnd() === long(90) && copied.trimEnd() === long(90), { c, inner: inner.length, copied: copied.length, want: long(90).length }];
  });
  await run('F3 typing goes on at the end', async () => {
    const id = await open(long(90));
    await type(' And she went on'); await key('Enter', 'Enter', 13); await type('to the next line.'); await sleep(2600);
    const text = await saved(id);
    return [text === `${long(90)} And she went on\nto the next line.` && (await ev(CHUNKS)) >= 2, { end: text.slice(-60) }];
  });
  await run('F4 a strike writes the long Page again, chunked, with her words right', async () => {
    const id = await open(long(90));
    for (let i = 0; i < 3; i += 1) await key('Backspace', 'Backspace', 8);
    await sleep(2600);
    const text = await saved(id), live = await ev(LIVE), struck = await ev("document.querySelectorAll('.forward-only-editor .fo-struck').length"), c = await ev(CHUNKS);
    return [c >= 2 && struck > 0 && text.length < long(90).length && live.trimEnd() === text.trimEnd() && long(90).startsWith(text.trimEnd()), { c, struck, cut: long(90).length - text.length, end: text.slice(-40) }];
  });
  await run('F5 her caret\'s line is kept in view', async () => {
    await open(long(90));
    for (let i = 0; i < 6; i += 1) { await key('Enter', 'Enter', 13); await type('A new line here.'); }
    await sleep(900);
    return [(await ev(inView)) === true, {}];
  });
  await run('F6 new lines become a chunk at her pause, never in a key, and no letter changes', async () => {
    const id = await open(long(90));
    const before = await ev(CHUNKS);
    await ev("window.__inKey = []; new MutationObserver((r) => { for (const m of r) for (const n of m.addedNodes) if (n.classList?.contains('fo-chunk')) window.__inKey.push(performance.now() - (window.__lastKey ?? -1e9)); }).observe(document.querySelector('.forward-only-editor'), { childList: true }); document.addEventListener('keydown', () => { window.__lastKey = performance.now(); }, true); document.addEventListener('beforeinput', () => { window.__lastKey = performance.now(); }, true); null");
    for (let i = 0; i < 16; i += 1) { await type(para(100 + i)); await key('Enter', 'Enter', 13); }
    await sleep(2600);
    const after = await ev(CHUNKS), inKey = await ev('window.__inKey'), text = await saved(id), live = await ev(LIVE);
    return [after > before && inKey.every((ms) => ms > 300) && text.startsWith(long(90)) && live.trimEnd() === text.trimEnd(), { before, after, inKey }];
  });
  await run('F7 Wire In still draws the lines above her caret', async () => {
    await open(long(90), 'flux');
    //> await type(' more words here'); await key('Enter', 'Enter', 13); await type('and more.'); await sleep(2500);   (Fable, Dec 24: Wire In draws from the third line she finishes in the visit, on a short Page and without chunks too: 0, 0, 39)
    for (let i = 0; i < 4; i += 1) { await type(` and she wrote line ${i} to the end of it`); await key('Enter', 'Enter', 13); await sleep(350); }
    await sleep(1500);
    const signal = await ev("document.querySelectorAll('[data-flux3-compile] *').length");
    return [signal > 10, { signal }];
  });

  await run('F8 a wash over words in her last lines still stands after her pause', async () => {
    await open(long(90));
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); const run = [...ed.querySelectorAll(':scope > .fo-run')].pop(); const w = document.createTreeWalker(run, NodeFilter.SHOW_TEXT); let t = null; for (let n = w.nextNode(); n; n = w.nextNode()) t = n; const at = t.data.lastIndexOf('light'); const r = document.createRange(); r.setStart(t, at); r.setEnd(t, at + 5); CSS.highlights.set('wz-test-wash', new Highlight(r)); return null; })()");
    for (let i = 0; i < 16; i += 1) { await type(para(200 + i)); await key('Enter', 'Enter', 13); }
    await sleep(2600);
    const still = await ev("[...(CSS.highlights.get('wz-test-wash') ?? [])].map((r) => r.toString())");
    await ev("CSS.highlights.delete('wz-test-wash'); null");
    return [J(still) === J(['light']), { still }];
  });

  const failed = checks.filter((c) => !c.pass).length + (checks.length === WANT ? 0 : 1);
  console.log(`\nFW-CHUNKS-LIVE-DEC24 VERIFY: ${failed ? `FAIL - ${failed}/${checks.length} failed` : `PASS (${checks.length} checks)`}`);
  if (failed) process.exitCode = 1;
});
