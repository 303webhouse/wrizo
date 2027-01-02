// #149 - FREE WRITE, SPRINT AND WIRE IN SHOW HER PAGE AND NOTHING ELSE (Nick, Nov 28, 10:26 am: "get rid of all modes, rails, and Front and Back menus in Machina and Arbor while in Free Write/Sprint modes. The only options on the screen
// should be the 'X' and new prompt icon in the corner and a simplified B-I-U menu that hovers over a selected group of text"; 10:28 am: "Yes, remove them in Flux too"). All three themes, on the real defaults, 1366 x 768. Real keys, a real mouse.
//   R  at rest: no control is drawn or reachable by Tab; no mode tabs, rail, wordmark, search, page count or notice; the progress lane is not hidden
//   P  a pointer move brings exactly two controls, the X and the prompt button, in the lower right
//   K  Ctrl+/ opens nothing
//   F  a selected word: the B I U bar stands above it; Ctrl+B and the bar's I mark it; the words are stored whole
//   W  typing still lands at the end, and hides the X at once
//   Q  the prompt button gives one writing prompt, which closes
//   E  Esc leaves to Draft, where the tabs and the rail are back (the control for the readers), and the held notice then stands
//   NARROW  the same at 900 wide (Machina): no tabs, the X on a move
// Run: node scripts/harness/write-quiet.mjs (from apps/desktop; Actions or the box).
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 900) : ''}`); };
const J = (v) => JSON.stringify(v);
const TEXT = 'The tunnel waits for her words. The lamp is warm and the river is loud tonight.';

const SEEN_EL = `(e) => { if (!e) return null; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.05) return null; }
  const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null; }`;
// every control outside her words: the ones Tab can reach, and the ones drawn
const CONTROLS = `(() => { const seen = ${SEEN_EL}; const name = (e) => (String(e.getAttribute('class') || e.tagName).split(' ')[0] + ':' + (e.getAttribute('aria-label') || e.textContent || '').trim()).slice(0, 40);
  const all = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="tab"], [tabindex]')].filter((e) => !e.closest('.forward-only-editor') && !e.matches('.forward-only-editor'));
  const reach = all.filter((e) => e.tabIndex >= 0 && !e.disabled && !e.closest('[inert]') && e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
  return { reach: reach.map(name), drawn: all.filter((e) => seen(e)).map(name) }; })()`;
const GONE = ['.desk-mode-tab', '.machina2-nameplate-mark', '.reorg-top', '.desk-frame-strip', '.reorg-search-door', '.wz-pagecount', '.brand-mark', '.chrome-handle', '.gh-corner-glyph', '.wz-sliver-grip', '.wz-tutor-grip', '[data-mode-notice]', '.wz-glitch-switch'];

const THEMES = [['plateau', 'Arbor'], ['machina', 'Machina'], ['flux', 'Flux']];

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const seen = (sel) => ev(`(() => { const seen = ${SEEN_EL}; for (const e of document.querySelectorAll(${J(sel)})) { const b = seen(e); if (b) return b; } return null; })()`);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const controls = () => ev(CONTROLS);
  const gone = async () => { const out = []; for (const s of GONE) if (await seen(s)) out.push(s); return out; };
  const stored = async (id) => { await sleep(2500); return ev(`(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === '${id}'); return e ? e.text : null; })()`); };
  const move = async (x, y) => { await app.mouseMove(x, y); await app.mouseMove(x + 6, y + 4); await sleep(450); };
  const chord = async (key, code, vk, mods = 2) => { await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk, modifiers: mods }); await sleep(400); };
  const wordBox = (w) => ev(`(() => { const ed = document.querySelector('.forward-only-editor'); const t = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT); let found = null;
    for (let n = t.nextNode(); n; n = t.nextNode()) { const i = n.data.lastIndexOf(${J(w)}); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + ${w.length}); const b = r.getBoundingClientRect(); if (b.width > 0) found = [b.left, b.top, b.right, b.bottom]; } } return found; })()`);
  const held = (x, y) => app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1, pointerType: 'mouse' });
  const drag = async (w) => { const b = await wordBox(w); if (!b) return false; const y = (b[1] + b[3]) / 2; await app.mouseMove(b[0] + 1, y); await app.mouseDown(b[0] + 1, y); await held((b[0] + b[2]) / 2, y); await held(b[2] - 1, y); await app.mouseUp(b[2] - 1, y); await sleep(300); return true; };
  const press = async (sel) => { const b = await seen(sel); if (!b) return false; const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(450); return true; };
  const caretEnd = () => ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");

  const open = async (theme, id, w = 1366, h = 768) => {
    await app.emulateDpr(1, w, h);
    await ev("location.hash = '#/'; true"); await sleep(300);
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','${theme}'); localStorage.setItem('wrizo-writing-settings', JSON.stringify({ instrumentsOn: true, progress: 'words', themeTracker: true })); localStorage.setItem('wrizo-writing-goal-lines', JSON.stringify({ n: 500, unit: 'words' })); true`);
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${id}', 'journal'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${id}'); true`);
    await app.reload();
    await soft("!!document.querySelector('.forward-only-editor')", 20000);
    await soft("!document.querySelector('.wz-splash')");
    await sleep(4000);
  };

  // (FIX, Jan 1: Free Write's microphone stands with the X now, so this machine's own speech engine must not decide what is drawn: a stand-in that has its pack, as in dictate-live. A runner's Chrome says the pack is coming down, and that is said on the Page.)
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "window.SpeechRecognition = class { start() {} stop() {} abort() {} }; window.SpeechRecognition.available = async () => 'available'; window.webkitSpeechRecognition = window.SpeechRecognition;" });
  await app.goto('/');
  for (const [theme, T] of THEMES) {
    const id = `wq-${theme}`;
    await open(theme, id);
    await caretEnd();
    await app.typeKeys(' Keep the word oak.');
    await sleep(900);
    const rest = await controls();
    const restGone = await gone();
    const meter = await ev("(() => { const m = document.querySelector('.desk-frame-meter'); return m ? getComputedStyle(m).visibility : 'none'; })()");
    ok(`${T} R at rest no control is drawn or reachable by Tab, and none of the old chrome stands`, rest.reach.length === 0 && rest.drawn.length === 0 && restGone.length === 0, J({ reach: rest.reach, drawn: rest.drawn, gone: restGone }));
    if (theme !== 'flux') ok(`${T} R her progress lane is not hidden`, meter !== 'hidden', J({ meter }));

    await move(600, 200);
    const moved = await controls();
    const x = await seen('[data-flux3-leave]'), p = await seen('[data-flux3-prompt]');
    // SUCCESSOR (FIX, Jan 1: Nick, 1:32 pm: the microphone comes and goes with them, third from the corner). The old line:
    //> ok(`${T} P a pointer move brings exactly the X and the prompt button, lower right`, moved.drawn.length === 2 && !!x && !!p && x[2] > 1366 - 60 && x[3] > 768 - 60 && p[2] <= x[0] + 2 && (await gone()).length === 0, J({ drawn: moved.drawn, x, p }));
    const mic = await seen('[data-dictate-button]');
    ok(`${T} P a pointer move brings exactly the X, the prompt button and the microphone, lower right`, moved.drawn.length === 3 && !!x && !!p && !!mic && mic[2] <= p[0] + 2 && x[2] > 1366 - 60 && x[3] > 768 - 60 && p[2] <= x[0] + 2 && (await gone()).length === 0, J({ drawn: moved.drawn, x, p, mic }));

    // Fable, Nov 28, 1:13 pm: Machina's orange is for positions, completions, Publish and the mark; hover and focus on these buttons wear its steel #7FA0BC
    if (theme === 'machina' && x) {
      await app.mouseMove((x[0] + x[2]) / 2, (x[1] + x[3]) / 2); await sleep(500);
      const ink = await ev("getComputedStyle(document.querySelector('[data-flux3-leave]')).color");
      ok('Machina P the X under the pointer is steel, not orange', ink === 'rgb(127, 160, 188)', J({ ink }));
    }

    await caretEnd();
    await chord('/', 'Slash', 191);
    ok(`${T} K Ctrl+/ opens nothing`, (await ev("!!document.querySelector('.wz-sliver[data-open=\"true\"], .wz-tutor-panel[data-open=\"true\"]')")) === false);

    const before = await stored(id);
    const got = await drag('oak');
    const sel = await ev('String(getSelection())');
    const bar = await seen('[data-flux-selbar]');
    const wb = await wordBox('oak');
    ok(`${T} F a selected word shows the B I U bar above it, inside the window`, got && sel === 'oak' && !!bar && !!wb && bar[3] <= wb[1] + 1 && bar[0] >= 0 && bar[2] <= 1366, J({ sel, bar, wb }));
    await chord('b', 'KeyB', 66);
    const bold = await stored(id);
    const pressedI = await press('[data-flux-selbar] [data-format="italic"]');
    const both = await stored(id);
    ok(`${T} F Ctrl+B and the bar's I mark the selected word and lose nothing`, !!bold && bold === before.replace('oak', '**oak**') && pressedI && !!both && both !== bold && both.replace(/[*_+~]/g, '') === before.replace(/[*_+~]/g, ''), J({ before, bold, both }));
    await ev('getSelection().removeAllRanges(); true'); await sleep(300);

    await move(700, 300);
    await caretEnd();
    await app.typeKeys(' end');
    await sleep(400);
    const typedX = await seen('[data-flux3-leave]');
    const typed = await stored(id);
    ok(`${T} W typing lands at the end and hides the X`, typedX === null && !!typed && typed.startsWith(both || '#') && typed.endsWith(' end'), J({ typedX, typed }));

    await move(700, 300);
    const pressedP = await press('[data-flux3-prompt]');
    await soft("(document.querySelector('[data-flux3-prompt-card] [data-prompt-text]')?.textContent || '').trim().length > 8", 20000);
    const card = await ev("(() => (document.querySelector('[data-flux3-prompt-card] [data-prompt-text]')?.textContent || '').trim())()");
    const cardBox = await seen('[data-flux3-prompt-card]');
    await press('[data-flux3-prompt-card] [data-prompt-close]');
    ok(`${T} Q the prompt button gives one writing prompt, which closes`, pressedP && card.length > 8 && !!cardBox && cardBox[2] <= 1366 && cardBox[3] <= 768 && (await seen('[data-flux3-prompt-card]')) === null && (await stored(id)) === typed, J({ card, cardBox }));

    await caretEnd();
    await chord('Escape', 'Escape', 27, 0);
    await sleep(2500);
    const note = await soft("!!document.querySelector('[data-mode-notice]')", 2000);
    await move(600, 300);
    const out = await controls();
    const attr = await ev("document.documentElement.hasAttribute('data-wz-write') || document.documentElement.hasAttribute('data-flux3-jacked')");
    ok(`${T} E Esc leaves to Draft: the tabs and the rail are back`, attr === false && !!(await seen('.desk-mode-tab')) && !!(await seen('.desk-frame-strip')) && out.reach.length > 3, J({ attr, reach: out.reach.length }));
    ok(`${T} E the "on" notice, held while she wrote, stands in Draft`, note === true, J({ note }));
  }

  await open('machina', 'wq-narrow', 900, 768);
  const narrow = await controls();
  const narrowTabs = await seen('.mode-tab, .desk-mode-tab, .mode-switcher button');
  await move(400, 300);
  const nx = await seen('[data-flux3-leave]');
  ok('NARROW at 900 wide: no tabs and no control at rest, the X on a move', narrow.reach.length === 0 && narrowTabs === null && !!nx, J({ reach: narrow.reach, narrowTabs, nx }));
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWRITE-QUIET PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWRITE-QUIET VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWRITE-QUIET VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
