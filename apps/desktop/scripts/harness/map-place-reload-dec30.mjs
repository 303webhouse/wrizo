// A PLACE NAMED ON TODAY'S MAP, THE WINDOW RELOADED AT ONCE (MAPS; Fable, Dec 30: "a place named, Enter, the window reloaded within three seconds, and the place was gone"). Three places, each reloaded after its own wait.
//   P1  reloaded 30 ms after Enter   P2  after 900 ms   P3  after 2500 ms: each place is still her Place Card, with those before it
// Run (from apps/desktop; dist-web built): node scripts/harness/map-place-reload-dec30.mjs
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push(pass); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; })()`);
  const press = async (sel, wait = 600) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  const places = () => ev("JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'md-b')?.boxes.filter((b) => b.kind === 'text' && !b.deletedAt).map((b) => b.text) ?? []");
  const loaded = async () => { await ev('window.__was = 1; null'); await app.reload(); await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner') && !document.querySelector('.wz-splash')", 'a new document, signed in', 45000); };

  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("location.hash = '#/'; null"); await sleep(300);
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-atlas','0'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'light', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await loaded();
  await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
    W.wrizoCreateJournalPage({ id: 'md-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [ { id: 'md-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at } ] });
    W.wrizoFlushNow(); return null; })()`);
  const names = ['Varn', 'Corrow', 'Ilk'];
  for (const [i, wait] of [30, 900, 2500].entries()) {
    await ev("location.hash = '#/page/md-b'; null");
    await until("!!document.querySelector('[data-beginning=draw], [data-map-tool=place]') && !document.querySelector('.wz-splash')", 'the map');
    await sleep(1200);
    if (await rect('[data-beginning=draw]')) await press('[data-beginning=draw]', 1200);
    const tray = await until("!!document.querySelector('[data-draw-tray], [data-map-tool=place]')", 'the brushes');
    if (i === 0) {   // a stroke of land first, as her map would have
      const c = await rect('.board-canvas');
      if (c) { await app.mouseMove(Math.round(c.l + .2 * c.w), Math.round(c.t + .19 * c.w)); await app.mouseDown(Math.round(c.l + .2 * c.w), Math.round(c.t + .19 * c.w)); for (let k = 1; k <= 20; k += 1) await app.mouseMove(Math.round(c.l + (.2 + .03 * k) * c.w), Math.round(c.t + .19 * c.w)); await app.mouseUp(Math.round(c.l + .8 * c.w), Math.round(c.t + .19 * c.w)); await sleep(3000); }
    }
    const tool = await press('[data-map-tool="place"]', 1800);
    const kind = await press('[data-draw-kind=town]', 800);
    const r = await rect('.board-canvas'), x = Math.round(r.l + (0.25 + i * 0.2) * r.w), y = Math.round(r.t + 0.19 * r.w);
    await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y);
    const asked = await until("!!document.querySelector('[data-draw-name]')", 'the name line');
    await sleep(200);
    if (asked) { await app.type(names[i]); await ev("document.querySelector('[data-draw-name]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); null"); }
    await sleep(wait);
    await loaded();
    await sleep(800);
    const got = await places();
    ok(`P${i + 1} reloaded ${wait} ms after Enter: the place is still hers`, asked && names.slice(0, i + 1).every((n) => got.includes(n)), { asked, got, tray, tool, kind, seen: await ev("[...document.querySelectorAll('[data-map-tool], [data-beginning], [data-draw-tool], [data-draw-kind], [data-draw-sheet]')].map((e) => e.dataset.mapTool || e.dataset.beginning || e.dataset.drawTool || e.dataset.drawKind || 'sheet:' + e.dataset.drawSheet)") });
  }
});

const fails = checks.filter((v) => !v).length, whole = fails === 0 && checks.length === 3;
console.log(whole ? `\nMAP-PLACE-RELOAD-DEC30 VERIFY: PASS (${checks.length} checks)` : `\nMAP-PLACE-RELOAD-DEC30 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-PLACE-RELOAD-DEC30 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(whole ? 0 : 1);
