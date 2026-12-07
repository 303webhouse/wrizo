// D5 PROBE (VISUAL-B, Dec 6): WHAT PAINTS ON EVERY FRAME IN FREE WRITE BY NIGHT. One cell (free, goal 100, night), the rhizome on beside off, each VARIANT a style sheet put on both arms; the on-minus-off median says which one takes the +7 ms away.
// Also prints every running animation's target on the ON arm. ACTIONS ONLY (zz-, never for a train). Copied from zz-rhizome-cost-d4.mjs.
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
const WRAP = String(process.argv[2] || '').startsWith('wrap-');
const MODE = process.argv[2] === 'intake' || process.argv[2] === 'wrap-intake' ? 'intake' : 'pages';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
if (MODE === 'intake') process.env.WS_ANON = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const { makeL, r1, stat, meterSource } = await import('../lib/l-method.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
const rows = [];
const wrapRows = [];
const ok = () => {};   // the method's own pass/fail lines are not used here: the numbers are
const ROUNDS = Number(process.env.RC_ROUNDS || 6);
const ONLY = process.env.RC_ONLY || '';
const VARIANTS = [   // batch 2 (batch 1 on run 47751837972: base +6.6, no lamp animation +6.1, no group opacity +7.0, no will-change +6.7: none of them; no CSS animation was running at all)
  ['no-vines-paint', '.arbor2-vines, .arbor2-vines-past{ display:none !important; }'],
  ['no-mask', '.wz-rhizome-field{ -webkit-mask:none !important; mask:none !important; }'],
  ['no-hairlines', '.arbor2-vine{ stroke:none !important; }'],
  ['no-new-draw', '.wz-rhizome-new, .arbor2-vine{ animation:none !important; transition:none !important; }'],
];
const CYCLE = 'the morning light came in low across the table '.split('');
const words = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

const CELLS = process.env.D5 ? VARIANTS.filter(([n]) => !ONLY || ONLY === n).map(([v, css]) => ({ stage: 'free', goal: 100, room: 'night', v, css })) : MODE === 'intake'
  ? ['night', 'day'].map((room) => ({ stage: 'intake', goal: 100, room }))
  : WRAP ? ['night', 'day'].map((room) => ({ stage: 'free', goal: 100, room })) : ['draft', 'free'].flatMap((stage) => [100, 250, 1000].flatMap((goal) => ['night', 'day'].map((room) => ({ stage, goal, room }))));

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 1400, 900);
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
    if (cell.css) await ev(`(() => { const s = document.createElement('style'); s.textContent = ${J(cell.css)}; document.head.appendChild(s); })(); null`);
    if (on) await soft("!!document.querySelector('.wz-rhizome-field')", 15000);
    await sleep(1000);
    if (on && cell.v === 'base') console.log('ANIMATIONS-ON-ARM ' + J(await ev("document.getAnimations().map((a) => { const t = a.effect && a.effect.target; return (a.animationName || a.transitionProperty || a.constructor.name) + ' @ ' + (t ? (t.tagName + '.' + String(t.getAttribute && t.getAttribute('class') || '').slice(0, 40)) : '?') + ' ' + a.playState; })")));
    await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return null; })()");
    return ev("({ field: !!document.querySelector('.wz-rhizome-field'), room: document.documentElement.getAttribute('data-arbor2-room'), focus: document.activeElement === document.querySelector('.forward-only-editor') || !!document.activeElement?.closest?.('.forward-only-editor'), words: (document.querySelector('.forward-only-editor')?.textContent || '').split(/\\s+/).filter(Boolean).length })");
  };

  const run = async (on) => {
    const cell = { stage: 'free', goal: 100, room: 'night', v: 'prof', css: '' };
    const st = await preparePage(cell)(on ? 'J' : 'C', on);
    console.log('STATE ' + J({ on, st }));
    await app.cdp('Profiler.enable'); await app.cdp('Profiler.setSamplingInterval', { interval: 100 }); await app.cdp('Profiler.start');
    for (let i = 0; i < 160; i += 1) { await app.typeKeys(CYCLE[i % CYCLE.length]); await sleep(90); }
    const { profile } = await app.cdp('Profiler.stop');
    const byId = new Map(profile.nodes.map((n) => [n.id, n]));
    const self = new Map();
    profile.samples.forEach((id, k) => { const n = byId.get(id); const cf = n.callFrame; const key = `${cf.functionName || '(anon)'} | ${String(cf.url || '').split('/').pop()}:${cf.lineNumber}:${cf.columnNumber}`; self.set(key, (self.get(key) || 0) + (profile.timeDeltas[k] || 0) / 1000); });
    const urls = new Map(profile.nodes.map((n) => [`${n.callFrame.functionName || '(anon)'} | ${String(n.callFrame.url || '').split('/').pop()}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`, n.callFrame.url]));
    return { self, urls };
  };
  const off = await run(false);
  const on = await run(true);
  const keys = new Set([...off.self.keys(), ...on.self.keys()]);
  const diff = [...keys].map((k) => ({ k, off: off.self.get(k) || 0, on: on.self.get(k) || 0 })).map((r) => ({ ...r, d: r.on - r.off })).sort((a, b) => b.d - a.d);
  console.log('\nPROFILE 160 keys a arm, self time in ms (on minus off), top 30:');
  for (const r of diff.slice(0, 30)) console.log(`PROF ${r.d.toFixed(1)}  on ${r.on.toFixed(1)} off ${r.off.toFixed(1)}  ${r.k}`);
  console.log('PROF-TOTAL on ' + [...on.self.values()].reduce((a, b) => a + b, 0).toFixed(0) + ' off ' + [...off.self.values()].reduce((a, b) => a + b, 0).toFixed(0));
  // the source around the five heaviest on-minus-off functions in the served bundle
  for (const r of diff.slice(0, 6)) {
    const url = on.urls.get(r.k) || off.urls.get(r.k); const m = /:(\d+):(\d+)$/.exec(r.k); if (!url || !m) continue;
    const src = await ev(`fetch(${J(url)}).then((x) => x.text()).then((t) => { const L = t.split('\n')[${Number(m[1])}] || ''; return L.slice(Math.max(0, ${Number(m[2])} - 60), ${Number(m[2])} + 260); }).catch(() => 'fetch failed')`);
    console.log('SRC ' + r.k + '\n    ' + String(src).replace(/\s+/g, ' '));
  }
  console.log('ZZ-RHIZOME-NIGHT-PROF DONE');
});
process.exit(0);
