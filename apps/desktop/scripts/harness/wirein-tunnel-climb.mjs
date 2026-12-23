// W1 (Nick's Flux review, Dec 21, 3:33 pm: "it gets up to top speed a little too fast. I should have to write at a quickish pace for a bit longer to get up to top speed, and top speed could definitely be faster than
// it is"; Fable Dec 22, 7:05 and 9:25 am: THE TOP IS EARNED BY HOLDING, not by being faster than people type). A QUICKISH PACE HELD CLIMBS TO A TOP OF 8; A BREATH OF 2 S DROPS NOTHING; UNDER THE PACE IT IS AS BEFORE.
// Today (the numbers of `wirein-tunnel-ramp` and `-pace`, which stay): rate = 5 x keys a second / 12, so the top of 5 needs 12 keys a second and comes about 4 s after she starts (1 s wait, then 90% in about 3 s).
// New: the same up to rate 3.0. From there, while her WRITING pace (keys a second over the time she is writing, a breath counted out) is 5.5 or more (about 66 words a minute), the target is 8.0 whatever the pace and
// the speed climbs 0.4 a second toward it. A breath of up to 1.4 s drops nothing (2 s until Dec 23). Under 5.5 it is the old slope (5 rate to 12 keys a second).
// Flux, Wire In, 1366 x 768. She writes on a clock (a key every 1/pace second, however long the harness takes to send it); the corridor's speed is read from the animations' playbackRate calls (as `wirein-tunnel-ramp`).
//   C1  6 keys a second, held 30 s: the quickish rate (2.8) comes as it did, within 6 s of her first key
//   C2  above rate 3 it climbs no faster than 0.6 a second over any second (the cap is 0.4; a tick's rounding is allowed for)
//   C3  6 keys a second, held, reaches 8.0 between 14 and 19 s after her first key (Fable's line)
//   C4  9.3 keys a second (about 112 words a minute, the pace Fable measured on): it reaches 8.0 between 14 and 19 s too: the top is the same whatever the pace, only the holding earns it
//   C5  [successor, Fable, Dec 23, 8:15 am: "The buffer is 1.4 s, not 2.2 ... In a held climb too"] a breath of 1.2 s at 9 s into the run (6 keys a second) drops nothing: the speed a moment after it is not under the speed before
//       it by more than 0.1, and 8.0 still comes by 19 s plus the breath; one of 1.8 s, a little too long, costs at most 1.2 of speed (it stops falling at her first key back) and 8.0 comes within 5 s more.
//       PARKED, as it stood: "a breath of 1.8 s at 9 s into the run (6 keys a second) drops nothing"
//   C6  4.5 keys a second (under 5.5), 25 s: as before: never over 2.3 (the old slope gives 1.9), however long it is held
//   C7  the key handler only stamps the time (read from the source: the K line of `wirein-tunnel-ramp` unchanged)
//   MUT the judges go RED on today's shape (to 5.0 in 4 s), on the first build of W1 (settled at 4.5 at 9.3 keys a second), on a speed that falls in a breath, and pass a held climb to 8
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

// THE JUDGES, pure: s = [[ms from her first key, rate]...]
const firstAt = (s, level) => { const x = s.find(([, r]) => r >= level); return x ? x[0] : null; };
const C1 = (s) => { const t = firstAt(s, 2.8); return t != null && t <= 6000; };
const fastestClimb = (s) => { let m = 0; for (const [t, r] of s) { if (r < 3) continue; const later = at(s, t + 1000); m = Math.max(m, later - r); } return m; };
const C2 = (s) => fastestClimb(s) <= 0.6;
const topOf = (s) => s.reduce((m, [, r]) => Math.max(m, r), 0);
const topAt = (s, lo, hi) => { const t = firstAt(s, 7.95); return t != null && t >= lo && t <= hi; };
const C3 = (s) => topAt(s, 14000, 19000);
const lowIn = (s, a, b) => s.reduce((m, [t, r]) => (t >= a && t <= b ? Math.min(m, r) : m), 99);
const C5b = (s, breathAt, breathMs) => { const before = at(s, breathAt), t = firstAt(s, 7.95); return before - lowIn(s, breathAt, breathAt + breathMs + 4000) <= 1.2 && t != null && t <= 24000 + breathMs; };
const C5 = (s, breathAt, breathMs) => { const before = at(s, breathAt), after = at(s, breathAt + breathMs + 600); const t = firstAt(s, 7.95); return after >= before - 0.1 && t != null && t <= 19000 + breathMs; };
const C6 = (s) => topOf(s) <= 2.3;

const INSTRUMENT = `(() => { if (window.__w1) return; const I = window.__w1 = { rates: [], keys: [] };
  const inCor = (a) => { const tg = a.effect && a.effect.target; return !!(tg && tg.closest && tg.closest('[data-flux3-corridor]')); };
  const upr = Animation.prototype.updatePlaybackRate;
  Animation.prototype.updatePlaybackRate = function (r) { if (inCor(this)) I.rates.push([performance.now(), r]); return upr.call(this, r); };
  window.addEventListener('keydown', () => I.keys.push(performance.now()), true);
})()`;

const WORDS = 'the river ran under the window of the room where she had left her coat ';
const runs = {};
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
  let ti = 0;
  // one run: she writes `kps` keys a second on a clock for `ms`, with an optional breath of `breath` ms at `breathAt` ms in; then 12 s of quiet so the tunnel is at rest again
  const write = async (name, kps, ms, breathAt = null, breath = 0) => {
    await ev('window.__w1.rates.length = 0; window.__w1.keys.length = 0; true');
    const t0 = Date.now(), gap = 1000 / kps;
    let n = 0, lost = 0;
    while (Date.now() - t0 < ms) {
      const due = t0 + n * gap + (breathAt != null && n * gap >= breathAt ? breath : 0);
      const wait = due - Date.now();
      if (wait > 0) await sleep(wait); else lost += 1;
      await app.typeKeys(WORDS[ti % WORDS.length]); ti += 1; n += 1;
    }
    const data = await ev('({ rates: window.__w1.rates.slice(), keys: window.__w1.keys.slice() })');
    await sleep(12000);
    const first = data.keys[0];
    const s = settings(data.rates).map(([t, r]) => [t - first, r]).filter(([t]) => t >= 0);
    const span = (data.keys[data.keys.length - 1] - first) / 1000;
    runs[name] = { s, kps: data.keys.length / span, keys: data.keys.length, lost };
    console.log(`MEASURE ${name} ${J({ keysPerSecond: r2(runs[name].kps), keys: data.keys.length, late: lost, top: r2(topOf(s)), to2_8: firstAt(s, 2.8), to3: firstAt(s, 3.0), to8: firstAt(s, 7.95), fastestClimbPerSecond: r2(fastestClimb(s)) })}`);
    console.log(`TRACE ${name} rate every 2 s: ` + J([...Array(Math.ceil(ms / 2000))].map((_, i) => [i * 2, r2(at(s, i * 2000))])));
  };
  await write('six', 6, 30000);
  await write('nine', 9.3, 26000);
  await write('breath', 6, 30000, 9000, 1200);
  await write('longer', 6, 30000, 9000, 1800);   // C5's second half
  await write('under', 4.5, 25000);
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const R = (n) => (runs[n] && runs[n].s) || [];
ok(`C1 6 keys a second held: the quickish rate comes as before (2.8 at ${firstAt(R('six'), 2.8)} ms)`, C1(R('six')), '');
ok(`C2 above rate 3 it climbs at most 0.6 a second (fastest ${r2(fastestClimb(R('six')))} at 6 keys, ${r2(fastestClimb(R('nine')))} at 9.3)`, C2(R('six')) && C2(R('nine')), '');
ok(`C3 6 keys a second (${r2(runs.six && runs.six.kps)} measured), held, reaches 8.0 between 14 and 19 s (at ${firstAt(R('six'), 7.95)} ms)`, C3(R('six')), '');
ok(`C4 9.3 keys a second (${r2(runs.nine && runs.nine.kps)} measured) reaches 8.0 between 14 and 19 s too (at ${firstAt(R('nine'), 7.95)} ms)`, C3(R('nine')), '');
ok(`C5 a breath of 1.2 s at 9 s drops nothing (${r2(at(R('breath'), 9000))} before, ${r2(at(R('breath'), 9000 + 1200 + 600))} after) and 8.0 comes by 20.2 s (at ${firstAt(R('breath'), 7.95)} ms); one of 1.8 s costs ${r2(at(R('longer'), 9000) - lowIn(R('longer'), 9000, 14800))} at most (1.2 or less) and 8.0 comes by 25.8 s (at ${firstAt(R('longer'), 7.95)} ms)`, C5(R('breath'), 9000, 1200) && C5b(R('longer'), 9000, 1800), '');
ok(`C6 4.5 keys a second, held 25 s: as before, never over 2.3 (top ${r2(topOf(R('under')))})`, !!runs.under && C6(R('under')), '');

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'flux3', 'FluxCorridor.tsx'), 'utf8').replace(/\r\n/g, '\n');
ok('C7 nothing on the key path: the key handler only stamps the time', /const onKey = \(e: KeyboardEvent\) => \{ if \(e\.key\.length === 1 \|\| e\.key === 'Enter' \|\| e\.key === 'Backspace'\) keys\.push\(performance\.now\(\)\); \};/.test(src));

// MUT: today's shape (to 5.0 in 4 s and no more), the first build of W1 (3 at 4 s, then to 4.5 and settled), a speed that falls in a breath, and a held climb (3 at about 4 s, 0.4 a second to 8)
const todays = [...Array(120)].map((_, i) => [i * 250, Math.min(5, i * 0.5)]);
const settled = [...Array(120)].map((_, i) => [i * 250, i * 250 <= 4000 ? Math.min(3, i * 0.19) : Math.min(4.5, 3 + (i * 250 - 4000) / 1000 * 0.4)]);
const heldClimb = (breathDrop = 0) => [...Array(120)].map((_, i) => { const t = i * 250; const r = t <= 4000 ? Math.min(3, i * 0.19) : Math.min(8, 3 + (t - 4000) / 1000 * 0.4); return [t, t >= 9500 && t <= 11500 ? r - breathDrop : r]; });
const good = heldClimb(), dips = heldClimb(1.2);
ok('MUT the judges go RED on today\'s shape (5.0 in 4 s), on the first build (settled at 4.5), and on a speed that falls in a breath; they pass a held climb to 8 that reaches it at 16 s',
  !C3(todays) && !C2(todays) && !C3(settled) && C1(good) && C2(good) && C3(good) && C5(good, 9000, 1800) && !C5(dips, 9000, 1800) && C6([[0, 2.0], [9000, 2.2]]) && !C6(good),
  J({ todays: [C2(todays), C3(todays)], settled: [C3(settled)], good: [C1(good), C2(good), C3(good), C5(good, 9000, 1800)], dips: [C5(dips, 9000, 1800)] }));

const bad = checks.filter((c) => !c.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-TUNNEL-CLIMB PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-TUNNEL-CLIMB VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-TUNNEL-CLIMB VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
