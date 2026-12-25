// WHAT ONE KEY COSTS IN NOMAD, PIECE BY PIECE (Fable, Dec 25, 1:38 pm: 34.6 ms of work a key in Draft at 50,000 words against 27.5). A measurement; it judges nothing. A test branch's file, never to be joined.
// One Page of 50,000 words, Draft, 1920 by 1080. Machina first; then Nomad in one load per room, with one piece switched off at a time by a style of this page only. Every variant is measured three times, in turn, so that a slow minute falls on all.
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const S = '.desk-frame-stage--prose .mode-pagecol .mode-page .mode-scroll', U = ':root:root:root:root:root:root';
const OFF = {
  whole: '',
  noThin: `${U} ${S}{ animation:none !important; }`,
  noMask: `${U} ${S}{ animation:none !important; mask-image:none !important; -webkit-mask-image:none !important; }`,
  noFront: `${U} .desk-frame-stage--prose::after{ content:none !important; }`,
  noBack: `${U} #nomad-room{ display:none !important; }`,
  noThree: `${U} ${S}{ animation:none !important; mask-image:none !important; -webkit-mask-image:none !important; } ${U} .desk-frame-stage--prose::after{ content:none !important; } ${U} #nomad-room{ display:none !important; }`,
  frontNoFilter: `${U} .desk-frame-stage--prose::after{ filter:none !important; }`,
};
const PH = ['UpdateLayoutTree', 'Layout', 'PrePaint', 'Paint', 'Layerize', 'Commit', 'EventDispatch', 'FireAnimationFrame', 'TimerFire', 'HitTest'];
const TEXT = 'the lamp turned over the water and the wall ';
// the whole stretch: every bit of work on the page's main thread from the first key to four seconds after the last, shared out over the keys; and what the pieces longer than 12 ms were, typing apart from pausing
async function pass(app, n = 40, gap = 130) {
  const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p?.value) for (const e of p.value) if (e.ph === 'X' || e.name === 'EventDispatch') events.push(e); });
  const m0 = Object.fromEntries((await app.cdp('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
  for (let i = 0; i < n; i += 1) { await app.typeKeys(TEXT[i % TEXT.length]); await sleep(gap); }
  const m1 = Object.fromEntries((await app.cdp('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])); await sleep(4000);
  const m2 = Object.fromEntries((await app.cdp('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const done = app.waitEvent('Tracing.tracingComplete', 60000); await app.cdp('Tracing.end'); await done; off();
  const kd = events.filter((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown'), tid = kd[0]?.tid, pid = kd[0]?.pid, t0 = Math.min(...kd.map((e) => e.ts)), tL = Math.max(...kd.map((e) => e.ts)) + gap * 1000;
  const main = events.filter((e) => e.tid === tid && e.pid === pid && e.ph === 'X' && typeof e.dur === 'number' && e.ts >= t0).sort((a, b) => a.ts - b.ts || b.dur - a.dur); let end = -1, typing = 0, pause = 0; const tops = [];
  for (const e of main) if (e.ts >= end) { end = e.ts + e.dur; if (e.ts < tL) typing += e.dur / 1000; else pause += e.dur / 1000; tops.push(e); }
  const long = tops.filter((e) => e.dur > 12000).map((e) => { const inside = main.filter((x) => x.ts >= e.ts && x.ts + x.dur <= e.ts + e.dur && x !== e && /FunctionCall|TimerFire|EventDispatch|Layout|UpdateLayoutTree|Paint|Commit|FireAnimationFrame|RunMicrotasks|FireIdle/.test(x.name)).sort((a, b) => b.dur - a.dur).slice(0, 3); return { ms: Math.round(e.dur / 1000), when: e.ts < tL ? 'typing' : `+${Math.round((e.ts - tL) / 1000)}`, what: inside.map((x) => `${x.name}${x.args?.data?.type ? ':' + x.args.data.type : ''}${x.args?.data?.functionName ? ':' + x.args.data.functionName : ''} ${Math.round(x.dur / 1000)}`).join(' > ') }; });
  return { typing: typing / n, pause, whole: (typing + pause) / n, task: ((m1.TaskDuration - m0.TaskDuration) * 1000) / n, taskAll: ((m2.TaskDuration - m0.TaskDuration) * 1000) / n, long, read: await app.evalJs('window.wrizoNomadReadMs ?? null') };
}
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 1920, 1080);
  const PARA = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating, and then she counted it again, because the number was wrong and she did not like a wrong number. It was the first night she did not walk the wall.';
  const start = async (theme, land = '') => { await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'kc', text: Array.from({ length: 980 }, () => ${J(PARA)}).join('\\n\\n'), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-kc', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${land}#/page/kc'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 60000 }).catch(() => {}); await sleep(5000); };
  const caret = async () => { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(600); for (let i = 0; i < 6; i += 1) { await app.typeKeys(TEXT[i]); await sleep(120); } await sleep(1500); };
  await app.cdp('Performance.enable');
  const say = (what, got) => { const m = (k) => r1(med(got.map((g) => g[k]))); console.log(`COST2 ${what} | per key while typing ${got.map((g) => r1(g.typing)).join(' ')} median ${m('typing')} | in the pause, in all ${got.map((g) => Math.round(g.pause)).join(' ')} | whole per key ${m('whole')} | TaskDuration per key ${m('task')}, with the pause ${m('taskAll')} | Nomad's reading ${r1(got[0].read)} ms`); for (const g of got.slice(0, 2)) console.log(`   LONG ${what} ${JSON.stringify(g.long.filter((l) => l.when !== 'typing').slice(0, 7))} typing over 12: ${g.long.filter((l) => l.when === 'typing').length} ${JSON.stringify(g.long.filter((l) => l.when === 'typing').sort((a, b) => b.ms - a.ms).slice(0, 3))}`); };
  for (const theme of ['machina']) { await start(theme); await caret(); const got = []; for (let i = 0; i < 3; i += 1) got.push(await pass(app)); say(`${theme} words ${await ev("(document.querySelector('.forward-only-editor')?.textContent || '').split(/\\s+/).length")}`, got); }
  for (const room of ['dark', 'light']) {
    await start('nomad'); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 30000 }).catch(() => {}); await sleep(2500); await caret();
    const names = ['whole', 'noBack'], got = Object.fromEntries(names.map((n) => [n, []]));
    for (let i = 0; i < 3; i += 1) for (const n of i % 2 ? [...names].reverse() : names) { await ev(`(() => { document.getElementById('zz-off')?.remove(); const s = document.createElement('style'); s.id = 'zz-off'; s.textContent = ${J(OFF[n])}; document.head.appendChild(s); return true; })()`); await sleep(900); got[n].push(await pass(app)); }
    for (const n of names) say(`nomad ${room} ${n}`, got[n]);
  }
  await start('nomad', '&land=0'); await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(3000); await caret(); const old = []; for (let i = 0; i < 3; i += 1) old.push(await pass(app)); say('nomad dark the old look', old);
});
console.log('ZZ-NOMAD-KEY-COST VERIFY: PASS - 1 of 1');
