// THE FIRST-TIME INTAKE, STAGE 2: THE STOP AT WORD 100 (FIX; Nick's rulings of Dec 5, intake build brief rows 2 and 3; Fable, Dec 5, 6:10 pm: "nothing after word 100 lands by any road").
// THE REAL APP, signed out, ?intake=1, 1366 x 768, Arbor's day room. Words are real key events, dictation is Input.insertText, composition is the browser's own IME input, paste is a trusted Ctrl+V.
//
//   H1  paste does nothing on this screen, her own copied words too: Ctrl+V and a paste event leave the Page as it was
//   H2  word 100 begun: the count reads 100, she can still finish the word, no notice and no brass yet
//   H3  the full stop after word 100 lands and is the last key: letters, space, Enter, Backspace, dictation, composition and paste all change nothing, and nothing is struck
//   H4  the rhizome turns brass at that key, and not before
//   H5  the notice appears about 1.2 s after it: its three lines; the button does not hold the keyboard when it appears, and does about 1.5 s later
//   H6  dictation that passes word 100 is cut at word 100: nothing after it lands
//   H7  nothing of hers is saved
//   H8  the stop's brass pulse and notice pass the flash guard (scripts/lib/flash-guard.mjs), by night and by day; H8c the guard itself catches a screen that blinks
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/intake-halt.mjs
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';   // signed out, as a newcomer is
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');
const { flashGuard } = await import('../lib/flash-guard.mjs');

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ED = '.wz-intake .forward-only-editor';
const BANK = 'the morning light came in low across table and she began to write about river that ran behind her first house'.split(' ');
const words = (n) => Array.from({ length: n }, (_, i) => BANK[i % BANK.length]).join(' ');

const STATE = `(() => {
  const ed = document.querySelector('${ED}'), field = document.querySelector('.wz-rhizome-field'), note = document.querySelector('.wz-intake-notice');
  let text = null, struck = 0;
  if (ed) { struck = ed.querySelectorAll('.fo-struck').length; const c = ed.cloneNode(true); c.querySelectorAll('.fo-struck, .md-eof-guard').forEach((e) => e.remove()); text = c.textContent.replace(/\\u200b/g, ''); }
  return { text, struck, count: document.querySelector('.wz-intake-count')?.textContent ?? null, flash: field ? field.dataset.flash ?? null : null,
    notice: note ? note.textContent : null, pickFocused: !!document.activeElement?.classList?.contains('wz-intake-pick') };
})()`;
const SAVED = `(() => ({ pages: JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').length, goal: localStorage.getItem('wrizo-writing-goal-lines'), theme: localStorage.getItem('wrizo-theme') }))()`;
// when the halting key went down, when the notice appeared (and whether its button already held the keyboard), when the button took it
const WATCH = `(() => { window.__halt = { key: null, notice: null, early: null, focus: null, flash: null };
  if (window.__haltOn) return true; window.__haltOn = true;
  window.addEventListener('keydown', () => { if (window.__halt.notice === null) window.__halt.key = performance.now(); }, true);
  document.addEventListener('focusin', (e) => { if (e.target.classList?.contains('wz-intake-pick') && window.__halt.focus === null) window.__halt.focus = performance.now(); });
  new MutationObserver(() => {
    if (window.__halt.notice === null && document.querySelector('.wz-intake-notice')) { window.__halt.notice = performance.now(); window.__halt.early = !!document.activeElement?.classList?.contains('wz-intake-pick'); }
    const f = document.querySelector('.wz-rhizome-field'); if (window.__halt.flash === null && f && f.dataset.flash === 'true') window.__halt.flash = performance.now();
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-flash'] });
  return true; })()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (p) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...p }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); };
  const CMD = (k, code, vk, cmd) => ({ key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: 2, commands: [cmd] });
  const copyAll = async () => {
    await ev("(() => { window.__cp = ''; if (!window.__cpOn) { window.__cpOn = true; window.addEventListener('copy', (e) => { window.__cp = e.clipboardData ? e.clipboardData.getData('text/plain') : ''; }); } return true; })()");
    await press(CMD('a', 'KeyA', 65, 'selectAll'));
    await press(CMD('c', 'KeyC', 67, 'copy'));
    await sleep(300);
    return ev('window.__cp');
  };
  const pasteKey = () => press(CMD('v', 'KeyV', 86, 'paste'));
  const pasteEvent = () => ev(`(() => { const ed = document.querySelector('${ED}'); if (!ed) return false; const dt = new DataTransfer(); dt.setData('text/plain', window.__cp || 'copied'); ed.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); return true; })()`);
  const open = async (room = 'day') => {
    // SUPERSEDED (Dec 6, FIX stage 3: the screen keeps her words as the page is left, so storage is cleared OFF the screen), kept verbatim: the line below began with localStorage.clear() while the screen was mounted
    await ev("location.hash = '#/'; null"); await sleep(1200);
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=" + room + "#/intake'); null");
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft(`!!document.querySelector('${ED}')`, 25000);
    await sleep(1200);
    await ev(`document.querySelector('${ED}')?.focus(); null`);
  };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');

  await open();
  await app.typeKeys('copy these words ');
  await sleep(500);
  const own = await copyAll();
  const before1 = await ev(STATE);
  await ev(`(() => { const ed = document.querySelector('${ED}'); if (!ed) return null; ed.focus(); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  await pasteKey();
  await sleep(500);
  await pasteEvent();
  await sleep(700);
  const after1 = await ev(STATE);
  ok('H1 paste does nothing here, her own copied words too (Ctrl+V and a paste event)', !!own && own.includes('copy these words') && before1.text === 'copy these words ' && after1.text === before1.text, { own, before: before1.text, after: after1.text });

  await open();
  const start = await ev(SAVED);
  await ev(WATCH);
  await app.typeKeys(`${words(99)} riv`);
  await sleep(900);
  const h2 = await ev(STATE);
  await app.typeKeys('er');
  await sleep(900);
  const h2b = await ev(STATE);
  ok('H2 word 100 begun: the count reads 100, she finishes the word; no notice and no brass yet', h2.count === '100 of 100 words' && h2b.text === `${words(99)} river` && h2b.notice === null && h2b.flash !== 'true', { count: h2.count, tail: h2b.text?.slice(-30), notice: h2b.notice, flash: h2b.flash });

  await app.typeKeys('.');
  await sleep(350);
  const atStop = await ev(STATE);
  const halted = atStop.text;
  await app.typeKeys(' more words');
  await app.key('Enter');
  await app.key('Backspace');
  await app.key('Backspace');
  await app.type('dictated words');
  await app.ime('Z');
  await pasteKey();
  await pasteEvent();
  await sleep(700);
  const h3 = await ev(STATE);
  ok('H3 the full stop lands and is the last key: letters, space, Enter, Backspace, dictation, composition and paste change nothing, nothing struck, the count stays', halted === `${words(99)} river.` && h3.text === halted && h3.struck === 0 && h3.count === '100 of 100 words', { halted: halted?.slice(-20), after: h3.text?.slice(-40), struck: h3.struck, count: h3.count });

  await soft("!!document.querySelector('.wz-intake-notice')", 8000);
  await sleep(2600);
  const t = await ev('window.__halt');
  const h5 = await ev(STATE);
  ok('H4 the rhizome turns brass at that key, and not before', atStop.flash === 'true' && t.flash !== null && t.key !== null, { flashAtStop: atStop.flash, t });
  const toNotice = t.notice !== null && t.flash !== null ? Math.round(t.notice - t.flash) : null;
  const toFocus = t.focus !== null && t.notice !== null ? Math.round(t.focus - t.notice) : null;
  ok('H5 the notice comes about 1.2 s after: its three lines; its button takes the keyboard about 1.5 s later, not on arrival',
    !!h5.notice && h5.notice.includes('Unlocked the Machina theme') && h5.notice.includes('Your first 100 words are done, and kept.') && h5.notice.includes('Pick Your Theme ›')
    && toNotice !== null && toNotice >= 900 && toNotice <= 2400 && t.early === false && toFocus !== null && toFocus >= 1200 && toFocus <= 2600 && h5.pickFocused,
    { notice: h5.notice, toNotice, toFocus, early: t.early, focused: h5.pickFocused });

  await open();
  await app.typeKeys(`${words(98)} `);
  await sleep(500);
  await app.type('nine ten eleven twelve');
  await sleep(1200);
  const h6 = await ev(STATE);
  await app.type(' thirteen');
  await app.key('Backspace');
  await sleep(700);
  const h6b = await ev(STATE);
  ok('H6 dictation that passes word 100 is cut at word 100: nothing after it lands, then or later', h6.text === `${words(98)} nine ten ` && h6b.text === h6.text && h6b.struck === 0 && h6.count === '100 of 100 words', { tail: h6.text?.slice(-40), later: h6b.text?.slice(-40), count: h6.count });

  for (const room of ['night', 'day']) {
    await open(room);
    await app.typeKeys(`${words(99)} river`);
    await sleep(1500);
    const g = await flashGuard(app, { ms: 3200, during: () => app.typeKeys('.') });
    const there = await ev(STATE);
    ok(`H8 (${room}) the stop passes the flash guard: at most 3 turns of the light in any second (worst ${g.worst}, ${g.rate} pictures a second)`, g.pass && !!there.notice, { ...g, notice: !!there.notice });
  }
  await ev("(() => { const d = document.createElement('div'); d.id = 'fix-blink'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#000'; document.body.appendChild(d); let on = false; window.__blink = setInterval(() => { on = !on; d.style.background = on ? '#fff' : '#000'; }, 110); return true; })()");
  const blink = await flashGuard(app, { ms: 2600 });
  await ev("clearInterval(window.__blink); document.getElementById('fix-blink')?.remove(); null");
  ok('H8c the guard catches a blinking screen', blink.pass === false && blink.worst > 3, blink);

  const end = await ev(SAVED);
  ok('H7 nothing of hers is saved: no Page, no goal, no theme', !!h6.text && end.pages === 0 && end.goal === null && end.theme === null && start.pages === 0, { start, end });
});

let bad = 0;
for (const c of checks) { console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 600)}`}`); if (!c.pass) bad += 1; }
console.log(bad ? `\nINTAKE-HALT VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nINTAKE-HALT VERIFY: PASS (${checks.length} checks)`);
process.exit(bad || !checks.length ? 1 : 0);
