// NOMAD-TYPING-LATENCY-FRONT - CHAT 1's measure for L102's box turn (Fable, Dec 22, 10:45 am): nomad-typing-latency with the Front menu open while she types. A measuring copy, not a train check.
// It adds NT7: the menu is open before the first of the 300 keys and after the last. Everything else is that file, unchanged.
// NOMAD-TYPING-LATENCY - THE PAGE STAYS PUT IN NOMAD BY DAY, WHILE THE WALK ADVANCES (Fable, Dec 19, 11:02 pm, item 3: "Write nomad-typing-latency, box-only, on the pattern of typing-latency-scroll (same
// method and thresholds, read that file first): Nomad, by day, 2560 x 1250, a Page with enough words to scroll, real keystrokes, the walk's marks advancing. Add it to ci-box-only.txt ... CHAT 1 runs it in
// L98's box turn on both builds"). BOX-ONLY: it is listed in scripts/ci-box-only.txt; the hosted pair refuses it. The hosted half (what is painted while she types, and why) is nomad-n1a-paint.mjs.
// typing-latency-scroll's method: every gesture is real (CDP keys and mouse), each read twice - at once, and again after the rows around it have rendered and settled - so a jump a frame or a second LATER is
// caught; positions within 2 px. Its own 50,000 words are not repeated here (that file holds them, in every theme): this Page is long enough to scroll at 2560 x 1250 and short enough for her goal to be near,
// so the walk's marks land as she types (Nomad's sky, its sand, its soft bands and paths are all on the screen; the flourish is asked for, as nomad-s3c-live asks).
//   NT0 (premise) Nomad, by day (read back from <html>), 2560 x 1250; the Page scrolls; the walk has marks on the ground
//   NT1 Ctrl+End puts the caret at the very end, on screen, and neither the caret's place on screen nor the scroll moves as the rows settle (2 px)
//   NT2 a real click three-quarters down lands the caret on the character clicked (within one), and the clicked line does not move, on the click or as the rows settle (2 px)
//   NT3 typing there advances the caret by one, and the line stays where it is (2 px)
//   NT4 at the end, 300 real keystrokes in six runs of 50, a typist's pause after each: every key lands (the text grows by 300), the caret stays on screen after each run, and the scroll never moves back up
//   NT5 the walk's marks advance while she types (more marks on the ground after the six runs than before)
//   NT6 the page does not move or resize while she types (its box before the first key and after the last, within 2 px: PAGE IS PRIMARY)
//   INFO each key's time from keydown to the second frame after it (what she sees), median and p95 over the 300, printed for the box's record; it judges nothing (no budget has been set for Nomad: the hosted
//        paint count says why if this number moves)
// Run: node scripts/harness/nomad-typing-latency.mjs   (from apps/desktop, dist-web built, box turn granted)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_FLOURISH = '1';   // the walk is Nomad's flourish; the driver pins flourishes off unless a file asks (nomad-s3c-live.mjs)

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };
const J = (x) => JSON.stringify(x);
const ED = '.forward-only-editor';
const PAGE = 'ntl-page';
const WORDS = 900, GOAL = 1000;   // about two screens at 2560 x 1250; the goal near, so 300 keys move the walk
const VOCAB = ['the', 'writer', 'kept', 'going', 'past', 'midnight', 'and', 'a', 'quiet', 'river', 'ran', 'under', 'window', 'of', 'room', 'where', 'she', 'had', 'left', 'her', 'coat'];
const pageOf = (n) => { const out = []; let w = 0; let i = 7; while (w < n) { const len = 40 + (i % 90); const line = []; for (let k = 0; k < len && w < n; k++) { line.push(VOCAB[(i * 7 + k * 3) % VOCAB.length]); w++; } out.push(line.join(' ') + '.'); i++; } return out.join('\n'); };
const RUNS = (() => { const w = 'the tide went out farther than anyone had seen it go and it did not come back for three days so she walked out past the posts onto the sand and kept on walking'.split(' '); let s = ''; let i = 0; while (s.length < 300) { s += ' ' + w[i % w.length]; i++; } s = s.slice(0, 300); return Array.from({ length: 6 }, (_, r) => s.slice(r * 50, r * 50 + 50)); })();

// typing-latency-scroll's key and mouse, verbatim
const key = (app, k, code, vk, modifiers, command) => app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers, ...(command ? { commands: [command] } : {}) })
  .then(() => app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers }));
const mouse = (app, type, x, y, n, b) => app.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b, clickCount: n, pointerType: 'mouse' });
// typing-latency-scroll's caret reader, verbatim
const caret = (app) => app.evalJs(`(() => { const ed = document.querySelector('${ED}'); const sc = document.querySelector('.mode-scroll'); const s = getSelection();
  if (!ed || !sc || !s.rangeCount || !ed.contains(s.anchorNode)) return null;
  const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(s.anchorNode, s.anchorOffset); const off = r.toString().split('\\u200b').join('').length;
  const c = s.getRangeAt(0).cloneRange(); let rect = c.getClientRects()[0];
  if (!rect && s.anchorNode.nodeType === 3 && s.anchorNode.length > 0) { const q = document.createRange(); const o = s.anchorOffset;
    if (o > 0) { q.setStart(s.anchorNode, o - 1); q.setEnd(s.anchorNode, o); } else { q.setStart(s.anchorNode, 0); q.setEnd(s.anchorNode, 1); } rect = q.getClientRects()[0]; }
  const sb = sc.getBoundingClientRect();
  return { offset: off, top: rect ? Math.round((rect.top - sb.top) * 10) / 10 : null, visible: !!rect && rect.top >= sb.top - 1 && rect.bottom <= sb.bottom + 1,
    scrollTop: Math.round(sc.scrollTop), atBottom: Math.abs(sc.scrollTop + sc.clientHeight - sc.scrollHeight) <= 2, scrollHeight: sc.scrollHeight,
    textLength: ed.textContent.split('\\u200b').join('').length }; })()`);
const settle = () => sleep(1500);
const marks = (app) => app.evalJs("document.querySelectorAll('svg.nomad-sky .nomad-dent:not(.nomad-dent-kept)').length");
const pageBox = (app) => app.evalJs("(() => { const p = document.querySelector('.mode-page'); if (!p) return null; const r = p.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; })()");
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? Math.round(s[Math.floor(s.length / 2)] * 10) / 10 : null; };
const p95 = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor(0.95 * s.length))] * 10) / 10 : null; };

await withHarness(async (app) => {
  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: pageOf(WORDS), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await app.evalJs(`window.wrizoSetWritingGoal({ n: ${GOAL}, unit: 'words' })`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-${PAGE}','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  const up = await waitSoft(app, `!!document.querySelector('${ED} .wz-row') && !document.querySelector('.wz-splash')`, { label: 'the page, as rows', timeout: 30000 });
  await app.evalJs("document.documentElement.setAttribute('data-room', 'light')");
  await waitSoft(app, "document.documentElement.getAttribute('data-nomad-room') === 'light'", { label: 'the day room', timeout: 8000 });
  await sleep(3200);
  const seen = await app.evalJs("(() => { const sc = document.querySelector('.mode-scroll'); return { theme: document.documentElement.getAttribute('data-theme'), room: document.documentElement.getAttribute('data-nomad-room'), size: [innerWidth, innerHeight], scrolls: !!sc && sc.scrollHeight > sc.clientHeight + 200, land: !!document.querySelector('svg.nomad-land'), paths: document.querySelectorAll('svg.nomad-paths line').length }; })()");
  const m0 = await marks(app);
  ok('NT0 (premise) Nomad, by day, 2560 x 1250; the Page scrolls; the walk has marks on the ground', up && seen.theme === 'nomad' && seen.room === 'light' && seen.size[0] === 2560 && seen.size[1] === 1250 && seen.scrolls && m0 > 0, J({ up, ...seen, marks: m0 }));
  if (!up) return;
  await app.evalJs(`document.querySelector('${ED}').focus()`);

  // ---- NT1 Ctrl+End (typing-latency-scroll S1)
  await key(app, 'Home', 'Home', 36, 2, 'moveToBeginningOfDocument');
  await settle();
  await key(app, 'End', 'End', 35, 2, 'moveToEndOfDocument');
  await sleep(150);
  const e0 = await caret(app);
  await settle();
  const e1 = await caret(app);
  ok('NT1 Ctrl+End puts the caret at the very end, on screen, and neither its place on screen nor the scroll moves as the rows settle (2 px)', !!e0 && !!e1 && e1.offset === e1.textLength && e1.visible
    && e0.top !== null && e1.top !== null && Math.abs(e1.top - e0.top) <= 2 && Math.abs(e1.scrollTop - e0.scrollTop) <= 2, J({ e0, e1 }));

  // ---- NT2 a real click three-quarters down (S2)
  await app.evalJs("(() => { const sc = document.querySelector('.mode-scroll'); sc.scrollTop = Math.round((sc.scrollHeight - sc.clientHeight) * 0.75); })()");
  await settle();
  const target = await app.evalJs(`(() => { const sc = document.querySelector('.mode-scroll').getBoundingClientRect(); const x = Math.round(sc.left + sc.width / 2), y = Math.round(sc.top + sc.height / 2);
    const p = document.caretRangeFromPoint(x, y); if (!p || p.startContainer.nodeType !== 3) return null; const ed = document.querySelector('${ED}');
    const r = document.createRange(); r.selectNodeContents(ed); r.setEnd(p.startContainer, p.startOffset); const off = r.toString().split('\\u200b').join('').length;
    const w = document.createRange(); w.setStart(p.startContainer, Math.max(0, p.startOffset - 1)); w.setEnd(p.startContainer, Math.min(p.startContainer.length, p.startOffset + 1));
    const wr = w.getClientRects()[0]; return { x, y, offset: off, wordTop: wr ? Math.round(wr.top * 10) / 10 : null }; })()`);
  if (target) { await mouse(app, 'mouseMoved', target.x, target.y, 0, 0); await mouse(app, 'mousePressed', target.x, target.y, 1, 1); await mouse(app, 'mouseReleased', target.x, target.y, 1, 0); }
  await sleep(150);
  const c0 = await caret(app);
  await settle();
  const c1 = await caret(app);
  ok('NT2 a real click three-quarters down lands the caret on the character clicked (within one), and the line does not move, on the click or as the rows settle (2 px)', !!target && !!c0 && !!c1
    && Math.abs(c1.offset - target.offset) <= 1 && c0.top !== null && c1.top !== null && Math.abs(c1.top - c0.top) <= 2 && Math.abs(c1.scrollTop - c0.scrollTop) <= 2, J({ target, c0, c1 }));

  // ---- NT3 typing there (S3)
  await app.typeKeys('x');
  await settle();
  const t1 = await caret(app);
  ok('NT3 typing there advances the caret by one, and the line stays where it is (2 px)', !!c1 && !!t1 && t1.offset === c1.offset + 1 && t1.top !== null && Math.abs(t1.top - c1.top) <= 2, J({ c1, t1 }));

  // ---- NT4 to NT6 300 keys at the end, the walk advancing; each key's time to the second frame after it, measured in the page
  await key(app, 'End', 'End', 35, 2, 'moveToEndOfDocument');
  await app.mouseMove(2550, 1240);
  await settle();
  await app.evalJs("window.__ntl = []; document.addEventListener('keydown', (e) => { if (e.key.length !== 1) return; const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => window.__ntl.push(performance.now() - t))); }, true)");
  const FRONT = "!!document.querySelector('.wz-sliver-panel[data-open=\"true\"]')";
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await app.keyCombo('['); await sleep(1500);
  await app.evalJs(`document.querySelector('${ED}').focus()`);
  await key(app, 'End', 'End', 35, 2, 'moveToEndOfDocument');
  await app.mouseMove(2550, 1240);
  await settle();
  const front0 = await app.evalJs(FRONT);
  await app.evalJs('window.__ntl = []');   // only the 300 typed keys are timed, not the press that opened the menu
  const len0 = (await caret(app))?.textLength ?? null, box0 = await pageBox(app);
  const after = [];
  for (const run of RUNS) {
    for (const word of run.split(/(?= )/)) { await app.typeKeys(word); await sleep(110); }
    await sleep(250);
    const c = await caret(app);
    await sleep(3000);   // her pause: the save, the reading 1.5 s after it, the marks
    after.push({ offset: c && c.offset, visible: c && c.visible, scrollTop: c && c.scrollTop, marks: await marks(app) });
  }
  const len1 = (await caret(app))?.textLength ?? null, box1 = await pageBox(app), m1 = await marks(app);
  const climbs = after.slice(1).every((a, i) => a.scrollTop !== null && after[i].scrollTop !== null && a.scrollTop >= after[i].scrollTop - 2);
  ok('NT4 300 real keystrokes at the end in six runs: every key lands, the caret stays on screen after each run, and the scroll never moves back up', len0 !== null && len1 === len0 + 300 && after.every((a) => a.visible) && climbs, J({ len0, len1, after }));
  ok('NT5 the walk\'s marks advance while she types', m1 > m0, J({ m0, m1, steps: after.map((a) => a.marks) }));
  ok('NT6 the page does not move or resize while she types (2 px)', !!box0 && !!box1 && box0.every((v, i) => Math.abs(v - box1[i]) <= 2), J({ box0, box1 }));
  const front1 = await app.evalJs(FRONT);
  ok('NT7 the Front menu is open before the first of the 300 keys and after the last', front0 && front1, J({ front0, front1 }));
  const lat = await app.evalJs('window.__ntl || []');
  console.log(`INFO  NT-LATENCY-FRONT keydown -> second frame, ${lat.length} keys: median ${med(lat)} ms, p95 ${p95(lat)} ms, max ${lat.length ? Math.round(Math.max(...lat) * 10) / 10 : null} ms`);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 8 ? `\nNOMAD-TYPING-LATENCY-FRONT VERIFY: PASS (${checks.length} checks)` : `\nNOMAD-TYPING-LATENCY-FRONT VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed (expected 8)`);
process.exit(passed === checks.length && checks.length === 8 ? 0 : 1);
