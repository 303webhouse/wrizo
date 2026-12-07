// PROBE, NEVER MERGE (FIX, Dec 7; Fable, 1:32 am: "measure a key in Draft and Free Write with the card on beside the card off, same build, same script; and the Bar: Free Write, Arbor, night, the Bar showing against the instrument hidden"). VISUAL-B's zz-rhizome-cost-d4.mjs, whole, plus three things: it prints a CARD line first (how the browser says it draws: the two states, card or software, never what the card is), RC_HIDE=1 hides the whole instrument (.desk-frame-instrument) in both arms as D5 did, and the launcher's own switches (WS_HEADFUL, WS_PROBE_GPU) decide the window and the card. Run through card-on-dec7.mjs.
// THE RHIZOME AS IT IS TODAY: WHAT A KEY COSTS WITH IT GROWING, BESIDE THE SAME PAGE WITH IT OFF (VISUAL-B; Fable, Dec 6, 3:25 am, queue item 3: "one measuring turn before any code: a key's cost with the rhizome growing,
// by night and by day, at goals of 100, 250 and 1,000 words, in Draft, in Free Write and on the intake's screen (?intake=1), each beside the same page with the rhizome off"). MEASURING, not a check: it judges nothing
// for the suite and sits in a side branch (zz-). The plan for D4 reads its table.
//   Method: scripts/lib/l-method.mjs (INK's L): six interleaved rounds (round 0 discarded), a fresh page for every arm of every round, 44 keys at a 90 ms gap in each, two readings of a key:
//     CLOCK: keydown -> the second animation frame after its input; WORK: the key's work plus that frame's own work (Fable, Dec 5, 5:16 pm: the bar). J = the rhizome ON, C = the same page with it OFF.
//   The rhizome ON is the product's own Arbor (the flag on, the vines): the page is seeded to half its goal, so the keys land while it grows. OFF is Arbor's progress style set to the bar: the field is not mounted.
//   On the intake's screen there is no off switch (the 100-word screen draws its own); its control hides the field's paint (display:none): it holds back the paint and the field's own frames, not React's work. Said in the table.
// Run (apps/desktop; needs a box turn, headless):   node scripts/harness/zz-rhizome-cost-d4.mjs pages     (Draft and Free Write, signed in; goals 100, 250, 1000; night and day)
//                                                    node scripts/harness/zz-rhizome-cost-d4.mjs intake    (the intake's screen, signed out; goal 100; night and day)
//   RC_ROUNDS=4 shortens to four rounds (about 8 min a stage); RC_ONLY=draft-250-night picks one cell.
//   D4 ADDITION (Fable, Dec 6, 7:45 am: "the key that starts a new line, rhizome on beside off, intake and Free Write, p95 no more than 8 ms over"):
//     node scripts/harness/zz-rhizome-cost-d4.mjs wrap-pages    (Free Write, goal 100, night and day)      node scripts/harness/zz-rhizome-cost-d4.mjs wrap-intake    (the intake's screen, night and day)
//     Every key is read as before (the key's work + that frame's own work) and marked WRAP when her column's box changed height in that key's own frame (a ResizeObserver on the editor): the wrapping
//     keys and the others are tabled apart, the rhizome on beside the same page off, 200 keys a round of wide letters at a 60 ms gap so each arm holds a few wraps. Counts are printed: a small n is said.
process.env.RC_ONLY ||= 'free-100-night'; process.env.RC_ROUNDS ||= '4';   // ACTIONS DRY RUN: the one cell
const WRAP = String(process.argv[2] || '').startsWith('wrap-');
const MODE = process.argv[2] === 'intake' || process.argv[2] === 'wrap-intake' ? 'intake' : 'pages';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (MODE === 'intake') process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { makeL, r1, stat, meterSource } = await import('../lib/l-method.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
// IS THE CARD ON? (-r-): the browser's own gpu page says how it draws; only the two states and card-or-software are printed, never what the card is
export async function readCard(app) {
  const ev = (js) => app.evalJs(js);
    let how = { compositing: 'not read', raster: 'not read' };
    try {
      await app.cdp('Page.navigate', { url: 'chrome://gpu' });
      for (let i = 0; i < 20; i += 1) {
        await sleep(1000);
      how = await ev(`(() => { let t = ''; const walk = (n) => { if (n.nodeType === 3) t += n.textContent; if (n.shadowRoot) walk(n.shadowRoot); for (const c of n.childNodes || []) walk(c); if (n.nodeType === 1 && /^(LI|DIV|TR|P|H3)$/.test(n.tagName)) t += String.fromCharCode(10); }; walk(document.body); const at = (name) => { const i = t.indexOf(name); if (i < 0) return 'not found'; const rest = t.slice(i + name.length, i + name.length + 200).split(String.fromCharCode(10)).map((l) => l.split(':').join(' ').trim()).filter(Boolean); return (rest[0] || 'not found').slice(0, 60); }; return { compositing: at('Compositing'), raster: at('Rasterization'), page: location.protocol + ' ' + t.length + ' letters' }; })()`);
        if (how.compositing !== 'not found') break;
      }
    } catch (e) { how = { compositing: 'not read', raster: 'not read', why: String(e && e.message || e).slice(0, 80) }; }
    await app.goto('/');
    const webgl = await ev("(() => { const g = document.createElement('canvas').getContext('webgl'); if (!g) return 'none'; const x = g.getExtension('WEBGL_debug_renderer_info'); const r = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); return /swiftshader|llvmpipe|software|basic render/i.test(r) ? 'software' : 'a card'; })()");
    return { ...how, webgl };
}


const rows = [];
const wrapRows = [];
const ok = () => {};   // the method's own pass/fail lines are not used here: the numbers are
const ROUNDS = Number(process.env.RC_ROUNDS || 6);
const ONLY = process.env.RC_ONLY || '';
const CYCLE = 'the morning light came in low across the table '.split('');
const words = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

const CELLS = MODE === 'intake'
  ? ['night', 'day'].map((room) => ({ stage: 'intake', goal: 100, room }))
  : WRAP ? ['night', 'day'].map((room) => ({ stage: 'free', goal: 100, room })) : ['draft', 'free'].flatMap((stage) => [100, 250, 1000].flatMap((goal) => ['night', 'day'].map((room) => ({ stage, goal, room }))));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1400, 900);
  { const c = await readCard(app); console.log(`CARD window ${process.env.WS_HEADFUL === '1' ? 'visible' : 'headless'} | asked ${process.env.WS_PROBE_GPU === '1' ? 'card on (' + (process.env.WS_PROBE_GPU_FLAGS || 'no flag') + ')' : 'card off'} | compositing: ${c.compositing} | rasterization: ${c.raster} | webgl: ${c.webgl} | hide the instrument: ${process.env.RC_HIDE === '1'}`); }
  const roomWant = (room) => (room === 'day' ? 'day' : 'night');
  const clock = async (room) => {
    await soft("typeof window.arbor2Clock === 'function'", 10000);
    await ev(`window.arbor2Clock('${room === 'day' ? '12:00' : '23:00'}'); null`);
    await soft(`document.documentElement.getAttribute('data-arbor2-room') === '${roomWant(room)}'`, 8000);
  };

  // a Draft or Free Write page, seeded to half its goal, the rhizome on or off, in the room asked, the caret at its end
  const preparePage = (cell) => async (arm, on) => {
    const ID = `rc${cell.stage}${cell.goal}${arm}`;
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','plateau'); null");
    await app.reload();
    await soft("!!document.querySelector('.wz-arrival')", 25000);
    await soft("!document.querySelector('.wz-splash')", 25000);
    await ev(`localStorage.setItem('wrizo-writing-settings', JSON.stringify({ progress: 'words', progressStyle: ${J(on ? 'rhizome' : 'bar')} })); window.wrizoSetWritingGoal(${J({ n: cell.goal, unit: 'words' })}); window.wrizoCreateJournalPage(${J({ id: ID, text: words(Math.round(cell.goal / 2)), createdAt: '2026-04-01T00:00:00.000Z', origin: null, source: null })}); localStorage.setItem('wrizo-mode-page-${ID}', ${J(cell.stage === 'draft' ? 'drafting' : 'journal')}); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
    await app.reload();
    await ev(`location.hash = '#/page/${ID}'; null`);
    await soft("!!document.querySelector('.forward-only-editor')", 25000);
    await soft("!document.querySelector('.wz-splash')", 25000);
    await clock(cell.room);
    if (on) await soft("!!document.querySelector('.wz-rhizome-field')", 15000);
    if (process.env.RC_HIDE === '1') await ev("(() => { const s = document.createElement('style'); s.textContent = '.desk-frame-instrument{ display:none !important; }'; document.head.appendChild(s); })(); null");
    await sleep(1000);
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
    return ev("({ field: !!document.querySelector('.wz-rhizome-field'), room: document.documentElement.getAttribute('data-arbor2-room'), focus: document.activeElement === document.querySelector('.forward-only-editor') || !!document.activeElement?.closest?.('.forward-only-editor'), words: (document.querySelector('.forward-only-editor')?.textContent || '').split(/\\s+/).filter(Boolean).length })");
  };

  // the intake's own screen: 50 of its 100 words in, the rhizome drawn by the screen; the control hides the field's paint
  const prepareIntake = (cell) => async (arm, on) => {
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); history.replaceState(null, '', '/?intake=1&arbor2room=${roomWant(cell.room)}#/intake'); null`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 25000);
    await soft("!!document.querySelector('.wz-intake .forward-only-editor')", 25000);
    await sleep(1200);
    await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null");
    await app.cdp('Input.insertText', { text: words(50) });
    await sleep(900);
    if (!on) await ev("(() => { const s = document.createElement('style'); s.textContent = '.wz-rhizome-field{ display:none !important; }'; document.head.appendChild(s); })(); null");
    await sleep(300);
    await ev("document.querySelector('.wz-intake .forward-only-editor').focus(); null");
    return ev(`({ field: !!document.querySelector('.wz-rhizome-field') && getComputedStyle(document.querySelector('.wz-rhizome-field')).display !== 'none', room: document.documentElement.getAttribute('data-arbor2-room'), words: (document.querySelector('.wz-intake-count')?.textContent || '') })`);
  };

  const WRAP_CYCLE = 'mwmwmwm mwmmwm wmwmm '.split('');
  const TAG_WRAP = "(() => { if (window.__wrapOff) window.__wrapOff(); const ed = document.querySelector('.forward-only-editor'); let last = ed.getBoundingClientRect().height; const ro = new ResizeObserver(() => { const h = ed.getBoundingClientRect().height; if (h !== last) { last = h; const ks = window.__ks; const k = ks[ks.length - 1]; if (k) k.wrap = true; } }); ro.observe(ed); window.__wrapOff = () => ro.disconnect(); return true; })()";
  if (WRAP) {
    for (const cell of CELLS) {
      const name = `${cell.stage}-${cell.goal}-${cell.room}`;
      if (ONLY && ONLY !== name) continue;
      const started = Date.now();
      try {
        const acc = { C: { wrap: [], other: [] }, J: { wrap: [], other: [] } };
        let cursor = 0, stoodAll = true;
        for (let round = 0; round <= ROUNDS; round += 1) {
          for (const arm of (round % 2 ? ['J', 'C'] : ['C', 'J'])) {
            const on = arm === 'J';
            const st = await (cell.stage === 'intake' ? prepareIntake(cell) : preparePage(cell))(arm, on);
            const stood = !!st && (on ? st.field : !st.field) && st.room === roomWant(cell.room);
            await ev(meterSource(0)); await ev(TAG_WRAP);
            for (let i = 0; i < 200; i += 1) { await app.typeKeys(WRAP_CYCLE[cursor % WRAP_CYCLE.length]); cursor += 1; await sleep(60); }
            await sleep(300);
            const ks = await ev('window.__ks.map((k) => ({ w: k.work, f: k.frame, wrap: !!k.wrap }))');
            if (round > 0) { if (!stood) stoodAll = false; for (const k of ks) if (k.w != null && k.f != null) acc[arm][k.wrap ? 'wrap' : 'other'].push(k.w + k.f); }
          }
        }
        wrapRows.push({ name, stood: stoodAll, acc, secs: Math.round((Date.now() - started) / 1000) });
        console.log(`WRAPCELL ${name}: stood ${stoodAll}; wrap keys off ${acc.C.wrap.length} on ${acc.J.wrap.length}; ${Math.round((Date.now() - started) / 1000)} s`);
      } catch (e) { console.log(`WRAPCELL ${name}: threw ${String((e && e.message) || e).slice(0, 200)}`); wrapRows.push({ name, error: String((e && e.message) || e).slice(0, 200) }); }
    }
  }
  for (const cell of (WRAP ? [] : CELLS)) {
    const name = `${cell.stage}-${cell.goal}-${cell.room}`;
    if (ONLY && ONLY !== name) continue;
    const started = Date.now();
    try {
      const L = makeL({
        app, ev, sleep, rounds: ROUNDS, bar: 'work+frame', cycle: CYCLE,
        prepare: cell.stage === 'intake' ? prepareIntake(cell) : preparePage(cell),
        stoodRight: (arm, on, s) => !!s && (cell.stage === 'intake' ? (on ? s.field : !s.field) : (on ? s.field : !s.field) && s.focus) && s.room === roomWant(cell.room),
      });
      const r = await L.runArms(name, { on: true });
      rows.push({ name, stood: r.stoodRight, enough: r.enough, C: { work: r.C.cost, clock: r.C.clock }, J: { work: r.J.cost, clock: r.J.clock }, secs: Math.round((Date.now() - started) / 1000) });
      console.log(`CELL ${name}: stood ${r.stoodRight} enough ${r.enough}; WORK off ${r1(r.C.cost.median)}/${r1(r.C.cost.p95)} on ${r1(r.J.cost.median)}/${r1(r.J.cost.p95)} (median/p95); CLOCK off ${r1(r.C.clock.median)}/${r1(r.C.clock.p95)} on ${r1(r.J.clock.median)}/${r1(r.J.clock.p95)}; ${Math.round((Date.now() - started) / 1000)} s`);
    } catch (e) {
      console.log(`CELL ${name}: threw ${String((e && e.message) || e).slice(0, 200)}`);
      rows.push({ name, error: String((e && e.message) || e).slice(0, 200) });
    }
  }
});

if (WRAP) {
  console.log('\n| cell | keys | n (off / on) | off med / p95 / max | on med / p95 / max | on - off med / p95 | within 8 ms at p95 | arms stood right |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const r of wrapRows) {
    if (r.error) { console.log(`| ${r.name} | threw: ${r.error} | | | | | | |`); continue; }
    for (const kind of ['wrap', 'other']) {
      const C = stat(r.acc.C[kind]), Jn = stat(r.acc.J[kind]);
      const f = (s) => `${r1(s.median)} / ${r1(s.p95)} / ${r1(s.max)}`;
      console.log(`| ${r.name} | ${kind === 'wrap' ? 'the key that starts a new line' : 'every other key'} | ${C.n} / ${Jn.n} | ${f(C)} | ${f(Jn)} | ${r1(Jn.median - C.median)} / ${r1(Jn.p95 - C.p95)} | ${Jn.p95 - C.p95 <= 8 ? 'yes' : 'NO'}${kind === 'wrap' && Math.min(C.n, Jn.n) < 20 ? ' (small n)' : ''} | ${r.stood ? 'yes' : 'NO'} |`);
    }
  }
  console.log(`\nZZ-RHIZOME-COST-D4 ${process.argv[2].toUpperCase()} DONE - ${wrapRows.filter((r) => !r.error).length}/${CELLS.length} cells`);
  process.exit(0);
}
// the table, medians and p95s, the rhizome off beside on
console.log('\n| cell | WORK off (med / p95) | WORK on (med / p95) | on - off (med / p95) | CLOCK off | CLOCK on | arms stood right |');
console.log('|---|---|---|---|---|---|---|');
for (const r of rows) {
  if (r.error) { console.log(`| ${r.name} | threw: ${r.error} | | | | | |`); continue; }
  const f = (s) => `${r1(s.median)} / ${r1(s.p95)}`;
  console.log(`| ${r.name} | ${f(r.C.work)} | ${f(r.J.work)} | ${r1(r.J.work.median - r.C.work.median)} / ${r1(r.J.work.p95 - r.C.work.p95)} | ${f(r.C.clock)} | ${f(r.J.clock)} | ${r.stood && r.enough ? 'yes' : 'NO'} |`);
}
console.log(`\nZZ-RHIZOME-COST-D4 ${MODE.toUpperCase()} DONE - ${rows.filter((r) => !r.error).length}/${CELLS.length} cells`);
process.exit(0);
