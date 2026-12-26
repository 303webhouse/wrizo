// PAGE DOWN AND PAGE UP IN A SCRIPT (NOMAD's walk with no mouse, find 9; Fable, Dec 25, 11:45 pm: "Her caret goes with the view, a screenful at a time, as on a Page"). Nomad, Machina and Flux at 1366, Arbor at 1920. No mouse.
//   D1  each Page Down moves the view by most of a screen, and her caret stands where it stood on the screen (or on the line nearest there: a page may end just where it was), a screenful further on in the script
//   D2  her column comes back after a short line; the next letter lands where the caret is, and the view does not jump
//   D3  Page Up the same number of times is where she began
//   D4  Page Down to the end is the end of the last line; Page Up to the top is the start of the first
//   D7  (NOMAD, Dec 26) at the end her last line stands well inside the view, and one Page Down more moves nothing
//   D5  no word has changed; one Undo takes the letter back
//   D6  Free Write: the writing stays on its line
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass || got === undefined ? '' : `  ${J(got).slice(0, 1200)}`}`); };
const el = (id, t, text) => ({ id, t, text });
const SCRIPT = { v: 1, scenes: Array.from({ length: 24 }, (_, k) => ({ id: `s${k}`, heading: el(`s${k}`, 'scene', `INT. SALT HOUSE, ROOM ${k + 1} - NIGHT`), body: [el(`a${k}`, 'action', 'Water stands to the third stair. Maren counts what floats, and then she counts it again, because the number is wrong and nobody will say so.'), el(`c${k}`, 'character', 'MAREN'), el(`d${k}`, 'dialogue', 'Eleven. There were twelve when I went up.'), el(`e${k}`, 'action', 'He waits.')] })) };
const VK = { PageDown: 34, PageUp: 33, Home: 36, End: 35, Escape: 27, z: 90, Enter: 13 };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const key = async (k, { ctrl = false, wait = 220 } = {}) => { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: k, code: k === 'z' ? 'KeyZ' : k, windowsVirtualKeyCode: VK[k], nativeVirtualKeyCode: VK[k], modifiers: ctrl ? 2 : 0 }); await sleep(wait); };
    const at = () => ev("(() => { const a = document.querySelector('.script-el-active'), s = getSelection(); if (!a || !s.rangeCount || !a.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(a); r.setEnd(s.focusNode, s.focusOffset); const g = s.focusNode, d = document.createRange(); d.setStart(g, s.focusOffset); d.collapse(true); let b = d.getBoundingClientRect(); if (g.nodeType === 3 && s.focusOffset < g.data.length) { d.setEnd(g, s.focusOffset + 1); b = [...d.getClientRects()].find((q) => q.height) ?? b; } let p = a.parentElement; while (p && !/auto|scroll/.test(getComputedStyle(p).overflowY)) p = p.parentElement; const v = p.getBoundingClientRect(); return { i: +a.dataset.docIndex, n: r.toString().length, of: a.textContent.length, x: Math.round(b.left), y: Math.round(b.top), top: Math.round(p.scrollTop), tall: Math.round(v.height), seen: b.top >= v.top - 1 && b.bottom <= Math.min(v.bottom, innerHeight) + 1 }; })()");
    const words = () => ev("window.wrizoFlushNow(), JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'pd-1')?.script?.scenes.flatMap((s) => [s.heading, ...s.body].map((e) => e.t + ' ' + e.text)).join('|') ?? null");
    const open = async (theme) => { await ev("history.replaceState(null, '', '/?reorg=1#/page/pd-1'); null"); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash')", { label: theme, timeout: 25000 }).catch(() => {}); await sleep(2600); await ev("document.querySelector('.script-el-active')?.focus(); null"); };
    for (const [theme, W, H] of [['nomad', 1366, 768], ['machina', 1366, 768], ['flux', 1366, 768], ['plateau', 1920, 1000]]) {
      const tag = `[${theme} ${W}]`; await app.emulateDpr(1, W, H); await app.goto('/');
      await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','${theme}'); null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
      await ev(`window.wrizoCreateJournalPage({ id: 'pd-1', text: '', pageType: 'script', script: ${J(SCRIPT)}, createdAt: '2026-12-25T00:00:01.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-pd-1', 'drafting'); window.wrizoFlushNow(); true`);
      await open(theme); await key('Home', { ctrl: true }); const was = await words(); for (let k = 0; k < 4; k += 1) { await app.key('ArrowDown'); await sleep(120); } await key('Home'); for (let k = 0; k < 20; k += 1) await app.key('ArrowRight'); await sleep(200);
      const p = [await at()]; for (let k = 0; k < 3; k += 1) { await key('PageDown'); p.push(await at()); } const steps = p.slice(1).map((q, k) => ({ line: q?.i - p[k]?.i, view: q?.top - p[k]?.top, y: Math.abs(q?.y - p[k]?.y) }));
      ok(`${tag} D1 each Page Down: most of a screen further, her caret where it stood on the screen`, p.every((q) => q?.seen) && steps.every((s) => s.line >= 5 && s.view > p[0].tall * 0.6 && s.y <= p[0].tall * 0.12), { p, steps });
      const b0 = await at(); await app.typeKeys('x'); await sleep(400); const b1 = await at(); await key('z', { ctrl: true, wait: 400 }); const b2 = await at(); await key('PageUp'); await key('PageUp'); await key('PageUp'); const back = await at();
      ok(`${tag} D2 the next letter lands there, and the view does not jump`, b1?.i === b0?.i && b1.n === b0.n + 1 && Math.abs(b1.top - b0.top) <= 2, { b0, b1 });
      ok(`${tag} D3 Page Up as often is where she began`, !!back && Math.abs(back.i - p[0].i) <= 1 && back.top <= p[0].top + 4 && back.seen, { from: p[0], back });
      for (let k = 0; k < 16; k += 1) await key('PageDown', { wait: 140 }); const end = await at(); const sits = () => ev("(() => { const a = document.querySelector('.script-el-active'); let p = a.parentElement; while (p && !/auto|scroll/.test(getComputedStyle(p).overflowY)) p = p.parentElement; const v = p.getBoundingClientRect(); return [Math.round((a.getBoundingClientRect().bottom - v.top) / v.height * 100), Math.round(p.scrollTop)]; })()"), s0 = await sits(); await key('PageDown', { wait: 400 }); const s1 = await sits();
      ok(`${tag} D7 at the end her last line stands well inside the view, and one more Page Down moves nothing`, s0[0] >= 25 && s0[0] <= 98 && Math.abs(s1[1] - s0[1]) <= 2, { s0, s1 }); for (let k = 0; k < 18; k += 1) await key('PageUp', { wait: 140 }); const top = await at();
      ok(`${tag} D4 to the end is the end of the last line, to the top the start of the first`, end?.i === 119 && end.n === end.of && end.seen && top?.i === 0 && top.n === 0 && top.top <= 60, { end, top });
      ok(`${tag} D5 no word has changed, and one Undo took the letter back`, b2?.i === b0?.i && (await words()) === was, { b2 });
      await key('End', { ctrl: true }); await key('Escape', { wait: 900 }); await app.key('Tab', { shift: true }); await sleep(200); for (const [type, more] of [['keyDown', { text: '\r' }], ['keyUp', {}]]) await app.cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, ...more }); await sleep(1700); await ev("document.querySelector('.script-el-active')?.focus(); null"); await sleep(200); const f0 = await at(); await key('PageUp'); const f1 = await at();
      ok(`${tag} D6 Free Write: the writing stays on its line`, !!f0 && f0.i === 119 && f1?.i === f0.i && f1.n === f0.n && !(await ev("document.querySelector('.desk-mode-tab[aria-selected=true]')?.textContent.trim().match(/draft/i)")), { f0, f1 });
    }
  });
} catch (e) { ok('the run ended', false, String(e).slice(0, 300)); }
console.log(`SCRIPT-PAGE-DOWN-DEC26 VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
