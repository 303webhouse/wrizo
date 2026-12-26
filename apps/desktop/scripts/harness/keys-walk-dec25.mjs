// THE WALK WITH NO MOUSE, ITS MENDS (Fable, Dec 25, 8:55 pm; NOMAD). Nomad, Machina and Flux at 1366, Arbor at 1920. No mouse event is sent.
//   K1  in a script one Down or Up takes her over a line's edge, in her column; through a short name and back it is the same column
//   K2  a speech of several rows is walked row by row, and left from its last; a line cut by a page's end is entered from below at its last row
//   K3  Right at a line's end goes to the next one's start, Left at a start to the end of the one before; Ctrl + End and Ctrl + Home are the script's two ends
//   K4  no word has changed; words chosen with Shift stay chosen in their line; the list of names under a character still has the arrows
//   K5  Free Write goes forward only: Up and Left take her nowhere
//   K6  on a Board each of the views shows when the keyboard is on it, the one she is in too
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1100)}`}`); };
const el = (id, t, text) => ({ id, t, text }), LONG = 'She counts the boats, and then the men, and then the boats again, and nobody on the wall says a word to her about it. '.repeat(46).trim();
const SCRIPT = { v: 1, scenes: [
  { id: 's1', heading: el('s1', 'scene', 'INT. SALT HOUSE - NIGHT'), body: [el('a1', 'action', 'Water stands to the third stair.'), el('c1', 'character', 'MAREN'), el('d1', 'dialogue', 'Eleven. There were twelve when I went up, and I was not tired, whatever Jory tells you.'), el('a2', 'action', 'He waits.')] },
  { id: 's2', heading: el('s2', 'scene', 'EXT. HARBOR WALL - DAWN'), body: [el('a3', 'action', LONG), el('a4', 'action', 'The bell. Once, and then it holds.')] } ] };
const VK = { End: 35, Home: 36, Escape: 27 };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const key = async (k, o = {}) => { await app.key(k, o); await sleep(170); };
    const combo = async (k) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: VK[k], nativeVirtualKeyCode: VK[k], modifiers: 2 }); await sleep(350); };
    // where she is: the line's number and kind, her letter in it, the letters it has, and her caret's place on the screen
    const at = () => ev("(() => { const a = document.querySelector('.script-el-active'), s = getSelection(); if (!a || !s.rangeCount || !a.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(a); r.setEnd(s.focusNode, s.focusOffset); const c = document.createRange(); c.setStart(s.focusNode, s.focusOffset); c.collapse(true); const b = c.getBoundingClientRect(); return { i: +a.dataset.docIndex, t: a.dataset.type, n: r.toString().length, of: a.textContent.length, x: Math.round(b.height ? b.left : a.getBoundingClientRect().left), y: Math.round(b.top), seen: b.top >= 0 && b.bottom <= innerHeight, chosen: s.toString().length }; })()");
    const words = () => ev("window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'kw-1')?.script?.scenes.flatMap((s) => [s.heading, ...s.body].map((e) => e.t + ' ' + e.text)).join('|') ?? null");
    const open = async (theme, id, mode) => { await ev(`localStorage.setItem('wrizo-mode-page-kw-1', '${mode}'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: `${theme} ${id}`, timeout: 25000 }).catch(() => {}); await sleep(2400); };
    for (const [theme, W, H] of [['nomad', 1366, 768], ['machina', 1366, 768], ['flux', 1366, 768], ['plateau', 1920, 1000]]) {
      const tag = `[${theme} ${W}]`; await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`window.wrizoCreateJournalPage({ id: 'kw-1', text: '', pageType: 'script', script: ${J(SCRIPT)}, createdAt: '2026-12-25T00:00:01.000Z', source: 'page', origin: 'loose' }); window.wrizoCreateJournalPage({ id: 'kw-2', text: 'Ideas', pageType: 'board', createdAt: '2026-12-25T00:00:02.000Z', source: 'page', origin: 'loose', boxes: [{ id: 'b1', kind: 'text', text: 'The harbor', x: 0.2, y: 0.2, w: 0.2, h: 0.12, z: 1, updatedAt: '2026-12-25T00:00:02.000Z' }] }); window.wrizoFlushNow(); true`);
      await open(theme, 'kw-1', 'drafting'); await ev("document.querySelector('.script-el-active')?.focus(); null"); await combo('Home'); await key('Home'); const was = await words();
      for (let k = 0; k < 9; k += 1) await key('ArrowRight'); const p0 = await at(); await key('ArrowDown'); const p1 = await at(); await key('ArrowDown'); const p2 = await at(); await key('ArrowDown'); const p3 = await at(); await key('ArrowUp'); const p4 = await at(); await key('ArrowUp'); const p5 = await at(); await key('ArrowUp'); const p6 = await at();
      ok(`${tag} K1 one press a line, in her column, and the same column back through a short name`, p0?.i === 0 && p1?.i === 1 && p2?.i === 2 && p3?.i === 3 && p4?.i === 2 && p5?.i === 1 && p6?.i === 0 && Math.abs(p1.x - p0.x) <= 9 && Math.abs(p5.x - p0.x) <= 9 && Math.abs(p6.x - p0.x) <= 9 && p6.n === 9, [p0, p1, p2, p3, p4, p5, p6]);
      for (let k = 0; k < 3; k += 1) await key('ArrowDown'); const row = [await at()]; for (let k = 0; k < 5 && row.at(-1)?.i === 3; k += 1) { await key('ArrowDown'); row.push(await at()); } const inSpeech = row.filter((r) => r?.i === 3);
      await combo('End'); const end = await at(); await key('Home'); await key('ArrowUp'); const cut = await at(), parts = await ev("document.querySelectorAll('.script-sheet .script-el[data-doc-index=\"6\"]').length");
      ok(`${tag} K2 a speech is walked row by row and left from its last; a line cut by a page's end is entered at its last row`, inSpeech.length >= 2 && new Set(inSpeech.map((r) => r.y)).size === inSpeech.length && row.at(-1)?.i === 4 && cut?.i === 6 && cut.of - cut.n < 90 && cut.seen && parts >= 1, { row, cut, parts });
      await combo('Home'); const home = await at(); await key('End'); await key('ArrowRight'); const r1 = await at(); await key('ArrowLeft'); const l1 = await at();
      ok(`${tag} K3 Right and Left cross a line's edge; Ctrl + End and Ctrl + Home are the script's two ends`, end?.i === 7 && end.n === end.of && end.seen && home?.i === 0 && home.n === 0 && home.seen && r1?.i === 1 && r1.n === 0 && l1?.i === 0 && l1.n === l1.of, { end, home, r1, l1 });
      await key('Home'); for (let k = 0; k < 4; k += 1) await key('ArrowRight', { shift: true }); const sel = await at(); await key('ArrowRight', { shift: true }); const sel2 = await at(); const same = (await words()) === was;
      await combo('End'); await key('Enter'); await app.key('Tab'); await sleep(250); await app.typeKeys('ma'); await sleep(500); const list = await ev("document.querySelectorAll('.script-autocomplete [role=option], .script-autocomplete button, .script-autocomplete li').length"), l0 = await at(); await key('ArrowDown'); const l2 = await at();
      ok(`${tag} K4 no word has changed, words chosen stay chosen, and the list of names has the arrows`, same && sel?.chosen === 4 && sel2?.chosen === 5 && sel2.i === 0 && list > 0 && l2?.i === l0?.i, { same, sel, sel2, list, l0, l2 });
      await open(theme, 'kw-1', 'journal'); await ev("document.querySelector('.script-el-active')?.focus(); null"); await sleep(300); const f0 = await at(); await key('ArrowUp'); await key('ArrowLeft'); const f1 = await at();
      ok(`${tag} K5 Free Write goes forward only`, !!f0 && f1?.i === f0.i && f1.n === f0.n, { f0, f1 });
      await open(theme, 'kw-2', 'drafting');
      const LOOK = "(() => { const f = document.activeElement; const sig = (e) => ['', '::before', '::after'].map((p) => { const s = getComputedStyle(e, p || null); return [s.outlineStyle === 'none' ? '' : s.outlineStyle + s.outlineColor + s.outlineWidth, s.boxShadow, s.backgroundColor, s.backgroundImage, s.opacity, s.color, s.textDecorationLine].join('~'); }).join('|'); if (!f?.matches('.wz-view-words .show-as-btn')) return null; const on = sig(f); f.blur(); const off = sig(f); f.focus({ focusVisible: true }); return [f.innerText.trim(), f.getAttribute('aria-pressed'), on !== off]; })()";
      const views = []; for (let k = 0; k < 30 && views.length < 3; k += 1) { await app.key('Tab'); await sleep(260); const v = await ev(LOOK); if (v) views.push(v); }
      ok(`${tag} K6 each of a Board's views shows when the keyboard is on it, the one she is in too`, views.length === 3 && views.every((v) => v[2]) && views.some((v) => v[1] === 'true'), views);
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`KEYS-WALK-DEC25 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
