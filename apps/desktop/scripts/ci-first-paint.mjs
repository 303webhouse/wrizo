// VISUAL-B, Dec 16 (Fable 6:19 pm, item 2): Arbor's front door, first paint timed end to end against main, on one Actions runner.
// Check-only; it never rides a train. Run from the tooling checkout's apps/desktop:
//   node scripts/ci-first-paint.mjs --a <main dist-web> --b <tip dist-web> --out <dir>
// Each trial is a cold load (cache off and cleared) of the signed-out front door, Arbor, night page, 1366 x 768. The two builds take turns in rounds.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { withHarness } from './runtime-verify.mjs';

const arg = (name, dflt) => { const i = process.argv.indexOf('--' + name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : dflt; };
const DIST = { main: path.resolve(arg('a')), tip: path.resolve(arg('b')) };
const OUT = path.resolve(arg('out', 'first-paint-out'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROUNDS = 4;
const PER = 5;
const NETS = {
  local: { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
  home: { offline: false, latency: 40, downloadThroughput: 10e6 / 8, uploadThroughput: 5e6 / 8 },
};

// Runs in every new document before the app: records when the splash first exists, when a door first takes a pointer at full opacity, and when the splash is gone.
const PROBE = `(() => {
  if (window.__fp) return;
  const fp = window.__fp = { fcp: null, splash: null, door: null, gone: null };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') fp.fcp = e.startTime; }).observe({ type: 'paint', buffered: true }); } catch {}
  const shown = (el) => { let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= Number(s.opacity); } return o; };
  const tick = () => {
    const t = performance.now();
    const sp = document.querySelector('.wz-splash');
    if (sp && fp.splash === null) fp.splash = t;
    if (!sp && fp.splash !== null && fp.gone === null) fp.gone = t;
    if (fp.door === null && fp.splash !== null && !sp) {
      const b = document.querySelector('.arbor2-front-doors button.arbor2-door:not([disabled])');
      if (b && shown(b) > 0.98) {
        const r = b.getBoundingClientRect();
        const hit = r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
        if (hit && (hit === b || b.contains(hit))) fp.door = t;
      }
    }
    if (fp.door === null) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();`;

const rows = [];
const runSet = (build, net, round) => withHarness(async (app) => {
  const origin = await app.evalJs('location.origin');
  const search = await app.evalJs('location.search');
  await app.emulateDpr(1, 1366, 768);
  await app.cdp('Network.enable');
  await app.cdp('Network.setCacheDisabled', { cacheDisabled: true });
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1');
    localStorage.setItem('wrizo-theme-prefs', ${JSON.stringify(JSON.stringify({ voice: 'serif', page: 'dark', fade: 'on' }))});
    localStorage.setItem('wrizo-theme', 'plateau'); true`);
  for (let i = 0; i < PER + 1; i++) {
    await app.cdp('Page.navigate', { url: 'about:blank' });
    await sleep(500);
    await app.cdp('Network.clearBrowserCache');
    await app.cdp('Network.emulateNetworkConditions', NETS[net]);
    await app.cdp('Page.navigate', { url: `${origin}/${search}#/` });
    let fp = null;
    for (let w = 0; w < 300; w++) {
      await sleep(200);
      try { fp = await app.evalJs('window.__fp ? JSON.parse(JSON.stringify(window.__fp)) : null'); } catch { fp = null; }
      if (fp && fp.door !== null) break;
    }
    const theme = await app.evalJs("document.documentElement.getAttribute('data-theme')");
    const row = { build, net, round, i, theme, ...(fp || {}) };
    if (i > 0) rows.push(row);   // the first load of each browser is a warm-up
    console.log(JSON.stringify(row) + (i === 0 ? '  (warm-up, not counted)' : ''));
  }
}, { dist: DIST[build], room: 'night', verifyRows: false });

process.env.WS_ANON = '1';
mkdirSync(OUT, { recursive: true });
for (const net of Object.keys(NETS)) {
  for (let round = 0; round < ROUNDS; round++) {
    const order = round % 2 ? ['tip', 'main'] : ['main', 'tip'];
    for (const build of order) await runSet(build, net, round);
  }
}

const med = (xs) => { const s = [...xs].sort((x, y) => x - y); const m = s.length >> 1; return s.length ? Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null; };
const lines = ['| network | build | loads | first paint (median, ms) | fastest-slowest | splash on screen (ms) | a door takes a click (median, ms) |', '|---|---|---|---|---|---|---|'];
let bad = 0;
for (const net of Object.keys(NETS)) for (const build of ['main', 'tip']) {
  const all = rows.filter((r) => r.net === net && r.build === build);
  const good = all.filter((r) => r.theme === 'plateau' && [r.fcp, r.splash, r.door].every((v) => typeof v === 'number'));
  bad += all.length - good.length;
  const f = good.map((r) => Math.round(r.fcp)).sort((x, y) => x - y);
  lines.push(`| ${net} | ${build} | ${good.length}/${all.length} | ${med(f)} | ${f[0]}-${f[f.length - 1]} | ${med(good.map((r) => r.splash))} | ${med(good.map((r) => r.door))} |`);
}
console.log('\n' + lines.join('\n'));
writeFileSync(path.join(OUT, 'summary.md'), lines.join('\n') + '\n');
writeFileSync(path.join(OUT, 'loads.json'), JSON.stringify(rows, null, 2) + '\n');
console.log(bad ? `FIRST-PAINT: ${bad} load(s) incomplete` : `FIRST-PAINT: all ${rows.length} loads complete`);
process.exit(bad ? 1 : 0);
