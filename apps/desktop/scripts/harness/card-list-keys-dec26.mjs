// A LIST IN A CARD KEEPS THE PAGE'S KEYS (Fable, Dec 26). Enter at the end of a bullet in a Card gave a plain line, and Enter on an empty one pushed it down: the Page's list keys (store/listKeys.ts) were never asked there.
//   CL1  Enter at the end of a bullet makes the next one, and Tab takes it a level in
//   CL2  Enter on an empty item ends the list; what she types next is a plain line
//   CL3  "1." and a space starts a numbered list; one Ctrl + Z gives her characters back
//   CL4  Shift + Tab brings an item a level out
//   CL5  (control) on a plain line Enter is a new line and Tab writes nothing into the Card
//   CL7  Up from the last line and Down from the first visit every line of the Card once (coming out of a bullet they went to its top or its end)
//   CL6  what she closed the Card with is what is saved
// Run: node scripts/harness/card-list-keys-dec26.mjs (from apps/desktop, after the web build)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), EXPECTED = 7;
let count = 0, fails = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${got === undefined ? '' : `  ${J(got)?.slice(0, 700)}`}`); };
try {
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const until = async (e, label, timeout = 20000) => { try { await app.waitFor(e, { label, timeout }); return true; } catch { return false; } };
    await app.emulateDpr(1, 1920, 970);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); null");
    await app.reload();
    await until("typeof window.wrizoCreateJournalPage === 'function' && !document.querySelector('.wz-splash')", 'the seams', 30000);
    const AT = '2026-05-01T00:00:00.000Z', card = (id, x, text) => ({ id, kind: 'text', x, y: 0.25, w: 0.2, h: 0.3, z: 1, text, updatedAt: AT });
    await ev(`(() => { const W = window; W.wrizoTheme.set('machina'); W.wrizoCreateJournalPage({ id: 'cl-b', text: 'Lists', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'loose', boxes: ${J([card('c1', 0.02, 'Things to pack\n- one'), card('c2', 0.27, 'Plain'), card('c3', 0.52, 'Order'), card('c4', 0.77, 'First\n- one\n- two\n#. three\n> four\nLast')])} }); W.wrizoFlushNow(); location.hash = '#/page/cl-b'; return true; })()`);
    await until("document.querySelectorAll('[data-card-id], [data-box-id]').length >= 3", 'the Board'); await sleep(1200);
    const said = () => ev("(document.querySelector('.board-popup-editor')?.innerText ?? '').replace(/\\u200b/g, '')");
    const open = async (id) => {
      const at = await ev(`(() => { const e = document.querySelector('[data-card-id="${id}"], [data-box-id="${id}"]'), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await app.mouseMove(at.x, at.y); for (const n of [1, 2]) { await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: at.x, y: at.y, button: 'left', clickCount: n }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: at.x, y: at.y, button: 'left', clickCount: n }); }
      await until("!!document.querySelector('.board-popup-editor')", `the Card ${id}`); await sleep(500);
      await ev("(() => { const e = document.querySelector('.board-popup-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(120); await app.key('ArrowLeft'); await sleep(100); await app.key('ArrowRight'); await sleep(250);
    };
    const shut = async () => { await app.key('Escape'); await sleep(700); };

    await open('c1');
    await app.key('Enter'); await sleep(250); await app.typeKeys('two'); await sleep(200); const next = await said();
    await app.key('Tab'); await sleep(300); const inner = await said();
    // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in a field of its own over the words). The old line:
    //> ok('CL1 Enter at the end of a bullet makes the next one, and Tab takes it a level in', next === 'Things to pack\n- one\n- two' && inner === 'Things to pack\n- one\n\t- two', { next, inner });
    ok('CL1 Enter at the end of a bullet makes the next one, and Tab takes it a level in', next === '- one\n- two' && inner === '- one\n\t- two', { next, inner });
    await app.key('Tab', { shift: true }); await sleep(300); const out = await said();
    // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in a field of its own over the words). The old line:
    //> ok('CL4 Shift + Tab brings it a level out', out === 'Things to pack\n- one\n- two', { out });
    ok('CL4 Shift + Tab brings it a level out', out === '- one\n- two', { out });
    await app.key('Enter'); await sleep(250); await app.key('Enter'); await sleep(250); await app.typeKeys('Leave the lamp'); await sleep(250); const ended = await said();
    // SUCCESSOR (FIX, Jan 1: L137, a note's first line is its name, in a field of its own over the words). The old line:
    //> ok('CL2 Enter on an empty item ends the list; what she types next is a plain line', ended === 'Things to pack\n- one\n- two\nLeave the lamp', { ended });
    ok('CL2 Enter on an empty item ends the list; what she types next is a plain line', ended === '- one\n- two\nLeave the lamp', { ended });
    await shut();

    await open('c3');
    await app.key('Enter'); await sleep(200); await app.typeKeys('1. '); await sleep(300); const begun = await said();
    await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'z', code: 'KeyZ', windowsVirtualKeyCode: 90, modifiers: 2 }); await sleep(300);
    const back = await said();
    ok('CL3 "1." and a space starts a numbered list; one Ctrl + Z gives her characters back', begun === 'Order\n#. ' && back === 'Order\n1. ', { begun, back });
    await shut();

    await open('c4');
    const LINE = "(() => { const e = document.querySelector('.board-popup-editor'), s = getSelection(); if (!s.rangeCount || !e.contains(s.focusNode)) return null; const r = document.createRange(); r.selectNodeContents(e); r.setEnd(s.focusNode, s.focusOffset); return r.toString().replace(/\\u200b/g, '').split('\\n').length - 1; })()";
    const up = [await ev(LINE)]; for (let i = 0; i < 5; i += 1) { await app.key('ArrowUp'); await sleep(90); up.push(await ev(LINE)); }
    const down = [await ev(LINE)]; for (let i = 0; i < 5; i += 1) { await app.key('ArrowDown'); await sleep(90); down.push(await ev(LINE)); }
    // SUCCESSOR (FIX, Jan 1: L137 puts the note's name in its own field, so her text is five lines here). The old line:
    //> ok('CL7 Up and Down visit every line of the Card once', J(up) === '[5,4,3,2,1,0]' && J(down) === '[0,1,2,3,4,5]', { up, down });
    ok('CL7 Up and Down visit every line of the Card once', J(up) === '[4,3,2,1,0,0]' && J(down) === '[0,1,2,3,4,4]', { up, down });
    await shut();

    await open('c2');
    await app.key('Enter'); await sleep(200); await app.typeKeys('more'); await sleep(200); await app.key('Tab'); await sleep(300);
    const plain = await ev("(() => { const e = document.querySelector('.board-popup-editor'); return e ? e.innerText.replace(/\\u200b/g, '') : null; })()");
    ok('CL5 (control) on a plain line Enter is a new line and Tab writes nothing into the Card', plain === 'Plain\nmore', { plain });
    await shut(); await sleep(2600);
    const kept = await ev("(() => { window.wrizoFlushNow(); return JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'cl-b')?.boxes.map((b) => b.text) ?? null; })()");
    ok('CL6 what she closed the Card with is what is saved', !!kept && kept[0] === 'Things to pack\n- one\n- two\nLeave the lamp' && kept[1] === 'Plain\nmore', { kept });
  });
} catch (e) { ok('the run ended', false, String(e?.stack || e).slice(0, 300)); }
console.log(`CARD-LIST-KEYS-DEC26 VERIFY: ${fails || count !== EXPECTED ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}, ${EXPECTED} expected`);
process.exitCode = fails || count !== EXPECTED ? 1 : 0;
