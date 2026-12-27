// PRESETS-B: THE PRESET WIZARD WITHOUT A MOUSE (TRUST's walk, Dec 24; Fable, 8:35 pm: "Escape in every look; the focus goes to the next question after a pick"). Arbor, Flux, Machina and Nomad; a Board
// seeded through the app's seams; real keys.
//   K [look]  a preset picked by Enter: the focus is on the question's first answer; an answer with a note: the focus is on Continue; Escape shuts the wizard with nothing dealt
//   B         Back from the first question: the focus is on the preset she came from
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/deck-keys-dec24-live.mjs
import path from 'node:path';

process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');
const J = JSON.stringify;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WANT = 5;
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 700)}]`}`); };
const AT = '2026-04-01T00:00:00.000Z';
// SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: a Board's Presets is New's own Every Preset now (Fable, Dec 25, 7:49 am); a preset's questions are still the wizard's). As it stood:
//> const CARD = '.wz-bp-card[data-deck-id="feature-screenplay"]';
const CARD = '[data-new-window] [data-deck-id="feature-screenplay"]';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const wait = async (js, ms = 8000) => { try { await app.waitFor(js, { label: js.slice(0, 60), timeout: ms }); return true; } catch { return false; } };
  const press = async (sel, pause = 700) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */
    const p = await ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
    if (!p) return false;
    await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); await sleep(pause);
    return true;
  };
  const key = async (name, code, vk, text) => {
    await app.cdp('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', key: name, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, ...(text ? { text, unmodifiedText: text } : {}) });
    await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    await sleep(500);
  };
  const enter = () => key('Enter', 'Enter', 13, '\r');
  const escape = () => key('Escape', 'Escape', 27);
  const focusOn = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return false; e.focus(); return document.activeElement === e; })()`);
  // SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: a Board's Presets is New's own Every Preset now (Fable, Dec 25, 7:49 am); a preset's questions are still the wizard's). As it stood:
  //> const held = () => ev("(() => { const a = document.activeElement; return a ? { cls: a.className, option: a.getAttribute('data-option-id'), deck: a.getAttribute('data-deck-id'), inside: !!a.closest('.deck-wizard-dialog') } : null; })()");
  //> const up = () => ev("!!document.querySelector('.deck-wizard-dialog')");
  const held = () => ev("(() => { const a = document.activeElement; return a ? { cls: a.className, option: a.getAttribute('data-option-id'), deck: a.getAttribute('data-deck-id'), inside: !!a.closest('.deck-wizard-dialog'), inNew: !!a.closest('[data-new-window]') } : null; })()");
  const up = () => ev("!!document.querySelector('.deck-wizard-dialog, [data-new-window]')");
  const boxesOf = () => ev("(() => { window.wrizoFlushNow(); return (JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((e) => e.id === 'keys')?.boxes || []).length; })()");

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); null");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!window.wrizoTheme", { label: 'the seams', timeout: 20000 });
  await ev(`(() => { window.wrizoCreateJournalPage({ id: 'keys', text: 'Keys', pageType: 'board', boxes: [], createdAt: '${AT}', source: 'page', origin: 'loose' }); window.wrizoFlushNow(); return null; })()`);
  const open = async (theme) => {
    const at = `${theme === 'nomad' ? '/?nomad=1' : '/'}#/page/keys`;
    if (theme === 'nomad') { await ev(`history.replaceState(null, '', '${at}'); null`); await app.reload(); await wait('!!window.wrizoTheme', 20000); }
    await ev(`window.wrizoTheme.set('${theme}'); history.replaceState(null, '', '${at}'); null`);
    await app.reload();
    await wait("!!document.querySelector('.wz-sliver-grip') && !!document.querySelector('.board-canvas')", 20000);
    await wait("!document.querySelector('.wz-splash')", 15000);
    await sleep(700);
    // SUPERSEDED (PRESETS-B, Dec 25: a Board with squares on its edges has its Presets on the preset square; where none is drawn, the lines as they stood). As they stood:
    //> const from = await ev("[...document.querySelectorAll('.wz-sliver-grip')].some((e) => e.getBoundingClientRect().width > 0) ? '.wz-sliver-grip' : \".nomad-door[data-side='left']\"");
    //> if (from !== '.wz-sliver-grip') await wait(`!!document.querySelector(${J(from)})`, 6000);
    //> if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(from, 900);
    //> await ev("(() => { const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-keys-door', ''); return !!b; })()");
    //> await press('[data-keys-door]', 900);
    if (await ev("!!document.querySelector('[data-board-edge=preset]')")) await press('[data-board-edge="preset"]', 900);
    else {
      const from = await ev("[...document.querySelectorAll('.wz-sliver-grip')].some((e) => e.getBoundingClientRect().width > 0) ? '.wz-sliver-grip' : \".nomad-door[data-side='left']\"");
      if (from !== '.wz-sliver-grip') await wait(`!!document.querySelector(${J(from)})`, 6000);
      if (!(await ev("document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true'"))) await press(from, 900);
      await ev("(() => { const b = [...document.querySelectorAll('.wz-sliver .wz-sliver-item-btn')].find((x) => /From a (Preset|deck)/i.test(x.textContent || '')); if (b) b.setAttribute('data-keys-door', ''); return !!b; })()");
      await press('[data-keys-door]', 900);
    }
    // SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: New's view has no doors, the families stand open). As it stood:
    //> if (!(await ev(`!!document.querySelector(${J(CARD)})`))) await press('.deck-wizard-dialog [data-door="script"]', 700);
    return (await up()) && (await ev(`!!document.querySelector(${J(CARD)})`));
  };

  for (const theme of ['plateau', 'flux', 'machina', 'nomad']) {
    const there = await open(theme);
    const onCard = await focusOn(CARD);
    await enter();
    const first = await held();
    await focusOn('.deck-wizard-option-btn[data-option-id="pilot"]');
    await enter();
    const noted = await held();
    // SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: a Board's Presets is New's own Every Preset now (Fable, Dec 25, 7:49 am); a preset's questions are still the wizard's). As it stood:
    //> await escape();
    //> const gone = !(await up()), dealt = await boxesOf();
    await escape();
    // one Escape leaves the question; New's window, if it stands there again, takes the next
    if (await ev("!!document.querySelector('[data-new-window]') && !document.querySelector('.deck-wizard-dialog')")) await escape();
    const gone = !(await up()), dealt = await boxesOf();
    ok(`K [${theme}] picked by Enter the focus is on the question, then on its note's Continue; Escape shuts it with nothing dealt`,
      there && onCard && first?.inside && /deck-wizard-option-btn/.test(first.cls) && first.option === 'feature' && /deck-wizard-continue/.test(noted?.cls || '') && gone && dealt === 0, { there, onCard, first, noted, gone, dealt });
    if (!gone) await press('.deck-wizard-dialog .deck-wizard-close', 500);
  }

  await open('machina');
  await focusOn(CARD); await enter();
  await focusOn('.deck-wizard-back'); await enter();
  const back = await held();
  // SUPERSEDED (MOBILE-B, Dec 26, PRESETS-B's board-every: Back is New's window now). As it stood:
  //> ok('B Back from the first question puts the focus on the preset she came from', back?.inside && back.deck === 'feature-screenplay', back);
  ok('B Back from the first question puts the focus on the preset she came from', back?.inNew && back.deck === 'feature-screenplay', back);
  await escape(); await escape();

  const good = checks.filter((c) => c.pass).length;
  console.log(good === WANT && checks.length === WANT ? `\nDECK-KEYS-DEC24-LIVE VERIFY: PASS (${good} checks)` : `\nDECK-KEYS-DEC24-LIVE VERIFY: FAIL - ${checks.length - good}/${checks.length} failed (${checks.length} of ${WANT} ran)`);
}, process.env.WR_DIST ? { dist: path.resolve(process.env.WR_DIST) } : undefined);
