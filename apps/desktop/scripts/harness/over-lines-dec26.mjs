// TYPING OVER A WHOLE PARAGRAPH (Fable, Dec 26). A triple click takes her paragraph with the break behind it, and what she typed over it took the break too: the paragraph under it came up onto her new words. Whole lines chosen keep their line,
// and what kind of line it is, when words come in their place; taken away, they go whole and the next line keeps its own bullet or heading (store/hiddenMarks.ts chosenRange, linesLandAt).
//   OL1  triple click and type: the paragraphs around it stay their own     OL2  with empty lines between them
//   OL3  a bullet, and a heading: they stay a bullet and a heading          OL4  words copied in the app and pasted over it the same
//   OL5  (control) triple click and Delete: the line goes whole             OL6  (control) part of a line chosen and typed over
//   OL7  one Ctrl + Z brings the paragraph back                             OL8  a paragraph taken away over a heading: the heading stays one
//   OL9  a paragraph cut and pasted in front of another stands in front of it, on a line of its own
// Run: node scripts/harness/over-lines-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 9;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 700)}`}`); };
const P3 = 'One line here\nTwo line here\nThree line here';
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams', 30000);
    let n = 0;
    const page = async (text) => {
      const id = `ol-${n += 1}`;
      await ev(`(() => { const W = window; W.wrizoTheme.set('machina'); W.wrizoCreateJournalPage({ id: ${J(id)}, text: ${J(text)}, source: 'page', origin: 'loose', createdAt: '2026-04-01T00:00:00.000Z' }); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); W.wrizoFlushNow(); location.hash = '#/page/${id}'; return true; })()`);
      await until(`[...document.querySelectorAll('.forward-only-editor .wz-row')].length === ${text.split('\n').length} && (document.querySelector('.forward-only-editor')?.textContent ?? '').startsWith(${J(text.slice(0, 6))})`, id); await sleep(900);
    };
    // a real press of the button, `times` in a row, on the letter `word` begins with
    const press = async (word, times) => {
      const at = await ev(`(() => { const w = document.createTreeWalker(document.querySelector('.forward-only-editor'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.data.indexOf(${J(word)}); if (i < 0) continue; const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const r = g.getBoundingClientRect(); return { x: r.left + 1, y: r.top + r.height / 2 }; } return null; })()`);
      await app.mouseMove(at.x, at.y);
      for (let k = 1; k <= times; k += 1) for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: k });
      await sleep(250);
    };
    const said = async () => { await sleep(300); return ev("document.querySelector('.forward-only-editor').innerText.replace(/\\u200b/g, '')"); };
    await page(P3); await press('Two', 3); await app.typeKeys('Whole'); const one = await said();
    ok('OL1 triple click and type: the paragraphs around it stay their own', one === 'One line here\nWhole\nThree line here', { one });
    for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 });
    let back = await said(); for (let i = 0; i < 2 && back !== P3; i += 1) { for (const type of ['rawKeyDown', 'keyUp']) await app.cdp('Input.dispatchKeyEvent', { type, key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 }); back = await said(); }
    ok('OL7 Ctrl + Z brings the paragraph back', back === P3, { back });
    await page('One line here\n\nTwo line here\n\nThree'); await press('Two', 3); await app.typeKeys('Whole'); const two = await said();
    ok('OL2 with empty lines between them the same', two === 'One line here\n\nWhole\n\nThree', { two });
    await page('- one\n- two\n# Head\nWords'); await press('two', 3); await app.typeKeys('Whole'); await press('Head', 3); await app.typeKeys('New'); const kinds = await said();
    ok('OL3 a bullet stays a bullet and a heading a heading', kinds === '- one\n- Whole\n# New\nWords', { kinds });
    // the browser's own Copy, Cut and Paste, as the keys give them
    const edit = async (what) => { const [key, vk] = { copy: ['c', 67], cut: ['x', 88], paste: ['v', 86] }[what]; await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code: `Key${key.toUpperCase()}`, windowsVirtualKeyCode: vk, modifiers: 2, commands: [what] }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code: `Key${key.toUpperCase()}`, windowsVirtualKeyCode: vk, modifiers: 2 }); await sleep(250); };
    await page('Pasted words\nOne line here\nTwo line here\nThree line here'); await press('Pasted', 1); await app.key('Home'); await app.key('End', { shift: true }); await edit('copy'); await press('Two', 3); await edit('paste'); const pasted = await said();
    ok('OL4 words copied in the app and pasted over it the same', pasted === 'Pasted words\nOne line here\nPasted words\nThree line here', { pasted });
    await page(P3); await press('Two', 3); await app.key('Delete'); const gone = await said();
    ok('OL5 (control) triple click and Delete: the line goes whole', gone === 'One line here\nThree line here', { gone });
    await page(P3); await press('Two', 2); await app.typeKeys('2nd'); const part = await said();
    ok('OL6 (control) a word chosen and typed over', part === 'One line here\n2nd line here\nThree line here', { part });
    await page('One line here\nTwo line here\n# Head\nWords'); await press('Two', 3); await app.key('Backspace'); await sleep(200); const over = await ev("(() => { const e = document.querySelector('.forward-only-editor'); return [...e.children].filter((r) => r.matches('.wz-row')).map((r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n, big = 0; while ((n = w.nextNode())) if (/[a-z]/i.test(n.data)) big = Math.max(big, parseFloat(getComputedStyle(n.parentElement).fontSize)); return [r.textContent.replace(/\\u200b/g, ''), big]; }); })()");
    ok('OL8 a paragraph taken away over a heading: the heading stays one', over.length === 3 && over[1][0].includes('Head') && over[1][1] > over[0][1] && over[2][1] === over[0][1], { over });
    await page(P3); await press('Two', 3); await edit('cut'); await press('One', 1); await app.key('Home'); await edit('paste'); const moved = await said();
    ok('OL9 a paragraph cut and pasted in front of another stands on a line of its own', moved === 'Two line here\nOne line here\nThree line here', { moved });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`OVER-LINES-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
