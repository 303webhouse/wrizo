// nomad-note-box.mjs - NOMAD: THE NEW NOTE BOX AS PICTURE 08b (round 2; Fable, Dec 22, 8:58 pm: "which pictures of round 2 aren't built yet. Start the first"). Read off the screen, night and day, at 2560 x 1250 and 1366 x 768,
// opened from the sign in the top bar while her caret stands in a line of her page:
//   B1  it opens by her caret: at the page's right, inside the window, off the line she is on, and the page is not dimmed
//   B2  its sign is orange with its circle lit while it is open, and goes back when it is shut
//   B3  square, with no line across it; her words 14 px or more and 4.5 or better on their ground; Keep off reads 3 or better, and on it is a solid capsule at 4.5 or better
//   B4  Keep keeps the note and puts her caret back: what she types next lands where she was
//   once: B5 her caret low in the window: the box stands over the line; B6 a Board, where there is no caret: in the middle, as before; B7 Machina's box is as it was
// Run: node scripts/harness/nomad-note-box.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || !detail ? '' : `  [${String(typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 1000)}]`}`); };
// SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J; B2, its sign's lighting, has nothing left to ask). The old line, verbatim:
//> const J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z', SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'], EXPECTED = 4 * SIZES.length * ROOMS.length + 3;
const J = JSON.stringify, AT = '2026-12-02T00:00:00.000Z', SIZES = [[2560, 1250], [1366, 768]], ROOMS = ['dark', 'light'], EXPECTED = 3 * SIZES.length * ROOMS.length + 3;
const FIRST = 'The tide went out farther than anyone in Corrow had seen it go.', LONG = Array.from({ length: 24 }, (_, i) => `Line ${i + 1}: the bell rings at low water and nobody owns up to it.`).join('\n\n');

// SUCCESSOR's helper (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J)
const byNoteKey = async (app) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'j', code: 'KeyJ', windowsVirtualKeyCode: 74, nativeVirtualKeyCode: 74, modifiers: 1 }); return true; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (p, wait = 600) => { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(wait); };
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ['keyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }); await sleep(500); };
  const up = async () => { await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 }); await soft("!document.querySelector('.wz-splash')", 20000); };
  const open = async (id, room, size, theme = 'nomad') => {
    await app.emulateDpr(1, size[0], size[1]); await ev(`window.wrizoTheme.set(${J(theme)}); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/#/page/${id}'); null`); await app.reload(); await up();
    if (theme === 'nomad') { await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`); }
    const there = await soft(id === 'nb-board' ? "!!document.querySelector('.board-canvas-wrap')" : "!!document.querySelector('.forward-only-editor')", 20000); await soft("document.fonts.status === 'loaded'"); await sleep(1200); return there;
  };
  // her caret in a line, by a real press on its words; the line's own box comes back
  const into = async (words) => { const p = await ev(`(() => { const w = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.data.includes(${J(words)})) { const g = document.createRange(); g.setStart(n, n.data.indexOf(${J(words)})); g.setEnd(n, n.data.indexOf(${J(words)}) + ${words.length}); const r = g.getClientRects()[0]; return { x: Math.round(r.right - 2), y: Math.round(r.top + r.height / 2), t: r.top, b: r.bottom }; } return null; })()`); if (p) await press(p, 400); return p; };
  // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
  //> const sign = async () => { const p = await ev("(() => { const b = [...document.querySelectorAll('.reorg-top-notes')].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); if (p) await press(p, 700); return !!p; };
  const sign = async () => { await byNoteKey(app); await sleep(700); return !!(await ev("!!document.querySelector('.wz-note-box')")); };
  const READ = `(() => { const b = document.querySelector('.wz-note-box'), n = document.querySelector('.reorg-top-notes'), ring = n && getComputedStyle(n, '::after'), lit = n && { color: getComputedStyle(n).color, ring: ring.content !== 'none' && +ring.opacity > 0.9 }; if (!b) return { lit };
    const rgb = (v) => { const c = /^color\\(srgb ([-\\d.e]+) ([-\\d.e]+) ([-\\d.e]+)(?: \\/ ([-\\d.e]+))?/.exec(v); if (c) return [c[1] * 255, c[2] * 255, c[3] * 255, c[4] === undefined ? 1 : +c[4]]; const m = (v.match(/[-\\d.]+/g) || []).map(Number); return [m[0] || 0, m[1] || 0, m[2] || 0, m.length > 3 ? m[3] : v === 'transparent' ? 0 : 1]; }, over = (a, z) => [0, 1, 2].map((i) => a[i] * a[3] + z[i] * (1 - a[3])).concat(1);
    const ground = (e) => { const s = []; for (let p = e; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c[3] > 0) s.push(c); if (c[3] >= 0.99) break; } let at = s.pop() || [255, 255, 255, 1]; while (s.length) at = over(s.pop(), at); return at; };
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, reads = (e) => { const g = ground(e), a = lum(over(rgb(getComputedStyle(e).color), g)), z = lum(g); return Math.round(((Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05)) * 100) / 100; };
    const r = b.getBoundingClientRect(), f = b.querySelector('.wz-note-field'), k = b.querySelector('.wz-note-keep'), page = document.querySelector('.mode-page')?.getBoundingClientRect(), line = (e, d) => { const s = getComputedStyle(e); return parseFloat(s['border' + d + 'Width']) > 0 && rgb(s['border' + d + 'Color'])[3] > 0.03; };
    return { lit, l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, page: page && [Math.round(page.left), Math.round(page.right)], veil: rgb(getComputedStyle(b.parentElement).backgroundColor)[3], round: parseFloat(getComputedStyle(b).borderTopLeftRadius),
      lines: ['Top', 'Bottom', 'Left', 'Right'].some((d) => line(b, d)) || line(b.querySelector('.wz-note-head'), 'Bottom') || line(b.querySelector('.wz-note-foot'), 'Top'), field: { size: parseFloat(getComputedStyle(f).fontSize), reads: reads(f), on: document.activeElement === f }, keep: { off: k.disabled, seen: k.offsetHeight > 0, reads: reads(k), solid: rgb(getComputedStyle(k).backgroundColor)[3] >= 0.99, round: parseFloat(getComputedStyle(k).borderTopLeftRadius) >= k.offsetHeight / 2 - 1 } }; })()`;
  const read = () => ev(READ), notes = () => ev("(() => { window.wrizoFlushNow && window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').flatMap((e) => e.boxes || []).filter((b) => /^zz note/.test(b.text || '')).length; })()");

  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad-doors-named', '1'); localStorage.setItem('wrizo-notes-journal-told', '1'); null");
  await app.reload(); await up();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && typeof window.wrizoFlushNow === 'function'", { label: 'the seams, before the seed', timeout: 20000 });
  await ev(`for (const [id, text] of [['nb-1', ${J(`${FIRST}\n\nHer father had told her the crown was down there.`)}], ['nb-long', ${J(LONG)}]]) window.wrizoCreateJournalPage({ id, text, createdAt: ${J(AT)}, origin: 'loose', source: 'page' });
    window.wrizoCreateJournalPage({ id: 'nb-board', text: 'The Crossing', pageType: 'board', boxes: [{ id: 'nb-a', kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.08, z: 1, text: 'A Card.' }], createdAt: ${J(AT)}, origin: null, source: null }); window.wrizoFlushNow(); null`);
  await sleep(400);

  let n = 0;
  for (const size of SIZES) for (const room of ROOMS) {
    const tag = ` [${room === 'dark' ? 'night' : 'day'}, ${size[0]}]`, act = room === 'dark' ? 'rgb(255, 152, 0)' : 'rgb(166, 83, 0)'; n += 1;
    await open('nb-1', room, size); const rest = await read(), line = await into('crown was down'), pressed = await sign(), s = await read();
    const off = !!line && (s.t >= line.b || s.b <= line.t);
    ok(`B1 it opens by her caret, off her line, inside the window, the page not dimmed${tag}`, pressed && off && s.l >= 0 && s.r <= s.vw && s.t >= 0 && s.b <= s.vh && Math.min(Math.abs(s.t - line.b), Math.abs(line.t - s.b)) <= 60 && s.l > s.page[0] && s.r <= s.page[1] && s.page[1] - s.r <= 120 && s.veil === 0, { line, box: [s.l, s.t, s.r, s.b], page: s.page, veil: s.veil });
    await app.cdp('Input.insertText', { text: `zz note ${n}` }); await sleep(300); const w = await read();
    // SUCCESSOR (Fable, Dec 30: since Dec 27 a small window's one press is not drawn while it would do nothing (styles/74-small-windows.css), and in Nomad it is a square, as every press is). As it stood, verbatim:
    //> ok(`B3 square, no line across it, words and Keep read${tag}`, s.round === 0 && !s.lines && s.field.size >= 14 && w.field.on && w.field.reads >= 4.5 && s.keep.off && s.keep.reads >= 3 && !w.keep.off && w.keep.solid && w.keep.round && w.keep.reads >= 4.5, { round: s.round, lines: s.lines, field: w.field, off: s.keep, on: w.keep });
    ok(`B3 [successor] square, no line across it, her words read; Keep is not there before there is a word to keep, and then it is a solid square that reads${tag}`, s.round === 0 && !s.lines && s.field.size >= 14 && w.field.on && w.field.reads >= 4.5 && s.keep.off && !s.keep.seen && !w.keep.off && w.keep.seen && w.keep.solid && !w.keep.round && w.keep.reads >= 4.5, { round: s.round, lines: s.lines, field: w.field, off: s.keep, on: w.keep });
    const k = await ev("(() => { const r = document.querySelector('.wz-note-keep').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()"); await press(k, 900); const shut = await read(), made = await notes();
    await app.cdp('Input.insertText', { text: `<${n}>` }); await sleep(500); const back = await ev(`document.querySelector('.forward-only-editor').textContent.includes('crown was down<${n}>') || /crown was dow<${n}>n/.test(document.querySelector('.forward-only-editor').textContent)`);
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row is the modes'; the New Note button left it, and the same box is asked by its key, Alt + J). The old line, verbatim:
    //> ok(`B2 its sign is lit while it is open, and goes back${tag}`, s.lit.color === act && s.lit.ring && shut.lit.color !== act && !rest.lit.ring && rest.lit.color !== act, { rest: rest.lit, open: s.lit, shut: shut.lit });
    // (B2 asked for the sign's own lighting: the sign is gone with the button, so nothing succeeds it)
    ok(`B4 Keep keeps the note and her caret is back where it was${tag}`, made === n && back, { made, want: n, back, text: back ? '' : await ev("document.querySelector('.forward-only-editor').textContent.slice(-80)") });
  }
  const N = [1366, 768];
  await open('nb-long', 'dark', N); const seen = await ev("(() => { const w = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) { const m = /^Line \\d+:/.exec(n.data.trim()); if (!m) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getClientRects()[0]; if (r && r.bottom < innerHeight - 70) last = m[0]; } return last; })()");
  const low = seen && await into(seen); await sign(); const o = await read();
  ok('B5 her caret low in the window: the box stands over the line', !!low && o.b !== undefined && o.b <= low.t && o.t >= 0, { seen, low, box: [o.l, o.t, o.r, o.b] }); await key('Escape', 'Escape', 27);
  await open('nb-board', 'dark', N); await sign(); const m = await read();
  ok('B6 on a Board it opens in the middle', m.l !== undefined && Math.abs((m.l + m.r) / 2 - m.vw / 2) <= 8 && m.b <= m.vh, { box: [m.l, m.t, m.r, m.b], vw: m.vw }); await key('Escape', 'Escape', 27);
  await open('nb-1', 'dark', N, 'machina'); await into('crown was'); await sign(); const c = await read();
  ok("B7 Machina's box is as it was: in the middle, over a dimmed page", c.l !== undefined && Math.abs((c.l + c.r) / 2 - c.vw / 2) <= 8 && c.veil > 0.1, { box: [c.l, c.t, c.r, c.b], veil: c.veil });
});

const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== EXPECTED ? `\nNOMAD-NOTE-BOX VERIFY: FAIL - ${failed} of ${checks.length} failed (${EXPECTED} expected)` : `\nNOMAD-NOTE-BOX VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
