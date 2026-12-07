// PROBE, NEVER MERGE (FIX, Dec 7; Fable, 12:51 am item 4: "in Arbor, Free Write, by night, the page with the Bar showing reads work 4.5 / clock 22, with the instrument hidden ~9.7 / 9.8. Say whether that is real for her or a property of the measure, and what causes it").
// Free Write, goal 100, Arbor by night, seeded to 50 words, the Bar (progress style 'bar') in four arms, a fresh page for each, interleaved, round 0 discarded, 44 keys at 90 ms (scripts/lib/l-method.mjs's meter, extended):
//   B   the Bar showing (as VISUAL-B's control)           H   the instrument hidden (.desk-frame-instrument display:none)
//   BS  the Bar showing, every running animation/transition on the page cancelled before the keys   HS  hidden AND a do-nothing animation kept running (a 1 px transform, infinite)
// Per key: WORK (key's work), FRAME (that frame's own work), CLOCK1 (keydown -> the FIRST rAF after the input), CLOCK2 (keydown -> the SECOND rAF, the harness's own CLOCK), EVT (Event Timing: the keydown's own duration, to the next paint, 8 ms steps).
// Per arm, before typing: the page's running animations (what they are), and 120 idle frame gaps from a requestAnimationFrame chain, so the pacing of frames with nothing typed is read, not assumed.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const ROUNDS = Number(process.env.BF_ROUNDS || 5), KEYS = 44, GAP = 90;
const CYCLE = 'the morning light came in low across the table '.split('');
const words = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : 'n/a');
const ARMS = ['B', 'H', 'BS', 'HS'];
const acc = Object.fromEntries(ARMS.map((a) => [a, { work: [], frame: [], cost: [], c1: [], c2: [], evt: [], gaps: [], anims: [] }]));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1400, 900);
  const prep = async (arm, tag) => {
    const ID = `bf${arm}${tag}`;
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
    await ev(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: 'bar' })); window.wrizoSetWritingGoal(${J({ n: 100, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(50), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', 'journal'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await app.reload();
    await ev(`location.hash = '#/page/${ID}'; null`);
    await soft("!!document.querySelector('.forward-only-editor')", 25000); await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("typeof window.arbor2Clock === 'function'", 10000);
    await ev("window.arbor2Clock('23:00'); null"); await soft("document.documentElement.getAttribute('data-arbor2-room') === 'night'", 8000);
    if (arm === 'H' || arm === 'HS') await ev("(() => { const s = document.createElement('style'); s.textContent = '.desk-frame-instrument{ display:none !important; }'; document.head.appendChild(s); })(); null");
    if (arm === 'HS') await ev("(() => { const d = document.createElement('div'); d.id = 'bf-spin'; d.style.cssText = 'position:fixed;left:2px;top:2px;width:1px;height:1px;background:#000;opacity:.01;pointer-events:none;z-index:1'; document.body.appendChild(d); d.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(1px)' }], { duration: 1000, iterations: Infinity, direction: 'alternate' }); })(); null");
    await sleep(1500);
    const anims = await ev("(() => document.getAnimations().filter((a) => a.playState === 'running').map((a) => { const t = a.effect && a.effect.target; return (t ? (t.tagName + '.' + String(t.className && t.className.baseVal !== undefined ? t.className.baseVal : t.className).split(' ').join('.')) : '?') + ' ' + (a.animationName || a.transitionProperty || (a.constructor && a.constructor.name)); }))()");
    if (arm === 'BS') await ev("document.getAnimations().forEach((a) => { try { a.cancel(); } catch {} }); null");
    const gaps = await ev("new Promise((res) => { const g = []; let last = performance.now(), n = 0; const f = () => { const t = performance.now(); g.push(t - last); last = t; if (++n < 121) requestAnimationFrame(f); else res(g.slice(1)); }; requestAnimationFrame(f); })");
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
    return { anims, gaps, bar: await ev("!!document.querySelector('.desk-frame-instrument') && getComputedStyle(document.querySelector('.desk-frame-instrument')).display !== 'none'") };
  };
  const METER = `(() => { window.__ks = []; window.__evt = []; let cur = null; if (window.__bfOff) window.__bfOff();
    const kd = () => { const s0 = performance.now(); cur = { s0, work: null, frame: null, c1: null, c2: null }; window.__ks.push(cur); };
    const inp = () => { const k = cur; if (k && k.work === null) k.work = performance.now() - k.s0; };
    const bi = () => { const k = cur; if (!k || k.posted) return; k.posted = true; requestAnimationFrame(() => { const r = performance.now(); k.c1 = r - k.s0; const mc = new MessageChannel(); mc.port1.onmessage = () => { k.frame = performance.now() - r; mc.port1.close(); }; mc.port2.postMessage(0); requestAnimationFrame(() => { k.c2 = performance.now() - k.s0; }); }); };
    document.addEventListener('keydown', kd, true); document.addEventListener('beforeinput', bi, true); document.addEventListener('beforeinput', inp, false); document.addEventListener('input', inp, false);
    let po = null; try { po = new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'keydown') window.__evt.push(e.duration); }); po.observe({ type: 'event', durationThreshold: 16, buffered: false }); } catch {}
    window.__bfOff = () => { document.removeEventListener('keydown', kd, true); document.removeEventListener('beforeinput', bi, true); document.removeEventListener('beforeinput', inp, false); document.removeEventListener('input', inp, false); if (po) po.disconnect(); }; return true; })()`;
  let cursor = 0;
  const log = [];
  for (let round = 0; round <= ROUNDS; round += 1) {
    const order = round % 2 ? [...ARMS].reverse() : ARMS;
    for (const arm of order) {
      const st = await prep(arm, round);
      await ev(METER);
      for (let i = 0; i < KEYS; i += 1) { await app.typeKeys(CYCLE[cursor % CYCLE.length]); cursor += 1; await sleep(GAP); }
      await sleep(400);
      const ks = await ev('window.__ks.map((k) => ({ w: k.work, f: k.frame, c1: k.c1, c2: k.c2 }))');
      const evd = await ev('window.__evt.slice()');
      if (round === 0) { log.push(`warm-up ${arm}: bar showing ${st.bar}; keys ${ks.length}`); continue; }
      const a = acc[arm];
      for (const k of ks) if (k.w != null && k.f != null && k.c1 != null && k.c2 != null) { a.work.push(k.w); a.frame.push(k.f); a.cost.push(k.w + k.f); a.c1.push(k.c1); a.c2.push(k.c2); }
      a.evt.push(...evd); a.keys = (a.keys || 0) + ks.length; a.gaps.push(...st.gaps); a.anims.push(st.anims); a.barShown = st.bar;
    }
  }
  for (const l of log) console.log(l);
});

console.log('\n| arm | what | n | WORK med/p95 | WORK+FRAME med/p95 | CLOCK1 med/p95 | CLOCK2 med/p95 | idle frame gap med/p95 | keys with Event Timing >= 16 ms (n of keys) |');
console.log('|---|---|---|---|---|---|---|---|---|');
const WHAT = { B: 'Bar showing', H: 'instrument hidden', BS: 'Bar showing, animations cancelled', HS: 'hidden + a 1 px animation running' };
for (const arm of ARMS) {
  const a = acc[arm], m = (x) => `${f1(q(x, 0.5))} / ${f1(q(x, 0.95))}`;
  console.log(`| ${arm} | ${WHAT[arm]} (bar visible: ${a.barShown}) | ${a.work.length} | ${m(a.work)} | ${m(a.cost)} | ${m(a.c1)} | ${m(a.c2)} | ${m(a.gaps)} | ${a.evt.length} of ${a.keys || 0} |`);
}
console.log('\nRUNNING ANIMATIONS per arm (first page of each arm, then the number of distinct sets):');
for (const arm of ARMS) { const sets = [...new Set(acc[arm].anims.map((x) => JSON.stringify([...new Set(x)].sort())))]; console.log(`${arm}: ${acc[arm].anims[0] ? acc[arm].anims[0].length : 0} running; ${sets.length} distinct set(s): ${sets.join(' || ').slice(0, 600)}`); }
console.log(`\nZZ-BAR-FRAME-DEC7 DONE - ${ARMS.length} arms, ${ROUNDS} rounds`);
process.exit(0);
