// GLITCH ON REAL IDLE (Fable, Dec 3, 4:56 pm, to FIX: "Is Glitch alive on main with the defaults ... Name the check that proves a beat fires after the idle time ... If no check proves it on a real build, write one").
// glitch-v3.mjs tells the idle clock how long she has been still (window.__f3IdleShift) and writes her settings by hand, so it would pass even if something in the app broke her stillness every few seconds.
// This one shifts nothing and forces nothing: the defaults a new writer has (no Ambiance saved, no Glitch, Distraction Free or Screen tears choice of ours), real flourish (WS_FLOURISH). She types,
// then sits still, and real seconds pass.
//   GI0  CONTROL: the page wears Flux, Draft is her tab, her words are on the page, nothing that stops Glitch is set, and the Glitch layer is mounted
//   GI1  no beat in her first 30 s of stillness
//   GI2  a beat comes by itself by 40 s (30 s, one 2.6 s step, and room)
//   GI3  a key takes it away, and none comes back in the next 5 s
// At 1366 and 2560. Run: node scripts/harness/glitch-idle-real.mjs (from apps/desktop; Actions)
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_FLOURISH: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 700) : ''}`); };
const J = (v) => JSON.stringify(v);
const TEXT = Array.from({ length: 8 }, (_, i) => `Paragraph ${i} keeps going along the river under the window of the quiet room.`).join(String.fromCharCode(10));

// her activity (the same events the glitch counts) and every covered word, each with its time
const WATCH = `(() => {
  window.__gi = { events: [], beats: [] };
  ['keydown', 'beforeinput', 'pointermove', 'pointerdown', 'wheel', 'scroll', 'selectionchange'].forEach((n) => document.addEventListener(n, () => window.__gi.events.push([n, performance.now()]), { capture: true, passive: true }));
  new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('flux3-idle-word')) window.__gi.beats.push(performance.now()); }); }).observe(document.body, { childList: true, subtree: true });
  return true;
})()`;
const SET = `(() => {
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch { return {}; } };
  const s = read('wrizo-writing-settings'), p = read('wrizo-reorg-prefs');
  const tab = document.querySelector('[data-mode-key="draft"]');
  const ed = document.querySelector('.forward-only-editor');
  return { theme: document.documentElement.getAttribute('data-theme'), draft: !!tab && tab.getAttribute('aria-selected') === 'true', words: ed ? ed.innerText.trim().split(/\\s+/).length : 0,
    df: document.documentElement.hasAttribute('data-distraction-free') || !!(p.distractionFree && p.distractionFree.on), reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    flicker: s.flicker !== false, tracker: s.themeTracker !== false, dial: localStorage.getItem('wrizo-ambiance-dial'), flourishOff: !!(p.flourishOff && p.flourishOff.flux), layer: !!document.querySelector('[data-flux3-idle]') };
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  for (const [w, h] of [[1366, 768], [2560, 1300]]) {
    const ID = `gir-${w}`;
    await app.emulateDpr(1, w, h);
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); true");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await ev(`window.wrizoCreateJournalPage(${J({ id: ID, text: TEXT, createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); localStorage.setItem('wrizo-mode-page-${ID}', 'drafting'); window.wrizoFlushNow(); history.replaceState(null, '', '/#/page/${ID}'); true`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.mode-page')", { label: 'the editor', timeout: 20000 });
    await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 }).catch(() => {});
    await sleep(2000);
    await ev("(() => { const ed = document.querySelector('.forward-only-editor'); ed.focus({ preventScroll: true }); const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); const g = getSelection(); g.removeAllRanges(); g.addRange(r); return true; })()");
    await ev(WATCH);
    await app.typeKeys(' and on it goes');   // her last keys: the stillness starts here
    const lastKey = await ev("Math.max(...window.__gi.events.filter((e) => e[0] === 'keydown').map((e) => e[1]))");
    const set = await ev(SET);
    ok(`GI0 [${w}] CONTROL: Flux, Draft, her words on the page, nothing that stops Glitch is set, and the Glitch layer is mounted`,
      set.theme === 'flux' && set.draft && set.words > 20 && !set.df && !set.reduced && set.flicker && set.tracker && set.dial === null && !set.flourishOff && set.layer, J(set));

    // she sits still: nothing is sent to the page, and real seconds pass
    let seen = { beats: [], events: [] };
    for (let i = 0; i < 45; i += 1) {
      await sleep(1000);
      seen = await ev('window.__gi');
      if (seen.beats.length) break;
    }
    const secs = (t) => Math.round((t - lastKey) / 100) / 10;
    const first = seen.beats.length ? secs(seen.beats[0]) : null;
    const after = seen.events.filter((e) => e[1] > lastKey + 1500).map((e) => [e[0], secs(e[1])]);   // anything that broke her stillness which she did not do
    ok(`GI1 [${w}] no beat in her first 30 s of stillness`, first === null || first >= 30, J({ first }));
    ok(`GI2 [${w}] a beat comes by itself by 40 s of stillness`, first !== null && first <= 40, J({ first, brokeHerStillness: after.slice(0, 8), count: after.length }));

    await app.typeKeys('x'); await sleep(100);
    const left = await ev("document.querySelectorAll('.flux3-idle-word').length");
    const n = await ev('window.__gi.beats.length');
    await sleep(5000);
    const n2 = await ev('window.__gi.beats.length');
    ok(`GI3 [${w}] a key takes the beat away and none comes back in the next 5 s`, first !== null && left === 0 && n2 === n, J({ left, before: n, after: n2 }));
  }
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nGLITCH-IDLE-REAL PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nGLITCH-IDLE-REAL VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nGLITCH-IDLE-REAL VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
