// Wire In's slow-down (Fable, Dec 22, 10:03 pm): (1) after her last key the tunnel goes on climbing for about a second (3.1 to 3.6): hold it from the first 0.6 s without a key. (2) From the new top (8) the slow-down
// still takes 3 s, so one quarter-second step drops 1.2: let it take longer from a higher speed, so no step is over 0.6. The bar is Nick's words of Nov 26: "a false stop and then lurches".
// Flux, Wire In, 1366 x 768. Two stops: in the climb (6 keys a second for 9 s, about rate 5.5) and at the top (6 keys a second for 22 s, at 8). The speed is read from the animations' playbackRate calls and the real
// motion from a frame animation's currentTime (as `wirein-tunnel-ramp`); a key's time is its keydown's.
//   T1  from 0.6 s after her last key the speed never goes up: no setting is over the one standing at 0.6 s
//   T2  no step down over 0.6 between two settings after her last key, the last one to rest included
//   T3  it only ever falls from her last key on, but for the climb's own first 0.6 s (no false stop, no lurch: no setting is over the one before it)
//   T4  [successor, Fable, Dec 23, 8:15 am: "At rest within 6 s of her last key from the top, and within 5 from the climb"; the flatter middle, a buffer of 1.4 s] from the top the fall is longer: at least 3.2 s from its
//       first drop to rest, and at rest within 6.3 s of her last key (a late tick allowed for); from the climb within 5.3 s. PARKED, as it stood: "at least 4.5 s from its first drop to rest, and at rest within 10 s of her last key"
//   T5  it rests on a slot (the video's picture, within 8 ms of its 1.1 s step) without a jump (the last correction under 40 ms)
//   K   nothing on the key path: the key handler only stamps the time (read from the source)
//   MUT the judges go RED on a climb that goes on after the stop, on a 1.2 step, on a lurch and on a 3 s fall from 8, and pass a stop that holds and then falls in small steps
// Run: node scripts/harness/wirein-tunnel-stop.mjs (from apps/desktop; Actions or the box).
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
const STEP = 1100;   // a frame's step, ms of animation time
const HOLD = 600;    // her last key + this: from here the speed never goes up
const settings = (rates) => rates.reduce((a, [t, r]) => { if (!a.length || t - a[a.length - 1][0] > 60) a.push([t, r]); else a[a.length - 1][1] = r; return a; }, []);
const at = (s, t) => { let v = 0; for (const [x, r] of s) { if (x <= t) v = r; else break; } return v; };

// THE JUDGES, pure: s = [[ms from her first key, rate]...], last = her last key's time
const riseAfter = (s, last) => { const stood = at(s, last + HOLD); return s.reduce((m, [t, r]) => (t > last + HOLD ? Math.max(m, r - stood) : m), 0); };
const biggestDrop = (s, last) => { let prev = at(s, last), m = 0; for (const [t, r] of s) { if (t <= last) continue; m = Math.max(m, prev - r); prev = r; } return m; };
const biggestLurch = (s, last) => { let prev = at(s, last + HOLD), m = 0; for (const [t, r] of s) { if (t <= last + HOLD) continue; m = Math.max(m, r - prev); prev = r; } return m; };
const fall = (s, last) => { const top = at(s, last + HOLD); const drop = s.find(([t, r]) => t > last && r < top * 0.95); const rest = s.find(([t, r]) => t > last && r === 0); return drop && rest ? { ramp: rest[0] - drop[0], rest: rest[0] - last } : { ramp: null, rest: null }; };
const T1 = (s, last) => riseAfter(s, last) <= 0.01;
const T2 = (s, last) => biggestDrop(s, last) <= 0.6;
const T3 = (s, last) => biggestLurch(s, last) <= 0.02;
// PARKED (its successor under it): const T4 = (s, last) => { const f = fall(s, last); return f.ramp != null && f.ramp >= 4500 && f.rest <= 10000; };
const T4 = (s, last) => { const f = fall(s, last); return f.ramp != null && f.ramp >= 3200 && f.rest <= 6300; };
const T4b = (s, last) => { const f = fall(s, last); return f.rest != null && f.rest <= 5300; };

const INSTRUMENT = `(() => { if (window.__st) return; const I = window.__st = { rates: [], keys: [], motion: [], snaps: [] };
  const inCor = (a) => { const tg = a.effect && a.effect.target; return !!(tg && tg.closest && tg.closest('[data-flux3-corridor]')); };
  const upr = Animation.prototype.updatePlaybackRate;
  Animation.prototype.updatePlaybackRate = function (r) { if (inCor(this)) I.rates.push([performance.now(), r]); return upr.call(this, r); };
  const d = Object.getOwnPropertyDescriptor(Animation.prototype, 'currentTime');
  Object.defineProperty(Animation.prototype, 'currentTime', { configurable: true, enumerable: true, get: d.get, set: function (v) { if (inCor(this)) I.snaps.push([performance.now(), v - d.get.call(this), v]); d.set.call(this, v); } });
  window.addEventListener('keydown', () => I.keys.push(performance.now()), true);
  let anim = null;
  setInterval(() => { const c = document.querySelector('[data-flux3-corridor]'); if (!c) return; if (!anim || !anim.effect || !anim.effect.target.isConnected) anim = c.getAnimations({ subtree: true }).find((a) => 'animationName' in a && a.effect.getTiming().iterations === Infinity) || null; if (anim) I.motion.push([performance.now(), d.get.call(anim)]); }, 100);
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
  await ev(`window.wrizoCreateJournalPage(${J({ id: 'stp', text: 'The tunnel waits for her.', createdAt: new Date().toISOString(), origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); true`);
  await ev("localStorage.setItem('wrizo-mode-page-stp', 'journal'); null");
  await ev("history.replaceState(null, '', '/#/page/stp'); true");
  await app.reload();
  await soft("!!document.querySelector('[data-flux3-corridor]')");
  await soft("!document.querySelector('.wz-splash')");
  await sleep(4600);
  await ev("document.querySelector('.forward-only-editor').focus({ preventScroll: true }); true");
  let ti = 0;
  // one stop: she writes on a clock for `ms`, then 13 s of quiet
  const stop = async (name, kps, ms) => {
    await ev('window.__st.rates.length = 0; window.__st.keys.length = 0; window.__st.motion.length = 0; window.__st.snaps.length = 0; true');
    const t0 = Date.now(), gap = 1000 / kps;
    for (let n = 0; Date.now() - t0 < ms; n += 1) {
      const wait = t0 + n * gap - Date.now();
      if (wait > 0) await sleep(wait);
      await app.typeKeys(WORDS[ti % WORDS.length]); ti += 1;
    }
    await sleep(13000);
    const data = await ev('({ rates: window.__st.rates.slice(), keys: window.__st.keys.slice(), motion: window.__st.motion.slice(), snaps: window.__st.snaps.slice() })');
    const first = data.keys[0], last = data.keys[data.keys.length - 1] - first;
    const s = settings(data.rates).map(([t, r]) => [t - first, r]).filter(([t]) => t >= 0);
    const rested = data.motion.length ? data.motion[data.motion.length - 1] : null;
    const off = rested ? Math.min(rested[1] % STEP, STEP - (rested[1] % STEP)) : null;
    const jump = Math.max(0, ...data.snaps.map(([, j]) => Math.abs(j)));
    runs[name] = { s, last, off, jump };
    console.log(`MEASURE ${name} ${J({ stoppedAt: r2(at(s, last)), standingAt600: r2(at(s, last + HOLD)), rise: r2(riseAfter(s, last)), biggestDrop: r2(biggestDrop(s, last)), lurch: r2(biggestLurch(s, last)), fall: fall(s, last), offSlot: r2(off), jump: r2(jump) })}`);
    console.log(`TRACE ${name} from her last key, ms then speed: ` + J(s.filter(([t]) => t >= last - 600).map(([t, r]) => [Math.round(t - last), r2(r)])));
    console.log(`CURVE ${name} ` + J(s.map(([t, r]) => [Math.round(t), r2(r)])) + ` LAST ${Math.round(last)}`);
  };
  await stop('climb', 6, 9000);
  await stop('top', 6, 22000);
}); } catch (e) { console.log('HARNESS ERROR', e && e.stack || e); ok('HARNESS ' + String(e && e.message || e).slice(0, 300), false); }

const R = (n) => runs[n] || { s: [], last: 0, off: null, jump: null };
const c = R('climb'), t = R('top');
ok(`T1 from 0.6 s after her last key the speed never goes up (in the climb: ${r2(at(c.s, c.last + HOLD))} at 0.6 s, rose ${r2(riseAfter(c.s, c.last))}; at the top: rose ${r2(riseAfter(t.s, t.last))})`,
  c.s.length > 0 && t.s.length > 0 && at(c.s, c.last) > 3.5 && at(c.s, c.last) < 7.5 && T1(c.s, c.last) && T1(t.s, t.last), '');
ok(`T2 no step down over 0.6 (biggest ${r2(biggestDrop(c.s, c.last))} stopped in the climb, ${r2(biggestDrop(t.s, t.last))} stopped at ${r2(at(t.s, t.last))})`, c.s.length > 0 && at(t.s, t.last) >= 7.9 && T2(c.s, c.last) && T2(t.s, t.last), '');
ok(`T3 it only ever falls after 0.6 s: no false stop and no lurch (biggest rise ${r2(biggestLurch(c.s, c.last))} and ${r2(biggestLurch(t.s, t.last))})`, c.s.length > 0 && t.s.length > 0 && T3(c.s, c.last) && T3(t.s, t.last), '');
ok(`T4 from the top the fall is longer: ${r2(fall(t.s, t.last).ramp == null ? null : fall(t.s, t.last).ramp / 1000)} s from first drop to rest (3.2 or more), at rest ${r2(fall(t.s, t.last).rest == null ? null : fall(t.s, t.last).rest / 1000)} s after her last key (6.3 at most); from the climb at rest ${r2(fall(c.s, c.last).rest == null ? null : fall(c.s, c.last).rest / 1000)} s after it (5.3 at most)`, T4(t.s, t.last) && T4b(c.s, c.last), '');
ok(`T5 at rest on a slot (${r2(c.off)} and ${r2(t.off)} ms off), without a jump (largest correction ${r2(c.jump)} and ${r2(t.jump)} ms)`, c.off != null && t.off != null && c.off <= 8 && t.off <= 8 && c.jump <= 40 && t.jump <= 40, '');

const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'flux3', 'FluxCorridor.tsx'), 'utf8').replace(/\r\n/g, '\n');
ok('K nothing on the key path: the key handler only stamps the time', /const onKey = \(e: KeyboardEvent\) => \{ if \(e\.key\.length === 1 \|\| e\.key === 'Enter' \|\| e\.key === 'Backspace'\) keys\.push\(performance\.now\(\)\); \};/.test(src));

// MUT: her last key at 10 000; the made-up shapes of the two faults and of a stop that holds and then falls gently from 8
const line = (from, pts) => pts.map(([t, r]) => [from + t, r]);
const L = 10000;
const climbsOn = line(L, [[-250, 3.1], [0, 3.1], [250, 3.2], [500, 3.3], [750, 3.4], [1000, 3.5], [1250, 3.6], [2000, 3.2], [2500, 0]]);
const bigStep = line(L, [[-250, 8], [0, 8], [2000, 8], [2250, 7.6], [2500, 6.4], [3000, 3], [3500, 0]]);
const lurch = line(L, [[-250, 5], [0, 5], [1000, 5], [2250, 4.5], [2500, 4], [2750, 4.4], [3000, 3], [3500, 0]]);
const short3 = line(L, [[0, 8], [2000, 8], ...[...Array(12)].map((_, i) => [2250 + i * 250, Math.max(0, 8 - (i + 1) * 0.55)]), [5250, 0]]);
const good = line(L, [[-250, 8], [0, 8], [2000, 8], ...[...Array(21)].map((_, i) => [2250 + i * 250, Math.max(0, 8 - 8 * (((i + 1) / 21) ** 2) * (3 - 2 * ((i + 1) / 21)))]), [7750, 0]]);   // the stop of Dec 23, 8:10 am: gentle, and too long now
const quick = line(L, [[-250, 8], [0, 8], [1400, 8], [1650, 7.8], [1900, 7.3], ...[...Array(12)].map((_, i) => [2150 + i * 250, 7.3 - (i + 1) * 0.57]), [5150, 0.3], [5550, 0]]);
ok('MUT the judges go RED on a climb after the stop, on a 1.2 step, on a lurch, on a 3 s fall from 8 and on a stop that takes 7.7 s; they pass a hold and an even fall at rest in 5.6 s',
  !T1(climbsOn, L) && !T2(bigStep, L) && !T3(lurch, L) && !T4(short3, L) && T1(good, L) && T2(good, L) && T3(good, L) && !T4(good, L) && T1(quick, L) && T2(quick, L) && T3(quick, L) && T4(quick, L),
  J({ climbsOn: T1(climbsOn, L), bigStep: T2(bigStep, L), lurch: T3(lurch, L), short3: T4(short3, L), good: [T1(good, L), T2(good, L), T3(good, L), T4(good, L)], goodDrop: r2(biggestDrop(good, L)), goodFall: fall(good, L), quick: [T1(quick, L), T2(quick, L), T3(quick, L), T4(quick, L)], quickDrop: r2(biggestDrop(quick, L)), quickFall: fall(quick, L) }));

const bad = checks.filter((x) => !x.pass).length;
if (process.env.HARNESS_PARKED === '1') console.log('\nWIREIN-TUNNEL-STOP PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(bad ? `\nWIREIN-TUNNEL-STOP VERIFY: FAIL - ${bad}/${checks.length} failed` : `\nWIREIN-TUNNEL-STOP VERIFY: PASS (${checks.length} checks)`);
process.exit(bad ? 1 : 0);
