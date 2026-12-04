// A SCREENPLAY'S CARET COMES BACK FROM FREE WRITE (Fable, Dec 4, 6:28 am: "on a screenplay, leaving Free Write by F9 puts her caret at the end of its line when it
// was mid-line going in. Red first"). The caret is put mid-line with a real pointer and moved with the arrow keys; Free Write is entered by its tab.
//   K1  nothing typed, left by F9: the same line, the same place in it, focused
//   K2  nothing typed, left by an Esc tap: the same
//   K3  words typed in Free Write: her caret stands after them, at the end of the line
//   K4  a new line made in Free Write: her caret stands at the end of that line
// Run (repo root; the Actions harness): node apps/desktop/scripts/harness/script-freewrite-caret-dec4.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${pass || !detail ? '' : '  ' + String(detail).slice(0, 900)}`); };
const J = (v) => JSON.stringify(v);
const THEMES = [['machina', 'Machina'], ['plateau', 'Arbor'], ['flux', 'Flux']];
const ACTION = 'She crosses the room and stops at the window, one hand on the frame, watching the street below.';
const docOf = (id) => ({ v: 1, scenes: [{ id: `${id}-h`, heading: { id: `${id}-h`, t: 'scene', text: 'INT. MILL - NIGHT' }, body: [{ id: `${id}-a1`, t: 'action', text: ACTION }, { id: `${id}-a2`, t: 'action', text: 'The wheel turns.' }] }] });

// the caret: which line, how far into its words, and whether that line holds the keyboard
const CARET = `(() => { const sel = getSelection(); const n = sel && sel.anchorNode; const el = n && (n.nodeType === 1 ? n : n.parentElement).closest('.script-el[data-doc-index]');
  if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); r.setEnd(sel.anchorNode, sel.anchorOffset);
  return { line: Number(el.dataset.docIndex), at: r.toString().length, len: el.textContent.length, focused: document.activeElement === el, zoomed: !!document.querySelector('.mode-pagecol[data-zoom]') }; })()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const press = async (find, label) => {
    const look = `(() => { const el = (${find}); if (!el) return { missing: true }; const r = el.getBoundingClientRect(); const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      const hit = document.elementFromPoint(x, y); return { x, y, seen: r.width > 4 && r.height > 4 && !!hit && (el === hit || el.contains(hit)) }; })()`;
    let at = null;
    for (let i = 0; i < 10; i += 1) { at = await ev(look); if (at && at.seen) break; for (const dx of [-60, -8, 0]) { if (at && !at.missing) await app.mouseMove(at.x + dx, at.y); await sleep(120); } }
    if (!at || !at.seen) { console.log(`  not reached: ${label} ${J(at)}`); return false; }
    await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await app.mouseUp(at.x, at.y);
    await sleep(500);
    return true;
  };
  const key = async (k, vk, extra = {}) => { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: vk, ...extra }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk }); await sleep(80); };
  const type = async (s) => { for (const ch of s) { await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: ch }); await sleep(60); } };
  const enter = async () => { const went = await press("document.querySelector('.reorg-top .desk-mode-strip [data-mode-key=\"freewrite\"]')", 'the Free Write tab'); await sleep(1800); return went && ev("!!document.querySelector('.mode-pagecol[data-zoom]')"); };
  const leave = async (how) => { await key(how, how === 'F9' ? 120 : 27); await sleep(2200); return ev(CARET); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','machina'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5');");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });

  let n = 0;
  for (const [theme, themeName] of THEMES) {
    // a fresh script for each look, so one round's words never reach the next
    const open = async () => {
      const id = `fc-${n += 1}`;
      await ev("location.hash = '#/'; true");
      await sleep(600);
      await ev(`(() => { const W = window; W.wrizoCreateJournalPage({ id: ${J(id)}, text: 'INT. MILL - NIGHT', pageType: 'script', origin: 'loose', source: 'page', createdAt: '2026-04-02T00:00:00.000Z' }); W.wrizoPatchEntry(${J(id)}, { script: ${J(docOf(id))} }); W.wrizoFlushNow(); return true; })()`);
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', 'drafting'); history.replaceState(null, '', '/?reorg=1#/page/${id}'); true`);
      await app.reload();
      await app.waitFor("document.querySelectorAll('.script-sheet .script-el').length >= 3 && !document.querySelector('.wz-splash')", { label: themeName, timeout: 30000 }).catch(() => {});
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1200);
      // press the action line, then walk the caret left with the arrows
      await press("document.querySelector('.script-el[data-doc-index=\"1\"]')", 'the action line');
      await sleep(600);
      for (let i = 0; i < 7; i += 1) await key('ArrowLeft', 37);
      await sleep(300);
      return ev(CARET);
    };
    const worn = async () => ev("document.documentElement.getAttribute('data-theme')");

    for (const [name, how] of [['K1', 'F9'], ['K2', 'Escape']]) {
      const from = await open();
      if (await worn() !== theme) { ok(`${themeName}: the page wears the theme it was set to`, false, J(await worn())); continue; }
      const went = await enter();
      const back = await leave(how);
      ok(`${name} [${themeName}]: nothing typed, left by ${how === 'F9' ? 'F9' : 'an Esc tap'}: the same line, the same place, focused`, went && !!from && from.at > 0 && from.at < from.len && !!back && !back.zoomed && back.line === from.line && back.at === from.at && back.focused, J({ went, from, back }));
    }
    {
      const from = await open();
      const went = await enter();
      await type(' on');
      await sleep(600);
      const back = await leave('F9');
      ok(`K3 [${themeName}]: words typed in Free Write: her caret stands after them`, went && !!from && !!back && !back.zoomed && back.line === from.line && back.len === from.len + 3 && back.at === back.len && back.focused, J({ went, from, back }));
    }
    {
      const from = await open();
      const went = await enter();
      await key('Enter', 13, { text: '\r' });
      await sleep(400);
      await type('go');
      await sleep(600);
      const back = await leave('F9');
      ok(`K4 [${themeName}]: a new line made in Free Write: her caret stands at its end`, went && !!from && !!back && !back.zoomed && back.line !== from.line && back.len >= 2 && back.at === back.len && back.focused, J({ went, from, back }));
    }
  }
}); } catch (e) { console.log('HARNESS ERROR', (e && e.stack) || e); ok('HARNESS ' + String((e && e.message) || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nSCRIPT-FREEWRITE-CARET-DEC4 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nSCRIPT-FREEWRITE-CARET-DEC4 VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nSCRIPT-FREEWRITE-CARET-DEC4 VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
