// W1 (Nick's Flux review, Dec 21, 3:33 pm: "it gets up to top speed a little too fast. I should have to write at a quickish pace for a bit longer to get up to top speed, and top speed could definitely be faster than
// it is"; Fable 3:35 pm item 1: today's numbers and the new ones in the report). THE TUNNEL HOLDS A QUICKISH PACE A WHILE BEFORE THE TOP, AND THE TOP IS FASTER.
// Today (the numbers of `wirein-tunnel-ramp` and `-pace`, which stay): rate = 5 x keys a second / 12, so a writer at about 13 keys a second reaches the top of 5 about 4 s after she starts (1 s wait, then 90% in about 3 s).
// New: the same up to rate 3.0 (7.2 keys a second, about 86 words a minute); above it the speed climbs at most 0.4 a second, to a top of 8 at 14 keys a second.
// Flux, Wire In, 1366 x 768. She writes as fast as the harness can type (a key about every 70 ms) for 30 s. The corridor's speed is read from the animations' playbackRate calls (as `wirein-tunnel-ramp`).
//   C1  the quickish rate (2.8) comes as it did: within 6 s of her first key
//   C2  above rate 3 it climbs no faster than 0.6 a second over any second (the cap is 0.4; a tick's rounding is allowed for)
//   C3  it gets past today's top: it reaches 6.5 or more in the 30 s, and 90% of the rate her pace gives (3 + (keys a second - 7.2) x 5 / 6.8)
//   C4  it is held a while: from first reaching 3.0 to 90% of her pace's rate takes 8 s or more
//   C5  the key handler only stamps the time (read from the source: the K line of `wirein-tunnel-ramp` unchanged)
//   MUT the judges go RED on today's shape (to 5.0 in 4 s) and pass a held climb
// Run: node scripts/harness/wirein-tunnel-climb.mjs (from apps/desktop; Actions or the box).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
const { withHarness } = await import('../runtime-verify.mjs');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? '  ' + String(detail).slice(0, 900) : ''}`); };
const J = (v) => JSON.stringify(v);
const r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);
// one value per setting moment (a tick sets every animation at once)
const settings = (rates) => rates.reduce((a, [t, r]) => { if (!a.length || t - a[a.length - 1][0] > 60) a.push([t, r]); else a[a.length - 1][1] = r; return a; }, []);
const at = (s, t) => { let v = 0; for (const [x, r] of s) { if (x <= t) v = r; else break; } return v; };
const wantFor = (kps) => (kps <= 7.2 ? kps * (3 / 7.2) : Math.min(8, 3 + (kps - 7.2) * (5 / 6.8)));

// THE JUDGES, pure: s = [[ms from her first key, rate]...]
const firstAt = (s, level) => { const x = s.find(([, r]) => r >= level); return x ? x[0] : null; };
const C1 = (s) => { const t = firstAt(s, 2.8); return t != null && t <= 6000; };
const fastestClimb = (s) => { let m = 0; for (const [t, r] of s) { if (r < 3) continue; const later = at(s, t + 1000); m = Math.max(m, later - r); } return m; };
const C2 = (s) => fastestClimb(s) <= 0.6;
const topOf = (s) => s.reduce((m, [, r]) => Math.max(m, r), 0);
const C3 = (s, want) => topOf(s) >= 6.5 && topOf(s) >= 0.9 * want;
const heldMs = (s, want) => { const a = firstAt(s, 3.0), b = firstAt(s, 0.9 * want); return a != null && b != null ? b - a : null; };
const C4 = (s, want) => { const h = heldMs(s, want); return h != null && h >= 8000; };

const INSTRUMENT = `(() => { if (window.__w1) return; const I = window.__w1 = { rates: [], keys: [] };
  const inCor = (a) => { const tg = a.effect && a.effect.target; return !!(tg && tg.closest && tg.closest('[data-flux3-corridor]')); };
  const upr = Animation.prototype.updatePlaybackRate;
  Animation.prototype.updatePlaybackRate = function (r) { if (inCor(this)) I.rates.push([performance.now(), r]); return upr.call(this, r); };
  window.addEventListener('keydown', () => I.keys.push(performance.now()), true);
})()`;

try { await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 20000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: INSTRUMENT });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-theme','flux'); true");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'w1c', text: 'The tunnel waits for her.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await ev("localStorage.setItem('wrizo-mode-page-w1c', 'journal'); null");
  await ev("history.replaceState(null, '', '/#/page/w1c'); true");
  await app.reload();
  await soft("!!document.querySelector('[data-flux3-corridor]')");
  await soft("!document.querySelector('.wz-splash')");
  await sleep(4600);
  await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
  const WORDS = 'the river ran under the window of the room where she had left her coat ';
  let ti = 0;
  const end = Date.now() + 30000;
  while (Date.now() < end) { await app.typeKeys(WORDS[ti % WORDS.length]); ti += 1; await sleep(40); }
  const data = await ev('({ rates: window.__w1.rates.slice(), keys: window.__w1.keys.slice() })');
  const t0 = data.keys[0];
  const s = settings(data.rates).map(([t, r]) => [t - t0, r]).filter(([t]) => t >= 0);
  const steady = data.keys.filter((t) => t - t0 >= 8000);
  const kps = steady.length / ((steady[steady.length - 1] - steady[0]) / 1000);
  const want = wantFor(kps);
  console.log(`MEASURE ${J({ keys: data.keys.length, keysPerSecond: r2(kps), wantedRate: r2(want), top: r2(topOf(s)), to2_8: firstAt(s, 2.8), to3: firstAt(s, 3.0), to90: firstAt(s, 0.9 * want), heldMs: heldMs(s, want), fastestClimbPerSecond: r2(fastestClimb(s)) })}`);
  console.log('TRACE rate every 2 s: ' + J([...Array(15)].map((_, i) => [i * 2, r2(at(s, i * 2000))])));
  ok(`C1 the quickish rate comes as before (2.8 at ${firstAt(s, 2.8)} ms)`, C1(s), '');
  ok(`C2 above rate 3 it climbs at most 0.6 a second (fastest ${r2(fastestClimb(s))})`, C2(s), '');
  ok(`C3 it gets past today's top (reached ${r2(topOf(s))} of ${r2(want)} wanted at ${r2(kps)} keys a second)`, C3(s, want), '');
  ok(`C4 it is held a while: ${heldMs(s, want) == null ? 'never' : r2(heldMs(s, want) / 1000) + ' s'} from rate 3 to 90% of the pace's rate (8 s or more)`, C4(s, want), '');
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'flux3', 'FluxCorridor.tsx'), 'utf8').replace(/\r\n/g, '\n');
ok('C5 nothing on the key path: the key handler only stamps the time', /const onKey = \(e: KeyboardEvent\) => \{ if \(e\.key\.length === 1 \|\| e\.key === 'Enter' \|\| e\.key === 'Backspace'\) keys\.push\(performance\.now\(\)\); \};/.test(src));

// MUT: today's shape (to 5.0 in 4 s and no more) and a held climb (3.0 at 4 s, then 0.4 a second to 7.3)
const todays = [...Array(40)].map((_, i) => [i * 250, Math.min(5, i * 0.5)]);
const held = [...Array(120)].map((_, i) => [i * 250, i * 250 <= 4000 ? Math.min(3, i * 0.19) : Math.min(7.3, 3 + (i * 250 - 4000) / 1000 * 0.4)]);
const w = 7.3;
ok('MUT the judges go RED on today\'s shape (to 5.0 in 4 s) and pass a held climb to a faster top', !C2(todays) && !C3(todays, w) && !C4(todays, w) && C1(held) && C2(held) && C3(held, w) && C4(held, w), J({ todays: [C2(todays), C3(todays, w), C4(todays, w)], held: [C1(held), C2(held), C3(held, w), C4(held, w)] }));

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-TUNNEL-CLIMB PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-TUNNEL-CLIMB VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-TUNNEL-CLIMB VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
