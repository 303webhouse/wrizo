// PROBE, NEVER MERGE (the mended tree; 'as it was' = the mend overridden back to the old blink)
// PROBE, NEVER MERGE (Fable, Dec 4, 5:41 pm: what does each animation cost?). Flux or Nomad, Draft (or Wire In). Each thing is TAKEN AWAY and the same two measures read, variants taken in turn
// on one machine so its drift falls on all alike:
//   BACK    the Back's FIRST opening after a load at 2560, press to opaque, six loads each
//   TYPING  at 2560 on a 20,000-word page, 120 keys at its end, three rounds each: key to the second frame after beforeinput (hosted, advisory)
process.env.WS_ARBOR2 = 'default';
Object.assign(process.env, { WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const WORDS = 20000, VOCAB = 'the writer kept going past midnight and a quiet river ran under window of room where she had left her coat'.split(' ');
const BIG = (() => { const out = []; let n = 0, i = 0; while (n < WORDS) { const len = Math.min(60, WORDS - n); out.push(Array.from({ length: len }, () => VOCAB[(i += 7) % VOCAB.length]).join(' ')); n += len; } return out.join('\n'); })();
const OP = "(() => { let a = document.querySelector('.wz-tutor-panel'); if (!a) return -1; let o = 1; for (; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; })()";
const ARM = `(() => { const m = window.__m = { done: null, frames: 0 }; addEventListener('pointerdown', () => { const t0 = performance.now(); const step = () => { const t = performance.now() - t0; m.frames += 1; if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && ${OP} >= 0.99) { m.done = t; return; } if (t < 20000) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { capture: true, once: true }); return true; })()`;
const KEYS = `(() => { const m = window.__k = []; let t0 = 0; addEventListener('keydown', () => { t0 = performance.now(); }, true); addEventListener('beforeinput', () => { const s = t0; requestAnimationFrame(() => requestAnimationFrame(() => m.push(performance.now() - s))); }, true); return true; })()`;

// what each variant takes away: css put in after the page stands; points are also cancelled; 'timers' drops the three Glitch polls before the app boots
const CSS = {
  mark: '[data-flux-cursor]{ animation:none !important; }',
  caret: '.flux-block-caret{ animation:none !important; }',
  points: '.flux3-room-ground > i{ display:none !important; }',
  hand: '.wz-tutor-panel::after, .wz-sliver-panel::after{ animation:none !important; }',
  timers: '.theme-fx-layer{ display:none !important; }',
  emberStill: ":root[data-nomad][data-theme='nomad'] .nomad-ember{ animation:none !important; }",
  hold: ":root[data-wz-writing='true'] [data-flux-cursor]{ animation-play-state:paused !important; }",
  was: ".flux5-mark[data-keys] [data-flux-cursor], .flux5-mark[data-still] [data-flux-cursor]{ animation:flux5-blink 1.05s steps(1) infinite !important; }",
  emberStep: ":root[data-nomad][data-theme='nomad'] .nomad-ember{ animation-timing-function:steps(24) !important; }",
};
const NOTIMERS = `(() => { if (sessionStorage.getItem('wz-probe-notimers') !== '1') return; const si = window.setInterval; window.__dropped = 0; window.setInterval = function (fn, ms, ...r) { if (ms === 100 || ms === 200 || ms === 250) { window.__dropped += 1; return 0; } return si.call(window, fn, ms, ...r); }; })();`;
const VARIANTS = [{ name: 'draft-mended', take: [] }, { name: 'draft-as-it-was', take: ['was'] }, { name: 'wirein-mended', take: [], mode: 'journal' }, { name: 'wirein-as-it-was', take: ['was'], mode: 'journal' }];

let good = true;
const back = {}, keys = {};
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: NOTIMERS });
  await app.emulateDpr(1, 2560, 1440);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await ev(`(() => { const W = window; const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('mc-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('mc-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('lp-big', ${q(BIG)}, { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  const away = (v) => v.take.map((k) => CSS[k]).join('\n');
  const stand = async (v, id) => {
    await ev(`sessionStorage.setItem('wz-probe-notimers', '${v.take.includes('timers') ? 1 : 0}'); localStorage.setItem('wrizo-theme', '${v.theme || 'flux'}'); ${v.theme === 'nomad' ? "localStorage.setItem('wrizo-nomad','1');" : ''} localStorage.setItem('wrizo-mode-page-${id}', '${v.mode || 'drafting'}'); history.replaceState(null, '', '/${v.theme === 'nomad' ? '?nomad=1' : ''}#/page/${id}'); null`);
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
    if (v.room) await ev(`document.documentElement.setAttribute('data-room', '${v.room}'); null`);
    await sleep(900);
    if (!v.mode) await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await ev(`(() => { const s = document.createElement('style'); s.textContent = ${q(away(v))}; document.head.appendChild(s); return true; })()`);
    await sleep(2200);
    if (v.take.includes('points')) await ev("document.getAnimations().forEach((a) => { if (a.effect?.target?.parentElement?.classList.contains('flux3-room-ground')) a.cancel(); }); null");
    const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
    if (worn[0] !== (v.theme || 'flux') || (v.room && worn[1] !== v.room)) { good = false; console.log(`COST: stood ${worn}, asked ${v.theme || 'flux'} ${v.room || ''}`); }
  };
  // what still counts as running (so a take-away that did not land shows)
  const RUNNING = "(() => { const g = {}; for (const a of document.getAnimations()) { if (a.playState !== 'running') continue; const k = a.animationName || (a.effect?.target?.parentElement?.classList.contains('flux3-room-ground') ? 'point' : 'other'); g[k] = (g[k] || 0) + 1; } return Object.entries(g).map(([k, n]) => n + ' ' + k).join(', ') + (window.__dropped !== undefined ? ' | polls dropped ' + window.__dropped : ''); })()";
  const press = async (sel) => { const g = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); };

  for (let i = 0; i < 6; i += 1) {
    for (const v of VARIANTS.filter(() => false)) {
      await stand(v, 'mc-1');
      await press('.wz-sliver-grip'); await sleep(2500); await press('.wz-sliver-grip'); await sleep(2500);
      await app.mouseMove(1200, 40); await sleep(300);
      await ev(ARM);
      const before = await ev(RUNNING);
      await press('.wz-tutor-grip');
      await app.waitFor('window.__m.done !== null', { label: 'opaque', timeout: 21000 }).catch(() => {});
      const m = await ev('window.__m');
      await sleep(700);
      const after = await ev(RUNNING);
      if (m.done === null) good = false; else (back[v.name] ||= []).push(m);
      console.log(`COST-BACK ${v.name} load ${i + 1}: ${m.done === null ? 'never' : Math.round(m.done) + ' ms'}, frames ${m.frames} | running at the press: ${before} | with the Back open: ${after}`);
    }
  }

  for (let i = 0; i < 3; i += 1) {
    for (const v of VARIANTS.filter((x) => !x.backOnly)) {
      await stand(v, 'lp-big');
      await ev("document.querySelector('.forward-only-editor').focus(); true");
      await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
      await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
      await app.mouseMove(2552, 1432);
      await sleep(2000);
      const before = await ev(RUNNING);
      await ev(KEYS);
      for (let k = 0; k < 120; k += 1) {
        const c = k % 7 === 6 ? ' ' : 'a';
        await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
        await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
        await sleep(90);
      }
      await sleep(800);
      const m = await ev('window.__k');
      console.log(`COST-WRITING ${v.name}: data-wz-writing ${await ev("document.documentElement.getAttribute('data-wz-writing')")} | running after the keys: ${await ev(RUNNING)}`);
      const s = [...m].sort((a, b) => a - b);
      if (m.length < 110) good = false;
      (keys[v.name] ||= []).push(m);
      console.log(`COST-TYPING ${v.name} round ${i + 1}: ${m.length} keys, median ${s[Math.floor(s.length / 2)]?.toFixed(1)} ms, p95 ${s[Math.floor(s.length * 0.95)]?.toFixed(1)}, first key ${m[0]?.toFixed(1)}${v.mode ? ', jacked ' + await ev("document.documentElement.hasAttribute('data-flux3-jacked')") : ''} | running before the keys: ${before}`);
    }
  }
  return [];
});
for (const v of VARIANTS) {
  const d = (back[v.name] || []).map((m) => m.done).sort((a, b) => a - b), f = (back[v.name] || []).map((m) => m.frames).sort((a, b) => a - b);
  const all = (keys[v.name] || []).flat().sort((a, b) => a - b), firsts = (keys[v.name] || []).map((m) => m[0]);
  console.log(`COST-ALL ${v.name}: Back ${d.length ? Math.round((d[2] + d[3]) / 2) + ' ms (' + d.map(Math.round).join(' ') + '), frames ' + f.join(' ') : '-'} | typing ${all.length ? 'median ' + all[Math.floor(all.length / 2)].toFixed(1) + ', p95 ' + all[Math.floor(all.length * 0.95)].toFixed(1) + ', first keys ' + firsts.map((x) => x.toFixed(0)).join(' ') : '-'}`);
}
console.log(good ? '\nCURSOR-MEASURE-DEC4 VERIFY: PASS (the measures were taken; the numbers are the answer)' : '\nCURSOR-MEASURE-DEC4 VERIFY: FAIL - a measure was not taken');
process.exit(good ? 0 : 1);
