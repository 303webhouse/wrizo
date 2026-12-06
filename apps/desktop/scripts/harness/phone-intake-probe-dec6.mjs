// PROBE (MOBILE-B, Dec 6): FIX's first-time intake on a PHONE at 390 x 844, by touch. Fable, Dec 5, 6:10 pm: "At `/` the intake is the same at every width; you and FIX try it at a phone's width with touch,
// and only if it cannot work there does a phone at `/` show your line and Sign In." This file measures; it changes nothing and is never merged (it exits 1 on purpose, so Actions prints every line).
//
// THE REAL APP, signed out, ?intake=1, 390 x 844 at 3x, mobile, touch emulation. Taps are touch events at the middle of the control.
//   road: the front door at `/` -> tap Write -> the 100-word screen -> type 100 words (hardware keys: the soft keyboard and dictation are NOT reproduced here) -> the stop and its notice -> tap its button -> what `/` shows next.
//   at each stop: the viewport, any sideways scroll, every control's box (a touch target under 44 px is flagged), whatever sticks out past the right or the bottom edge.
//   then the same screen with the viewport cut to 390 x 508, which is about what is left above a soft keyboard.
//
// Run: node apps/desktop/scripts/harness/phone-intake-probe-dec6.mjs   (Actions)
process.env.WS_REORG = '1';
process.env.WS_ANON = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const out = [];
const say = (name, v) => { out.push(name); console.log(`PROBE ${name}${v === undefined ? '' : ' ' + (typeof v === 'string' ? v : JSON.stringify(v))}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ED = '.wz-intake .forward-only-editor';
const BANK = 'the morning light came in low across table and she began to write about river that ran behind her first house'.split(' ');
const words = (n) => Array.from({ length: n }, (_, i) => BANK[i % BANK.length]).join(' ');

const SURVEY = `(() => {
  const vw = innerWidth, vh = innerHeight, vv = window.visualViewport ? { w: Math.round(visualViewport.width), h: Math.round(visualViewport.height), scale: visualViewport.scale } : null;
  const r = (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const vis = (e) => { const s = getComputedStyle(e); const b = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0; };
  const press = [...document.querySelectorAll('a, button, input, select, textarea, [role=button], [contenteditable=true]')].filter(vis).map((e) => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 40), text: (e.innerText || e.getAttribute('aria-label') || e.placeholder || '').trim().slice(0, 40), ...r(e) }));
  const small = press.filter((p) => p.h < 44 || p.w < 44).map((p) => p.text + ' ' + p.w + 'x' + p.h);
  const off = [...document.querySelectorAll('body *')].filter((e) => vis(e) && !e.closest('svg') && (r(e).x + r(e).w > vw + 1 || r(e).x < -1)).slice(0, 8).map((e) => e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 30) + ' ' + JSON.stringify(r(e)));
  const below = [...document.querySelectorAll('button, a, input')].filter((e) => vis(e) && r(e).y + r(e).h > vh + 1).map((e) => (e.innerText || e.className).trim().slice(0, 30) + ' bottom=' + (r(e).y + r(e).h));
  const ed = document.querySelector('${ED}');
  const act = document.activeElement;
  return { hash: location.hash, vw, vh, vv, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight, bodyScrolls: document.documentElement.scrollHeight > vh + 1,
    editor: ed ? r(ed) : null, active: act ? act.tagName.toLowerCase() + '.' + String(act.className).slice(0, 40) : null,
    count: document.querySelector('.wz-intake-count')?.textContent ?? null, notice: document.querySelector('.wz-intake-notice')?.textContent ?? null,
    head: document.querySelector('.wz-intake-head') ? r(document.querySelector('.wz-intake-head')) : null,
    field: document.querySelector('.wz-rhizome-field') ? r(document.querySelector('.wz-rhizome-field')) : null,
    press, small, off, belowFold: below, text: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 260) };
})()`;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const phone = (h = 844) => app.cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 3, mobile: true });
  const tapAt = async (x, y) => {
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await sleep(60);
    await app.cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const tapSel = async (sel, nth = 0) => {
    const b = await ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})][${nth}]; if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`);
    if (!b) return null;
    await tapAt(b.x, b.y); return b;
  };
  const tapText = async (re) => {
    const b = await ev(`(() => { const e = [...document.querySelectorAll('button, a, [role=button]')].find((x) => ${re}.test((x.innerText || x.getAttribute('aria-label') || '').trim())); if (!e) return null; const r = e.getBoundingClientRect(); return { text: e.innerText.trim(), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`);
    if (!b) return null;
    await tapAt(b.x, b.y); return b;
  };

  await phone(); await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-intake','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); true");
  await app.reload();
  await soft("!document.querySelector('.wz-splash')", 25000);
  say('0 doors on screen', await soft("(() => { const e = document.querySelector('.wz-arrival-write'); if (!e) return false; const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility === 'visible' && parseFloat(s.opacity) > 0.95 && b.width > 0; })()", 40000));
  await sleep(1500);

  // 1. the front door at `/`
  const front = await ev(SURVEY);
  say('1 front door', { dress: await ev("document.documentElement.getAttribute('data-dress')"), ...front });

  // 2. tap Write
  const w = await tapText('/^(start writing|write)$/i');
  say('2 tapped', w);
  const got = await soft(`!!document.querySelector('${ED}')`, 8000);
  await sleep(900);
  const s1 = await ev(SURVEY);
  say('3 the 100-word screen at 390x844', { reached: got, ...s1 });

  // is the editor ready to type without a second tap? (a soft keyboard opens only from a tap or a focus after one)
  await tapSel(ED);
  await sleep(300);
  say('3b after a tap in the editor', { active: await ev("(() => { const a = document.activeElement; return a ? a.tagName.toLowerCase() + '.' + String(a.className).slice(0, 40) : null; })()") });

  // 3. the same screen with a soft keyboard's share of the height gone
  await phone(508); await sleep(700);
  say('4 the screen at 390x508 (a keyboard up)', await ev(SURVEY));
  // where is the line she writes on?
  say('4b caret and editor box', await ev(`(() => { const ed = document.querySelector('${ED}'); const s = getSelection(); let c = null; if (s && s.rangeCount) { const b = s.getRangeAt(0).getBoundingClientRect(); c = { x: Math.round(b.left), y: Math.round(b.top), h: Math.round(b.height) }; } const r = ed ? ed.getBoundingClientRect() : null; return { caret: c, editor: r ? { y: Math.round(r.top), bottom: Math.round(r.bottom) } : null, vh: innerHeight }; })()`));

  // 4. write to word 100 with hardware keys
  await ev(`document.querySelector('${ED}')?.focus(); null`);
  await app.typeKeys(words(60) + ' ');
  await sleep(400);
  const mid = await ev(SURVEY);
  say('5 at about 60 words, keyboard up', { count: mid.count, editor: mid.editor, field: mid.field, caretVisible: await ev(`(() => { const s = getSelection(); if (!s || !s.rangeCount) return null; const b = s.getRangeAt(0).getBoundingClientRect(); return { y: Math.round(b.top), within: b.bottom <= innerHeight && b.top >= 0 }; })()`) });
  await app.typeKeys(words(110).split(' ').slice(60).join(' ') + '.');
  await sleep(3600);
  await phone(); await sleep(500);
  const stop = await ev(SURVEY);
  say('6 the stop at word 100, full height', stop);

  // 5. tap the notice's button
  const pick = await tapSel('.wz-intake-pick');
  say('7 tapped the notice button', pick);
  await sleep(2500);
  const after = await ev(SURVEY);
  say('8 what is next', after);
  // anything else on that screen she must press? tap the first big thing
  const sub = await ev("[...document.querySelectorAll('button, a')].map((e) => (e.innerText || '').trim()).filter(Boolean).slice(0, 12)");
  say('8b controls on the next screen', sub);

  // THE CONTROL: the same screen at other widths, no touch, no phone emulation. Where does the writing surface get a box?
  await app.cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  for (const [w, h] of [[1366, 768], [1100, 800], [1099, 800], [820, 1180], [390, 844]]) {
    await app.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await ev("location.hash = '#/'; true"); await sleep(400);
    await ev("location.hash = '#/intake'; true"); await sleep(1800);
    const q = await ev(`(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }; return { hash: location.hash, editor: r('${ED}'), frame: r('.desk-frame'), field: r('.wz-rhizome-field'), vw: innerWidth }; })()`);
    say('9 control ' + w + 'x' + h, q);
  }
});

console.log('\nPHONE-INTAKE-PROBE-DEC6 VERIFY: FAIL - a probe, never a check (' + out.length + ' lines)');
process.exit(1);
