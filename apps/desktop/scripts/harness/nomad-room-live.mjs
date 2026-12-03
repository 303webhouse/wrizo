// nomad-room-live.mjs - IS NOMAD'S ROOM ACTUALLY PAINTED? (Dec 3: it was not. The app's .desk-frame-host painted an opaque panel colour over #nomad-room and #nomad-sky, so the horizon and the ember of S1
// and the sky of S3b were in the page and never seen; the warm glow in the frames was the app's own goal glow. Every source-reading check passed.) This reads the screen's own stack, on a real Page:
//   R1  nothing between her page and the room paints an opaque background: at four places beside and under her words, every element above <body> there is see-through;
//   R2  the room and the sky are there, with the horizon, the ember, and the calm behind her words;
//   R3  the app's orange goal glow is not drawn in Nomad.
// Run: node scripts/harness/nomad-room-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
process.env.WS_FLOURISH = '1';   // the sky is Nomad's flourish; the driver pins flourishes off unless a file asks

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk' });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: 'nomad-room', text: 'the orchard held its light and the old trees stood '.repeat(12), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs("localStorage.setItem('wrizo-theme','nomad'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-mode-page-nomad-room','drafting'); history.replaceState(null,'','/?reorg=1&nomad=1#/page/nomad-room')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.waitFor("!!document.querySelector('#nomad-room') && !!document.querySelector('.nomad-calm')", { label: 'the room', timeout: 12000 }).catch(() => {});
  await sleep(2600);
  const seen = await app.evalJs(`(() => {
    const clear = (c) => c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
    const stack = (x, y) => { const out = []; for (let el = document.elementFromPoint(x, y); el && el !== document.body && el !== document.documentElement; el = el.parentElement) { const s = getComputedStyle(el); if (!clear(s.backgroundColor)) out.push(String(el.className || el.tagName).slice(0, 60) + ' ' + s.backgroundColor); } return out; };
    const ed = document.querySelector('.forward-only-editor').getBoundingClientRect();
    const at = [[Math.round(ed.left - 150), 420], [Math.round(ed.right + 150), 420], [Math.round(ed.left - 150), 600], [Math.round(ed.left + ed.width / 2), 640]];
    const glow = document.querySelector('.wz-goal-glow');
    return { covered: at.map(([x, y]) => [x, y, stack(x, y)]).filter((r) => r[2].length), room: !!document.querySelector('#nomad-room .nomad-horizon') && !!document.querySelector('#nomad-room .nomad-ember'), sky: !!document.querySelector('#nomad-sky svg.nomad-sky'), calm: !!document.querySelector('#nomad-sky .nomad-calm'),
      glow: !!glow && getComputedStyle(glow).display !== 'none' };
  })()`);
  ok('R1 nothing between her page and the room paints an opaque background', seen.covered.length === 0, JSON.stringify(seen.covered));
  ok('R2 the room (horizon, ember), the sky and the calm are all there', seen.room && seen.sky && seen.calm, JSON.stringify({ room: seen.room, sky: seen.sky, calm: seen.calm }));
  ok('R3 the app\'s orange goal glow is not drawn in Nomad', !seen.glow, JSON.stringify({ glow: seen.glow }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 3 ? 'NOMAD-ROOM-LIVE VERIFY: PASS (3 checks)' : `NOMAD-ROOM-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 3 ? 0 : 1);
