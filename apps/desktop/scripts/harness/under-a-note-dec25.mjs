// HER WORDS NEVER GO UNDER THE NOTE TEXTS (Fable, Dec 25, 8:03 pm, on EXPORT's find). A note line is a note only at the end of a page (reorg/footnotes.ts), so a line written
// under one turned the note into the words "[^1]: ..." in Word and PDF. In Draft and in Free Write, by real keys:
//   U1  Draft: Enter at the end of a note opens her line above the notes, and what she writes lands there
//   U2  Draft: Enter in the middle of a note leaves it whole
//   U3  Draft: a letter on an empty line left under the notes (a page saved that way) lands above them
//   U4  Draft: writing on a note's own line still writes the note
//   U5  Draft: Undo takes it all back, to the text as it was
//   U6  Draft: her own lines pasted into a note's line land above the notes
//   U7  Free Write: what she writes at the tip, and her Enter, stand above the notes
//   U8  Free Write: Backspace strikes her last letter, not the note's
//   U9  Draft: a Page with notes opens at the end of her words, not inside the last note
//   U10 Draft: and a letter typed with the keyboard on nothing goes there too
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }); };
const EXPECTED = 10;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (app, code) => { return app.evalJs(code); };   // braced: the seam guard (item141) reads a helper from its own braces
const NOTE = '[^1]: the note words';
const PAGE = `Tide goes out.[^1]\n\n${NOTE}`;

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await js(app, "localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && typeof window.wrizoCreateJournalPage === 'function'", { label: 'Desk' });
  let n = 0;
  const open = async (text, mode) => {
    const id = `un-${++n}`;
    await js(app, "location.hash = '#/'; null"); await sleep(400);
    await js(app, `(() => { const W = window; W.wrizoCreateJournalPage({ id: '${id}', text: ${JSON.stringify(text)}, createdAt: '2026-01-01T00:00:00.000Z', source: 'page', origin: 'loose' }); localStorage.setItem('wrizo-mode-page-${id}', '${mode}'); W.wrizoFlushNow(); return true; })()`);
    await js(app, `location.hash = '#/page/${id}'; null`);
    await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the Page', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }).catch(() => {});
    await sleep(1500);
    return id;
  };
  // a Page saves itself two seconds after she stops: read after that
  // what stood on screen, for a check that fails
  const seen = () => js(app, "(() => { const el = document.querySelector('.forward-only-editor'), a = document.activeElement; return { dom: (el && el.textContent || '').slice(-60), active: a ? (a.className || a.tagName).toString().slice(0, 40) : null, over: !!document.querySelector('.wz-splash, [role=dialog]') }; })()");
  const stored = async (id) => { await sleep(2600); return js(app, `(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}') || {}).text; })()`); };
  // press on the drawn row that holds these words (near its left end), then stand at its end
  const onRow = async (has) => {
    const at = await js(app, `(() => { const el = document.querySelector('.forward-only-editor'); const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = walk.nextNode())) { if (t.textContent.includes(${JSON.stringify(has)})) { const r = document.createRange(); r.selectNodeContents(t); const b = r.getClientRects()[0]; return b ? { x: b.left + 12, y: b.top + b.height / 2 } : null; } } return null; })()`);
    if (!at) throw new Error('no row holds ' + has);
    for (const type of ['mousePressed', 'mouseReleased']) await app.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 });
    await sleep(200);
    await app.key('End');
    await sleep(200);
  };
  const type = async (s) => { await app.typeKeys(s); await sleep(200); };
  const clip = (k, code, vk, cmd) => app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2, commands: [cmd] })
    .then(() => app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: 2 }));
  const asOpened = () => js(app, "(() => { const el = document.querySelector('.forward-only-editor'); el.focus({ preventScroll: true }); return true; })()");

  let id = await open(PAGE, 'drafting');
  await onRow('the note words');
  await type('\nMore words.');
  let got = await stored(id);
  const u1 = `Tide goes out.[^1]\nMore words.\n\n${NOTE}`;
  ok('U1: Draft: Enter at the end of a note opens her line above the notes', got === u1, { got, ...(await seen()) });
  for (let i = 0; i < 12 && (await stored(id)) !== PAGE; i += 1) await app.keyCombo('z');
  got = await stored(id);
  ok('U5: Draft: Undo takes it all back, to the text as it was', got === PAGE, { got, ...(await seen()) });

  id = await open(PAGE, 'drafting');
  await onRow('the note words');
  for (let i = 0; i < 5; i += 1) await app.key('ArrowLeft');
  await type('\nMid.');
  got = await stored(id);
  ok('U2: Draft: Enter in the middle of a note leaves it whole', got === `Tide goes out.[^1]\nMid.\n\n${NOTE}`, { got, ...(await seen()) });

  id = await open(PAGE + '\n', 'drafting');
  await onRow('the note words');
  await app.key('ArrowDown'); await app.key('End');
  await type('Below.');
  got = await stored(id);
  ok('U3: Draft: a letter on an empty line left under the notes lands above them', got === `Tide goes out.[^1]\nBelow.\n\n${NOTE}\n`, { got, ...(await seen()) });

  id = await open(PAGE, 'drafting');
  await onRow('the note words');
  await type(' and more');
  got = await stored(id);
  ok('U4: Draft: writing on a note’s own line still writes the note', got === `${PAGE} and more`, { got, ...(await seen()) });

  id = await open(`One line.\nTwo line.[^1]\n\n${NOTE}`, 'drafting');
  await onRow('One line.');
  await app.key('Home'); await app.key('ArrowDown', { shift: true }); await app.key('End', { shift: true });
  await clip('c', 'KeyC', 67, 'copy'); await sleep(300);
  await onRow('the note words');
  await clip('v', 'KeyV', 86, 'paste'); await sleep(400);
  got = await stored(id);
  ok('U6: Draft: her own lines pasted into a note’s line land above the notes', !!got && got.endsWith(`\n\n${NOTE}`) && got.split('One line.').length === 3, { got, ...(await seen()) });

  id = await open(PAGE, 'drafting');
  await asOpened(); await sleep(200);
  await type(' And on.');
  got = await stored(id);
  ok('U9: Draft: a Page with notes opens at the end of her words, not inside the last note', got === `Tide goes out.[^1] And on.\n\n${NOTE}`, { got, ...(await seen()) });

  id = await open(PAGE, 'drafting');
  await js(app, "document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges(); null"); await sleep(300);
  await type('X');
  got = await stored(id);
  ok('U10: Draft: and a letter typed with the keyboard on nothing goes there too', got === `Tide goes out.[^1]X\n\n${NOTE}`, { got, ...(await seen()) });

  id = await open(PAGE, 'journal');
  await js(app, "(() => { const el = document.querySelector('.forward-only-editor'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); return true; })()"); await sleep(200);
  await type(' And on.\nNext.');
  got = await stored(id);
  ok('U7: Free Write: what she writes at the tip, and her Enter, stand above the notes', got === `Tide goes out.[^1] And on.\nNext.\n\n${NOTE}`, { got, ...(await seen()) });
  await app.key('Backspace');
  got = await stored(id);
  ok('U8: Free Write: Backspace strikes her last letter, not the note’s', got === `Tide goes out.[^1] And on.\nNext\n\n${NOTE}`, { got, ...(await seen()) });
});

let fails = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`); if (!c.pass) fails += 1; }
if (checks.length !== EXPECTED) { fails += 1; console.log(`FAIL  ${checks.length} checks ran; ${EXPECTED} expected`); }
console.log(fails ? `\nUNDER-A-NOTE VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nUNDER-A-NOTE VERIFY: PASS (${checks.length} checks)`);
process.exit(fails ? 1 : 0);
