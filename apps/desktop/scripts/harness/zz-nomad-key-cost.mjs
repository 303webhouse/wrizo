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
async function pass(app, n = 24, gap = 130) {
  const events = []; const off = app.tap((m, p) => { if (m === 'Tracing.dataCollected' && p?.value) for (const e of p.value) if (e.ph === 'X' || e.name === 'EventDispatch') events.push(e); });
  await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
  for (let i = 0; i < n; i += 1) { await app.typeKeys(TEXT[i % TEXT.length]); await sleep(gap); }
  const done = app.waitEvent('Tracing.tracingComplete', 60000); await app.cdp('Tracing.end'); await done; off();
  const kd = events.filter((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown'), tid = kd[0]?.tid, pid = kd[0]?.pid, t0s = kd.map((e) => e.ts).sort((a, b) => a - b);
  const keys = t0s.slice(1, -1).map((t0, k) => ({ t0, t1: t0s[k + 2], total: 0, raster: 0, els: 0, ph: Object.fromEntries(PH.map((p) => [p, 0])) })), at = (ts) => keys.find((k) => ts >= k.t0 && ts < k.t1);
  const main = events.filter((e) => e.tid === tid && e.pid === pid && e.ph === 'X' && typeof e.dur === 'number').sort((a, b) => a.ts - b.ts || b.dur - a.dur); let end = -1;
  for (const e of main) { const k = at(e.ts); if (e.ts >= end) { end = e.ts + e.dur; if (k) k.total += e.dur / 1000; } if (k && PH.includes(e.name)) k.ph[e.name] += e.dur / 1000; if (k && e.name === 'UpdateLayoutTree') k.els += e.args?.elementCount ?? 0; }
  for (const e of events) if (e.pid === pid && e.tid !== tid && /^RasterTask$/.test(e.name)) { const k = at(e.ts); if (k) k.raster += e.dur / 1000; }
  return { keys: keys.length, total: med(keys.map((k) => k.total)), raster: med(keys.map((k) => k.raster)), els: med(keys.map((k) => k.els)), ph: Object.fromEntries(PH.map((p) => [p, med(keys.map((k) => k.ph[p]))])) };
}
await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js); await app.emulateDpr(1, 1920, 1080);
  const PARA = 'The water had been in the kitchen before it was in the street. Maren Oake stood on the third stair and counted what was floating, and then she counted it again, because the number was wrong and she did not like a wrong number. It was the first night she did not walk the wall.';
  const start = async (theme, land = '') => { await app.goto('/'); await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-nomad-doors-named','1'); localStorage.setItem('wrizo-theme','${theme}'); Storage.prototype.setItem = () => {}; null`); await app.reload(); await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 30000 }).catch(() => {});
    await ev(`(() => { const W = window, p = W.wrizoCreateProject('The Salt Road', 'creative'); W.wrizoCreateJournalPage({ id: 'kc', text: Array.from({ length: 980 }, () => ${J(PARA)}).join('\\n\\n'), createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: p.id }); localStorage.setItem('wrizo-mode-page-kc', 'drafting'); W.wrizoFlushNow(); return true; })()`);
    await ev(`history.replaceState(null, '', '/?reorg=1${land}#/page/kc'); null`); await app.reload(); await app.waitFor("!document.querySelector('.wz-splash') && !!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 60000 }).catch(() => {}); await sleep(5000); };
  const caret = async () => { await ev("(() => { const e = document.querySelector('.forward-only-editor'); e.focus(); const s = getSelection(); s.selectAllChildren(e); s.collapseToEnd(); return true; })()"); await sleep(600); for (let i = 0; i < 6; i += 1) { await app.typeKeys(TEXT[i]); await sleep(120); } await sleep(1500); };
  const say = (what, got) => { const t = got.map((g) => g.total); console.log(`COST ${what} | ${got[0].keys} keys x${got.length} | work ${t.map(r1).join(' ')} median ${r1(med(t))} | raster ${r1(med(got.map((g) => g.raster)))} | els ${med(got.map((g) => g.els))} | ${PH.map((p) => `${p} ${r1(med(got.map((g) => g.ph[p])))}`).join(' ')}`); };
  for (const theme of ['machina']) { await start(theme); await caret(); const got = []; for (let i = 0; i < 3; i += 1) got.push(await pass(app)); say(`${theme} words ${await ev("(document.querySelector('.forward-only-editor')?.textContent || '').split(/\\s+/).length")}`, got); }
  for (const room of ['dark', 'light']) {
    await start('nomad'); await ev(`document.documentElement.setAttribute('data-room', '${room}'); null`); await app.waitFor(`document.documentElement.getAttribute('data-nomad-laid') === '${room === 'dark' ? 'night' : 'day'}'`, { label: 'the land', timeout: 30000 }).catch(() => {}); await sleep(2500); await caret();
    const names = Object.keys(OFF).filter((n) => room === 'dark' || !/Front/.test(n) || n === 'noThree'), got = Object.fromEntries(names.map((n) => [n, []]));
    for (let i = 0; i < 3; i += 1) for (const n of i % 2 ? [...names].reverse() : names) { await ev(`(() => { document.getElementById('zz-off')?.remove(); const s = document.createElement('style'); s.id = 'zz-off'; s.textContent = ${J(OFF[n])}; document.head.appendChild(s); return true; })()`); await sleep(900); got[n].push(await pass(app)); }
    for (const n of names) say(`nomad ${room} ${n}`, got[n]);
  }
  await start('nomad', '&land=0'); await ev("document.documentElement.setAttribute('data-room', 'dark'); null"); await sleep(3000); await caret(); const old = []; for (let i = 0; i < 3; i += 1) old.push(await pass(app)); say('nomad dark the old look', old);
});
console.log('ZZ-NOMAD-KEY-COST VERIFY: PASS - 1 of 1');
