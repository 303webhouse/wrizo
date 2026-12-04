// PROBE, NEVER MERGE (Fable, Dec 4, 12:42 pm: "what does Arbor's day room draw that the night room does not, and which of it costs those frames?"). Arbor at 2560, the Back's FIRST opening after a load,
// day as it is and with one layer taken away at a time, night beside it; then one trace in each room.
Object.assign(process.env, { WS_MACHINA2: 'default', WS_ARBOR2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const LINES = Array.from({ length: 24 }, (_, i) => `Paragraph ${i + 1}. The rain had not stopped for three days, and the river was up past the second step of the mill.`);
const OP = "(() => { let a = document.querySelector('.wz-tutor-panel'); if (!a) return -1; let o = 1; for (; a; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity); return o; })()";
const ARM = `(() => { const m = window.__m = { done: null, first: null, frames: 0 }; addEventListener('pointerdown', () => { const t0 = performance.now(); const step = () => { const t = performance.now() - t0; m.frames += 1; if (m.first === null) m.first = t; if (document.querySelector('.wz-tutor-panel')?.getAttribute('data-open') === 'true' && ${OP} >= 0.99) { m.done = t; return; } if (t < 20000) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { capture: true, once: true }); return true; })()`;
async function seed(app) {
  await app.emulateDpr(1, 1920, 1080);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); null");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 }).catch(() => {});
  try { await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 }); } catch { /* the premises record what follows */ }
  await app.waitFor('!!window.wrizoCreateJournalPage && !!window.wrizoCreateProject', { label: 'the seams', timeout: 20000 });
  await app.evalJs(`(() => { const W = window;
    const page = (id, text, extra) => W.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', ...extra });
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    page('mc-1', ${q(['Chapter One', ...LINES].join('\n'))}, { origin: 'project', projectId: mill.id, orderIndex: 0 });
    page('mc-2', 'Chapter Two\\nThe second morning.', { origin: 'project', projectId: mill.id, orderIndex: 1 });
    page('mc-3', 'Chapter Three\\nThe flood.', { origin: 'project', projectId: mill.id, orderIndex: 2 });
    page('mc-n', 'Research notes\\nMill wheels turn at about twelve turns a minute.', { origin: 'loose' });
    W.wrizoFlushNow(); return true; })()`);
  await app.waitFor('!!window.wrizoTheme && !!window.wrizoThemePrefs', { label: 'the theme seams', timeout: 20000 });
}

const ARMS = [
  ['day', 'light', ''],
  ['day, no leaf shade in the Back', 'light', '.wz-tutor-panel .arbor2-pagesh{display:none !important}'],
  ['day, no leaf shade anywhere', 'light', '.arbor2-pergola, .arbor2-pagesh{display:none !important}'],
  ['day, shade drawn but still', 'light', '.arbor2-pergola .wz-leaf, .arbor2-pagesh .wz-leaf, .arbor2-pergola-drift{animation:none !important}'],
  ['night', 'dark', ''],
];
const got = new Map(ARMS.map((a) => [a[0], []]));
let good = true;
await withHarness(async (app) => {
  await seed(app);
  const ev = (js) => app.evalJs(js);
  await ev("window.wrizoTheme.set('plateau'); window.wrizoThemePrefs.set({ page: 'dark' }); null");
  const press = async (sel) => { const g = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`); await app.mouseMove(g.x, g.y); await app.mouseDown(g.x, g.y); await app.mouseUp(g.x, g.y); };
  const stand = async (attr, css) => {
    const room = attr === 'light' ? 'day' : 'night';
    await app.emulateDpr(1, 2560, 1440);
    await ev("history.replaceState(null, '', '/#/page/mc-1'); null");
    await app.reload();
    await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 30000 });
    await ev(`document.documentElement.setAttribute('data-room', '${attr}'); const s = document.createElement('style'); s.textContent = ${q(css)}; document.head.appendChild(s); null`);
    await sleep(900);
    await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
    await ev('document.fonts && document.fonts.ready.then(() => true)');
    await sleep(1200);
    const stood = await ev("document.documentElement.getAttribute('data-arbor2-room')");
    if (stood !== room) { good = false; console.log(`DAY-BACK: room ${stood}, asked ${room}`); }
    await press('.wz-sliver-grip'); await sleep(2500); await press('.wz-sliver-grip'); await sleep(2500);
    await app.mouseMove(1200, 40); await sleep(300);
    await ev(ARM);
  };
  const open = async () => { await press('.wz-tutor-grip'); await app.waitFor('window.__m.done !== null', { label: 'opaque', timeout: 21000 }).catch(() => {}); return ev('window.__m'); };
  for (let round = 0; round < 4; round += 1) {
    for (const [name, attr, css] of ARMS) {
      await stand(attr, css);
      const m = await open();
      if (m.done === null) good = false;
      got.get(name).push(m);
      console.log(`DAY-BACK round ${round + 1}, ${name}: press to opaque ${m.done === null ? 'never' : Math.round(m.done) + ' ms'}, frames ${m.frames}`);
    }
  }
  await stand('light', '');
  console.log('LAYERS ' + JSON.stringify(await ev("(() => { const area = (e) => { const r = e.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); }; return [...document.querySelectorAll('.arbor2-pergola, .arbor2-pagesh')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => ({ in: String(e.parentElement.className).slice(0, 40), size: area(e), bitmap: e.getAttribute('data-bitmap') === 'true', leaves: e.querySelectorAll('.wz-leaf').length, blur: !!e.querySelector('svg g[filter]') })); })()")));
  for (const [name, attr] of [['day', 'light'], ['night', 'dark']]) {
    await stand(attr, '');
    const events = [];
    const off = app.tap((method, params) => { if (method === 'Tracing.dataCollected') events.push(...params.value); });
    await app.cdp('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline', transferMode: 'ReportEvents' });
    await open();
    const done = app.waitEvent('Tracing.tracingComplete', 20000);
    await app.cdp('Tracing.end');
    await done;
    off();
    const sum = new Map();
    for (const e of events) if (e.ph === 'X' && e.dur) { const k = sum.get(e.name) || [0, 0]; k[0] += e.dur / 1000; k[1] += 1; sum.set(e.name, k); }
    console.log(`TRACE ${name} (${events.length} events): ` + [...sum].sort((a, b) => b[1][0] - a[1][0]).slice(0, 14).map(([n, [ms, c]]) => `${n} ${Math.round(ms)}ms/${c}`).join(', '));
  }
  return [];
});
for (const [name, list] of got) { const d = list.map((m) => m.done).filter((x) => x !== null).sort((a, b) => a - b); const f = list.map((m) => m.frames).sort((a, b) => a - b); console.log(`DAY-BACK ${name}: median ${d.length ? Math.round((d[1] + d[2]) / 2) : 'none'} ms (${d.map((x) => Math.round(x)).join(' ')}), frames ${f.join(' ')}`); }
console.log(good ? '\nDAY-BACK VERIFY: PASS (the measure was taken; the numbers are the answer)' : '\nDAY-BACK VERIFY: FAIL - the measure was not taken');
process.exit(good ? 0 : 1);
