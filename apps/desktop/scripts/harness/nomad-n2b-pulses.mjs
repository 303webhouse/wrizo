// nomad-n2b-pulses.mjs - THE FIRST TIME (round 2, B; picture 02: "Every point of light is ringed in two soft pulses, left then right, about 1.6 s in all, with 'Front Menu' and 'Back Menu' named
// once. The rings are pale, not orange. It plays once. With reduced motion the rings hold for 3 s."). Nomad by day at 2560 x 1250, her Page opened for the first time on this device; what is on screen
// is sampled every 50 ms in the page (a counted recorder: 140 looks), then read:
//   P0  premise: Nomad by day, her Page, doors on both sides, and the first time played (the recorder saw it)
//   P1  the left side first: its doors ringed (a ring drawn round them) and "Front Menu" named beside it, while no right door is ringed
//   P2  then the right side: its doors ringed and "Back Menu" named, the left side's ring and name gone
//   P3  about 1.6 s in all (1.2 to 2.2 s from the first ring to the last), then no ring and no name
//   P4  the ring is pale, not orange: never her act colour (--nomad-act), and softened (its alpha under 1)
//   P5  it plays once: after a reload, her Page again, nothing ringed or named for 3 s
//   P6  with reduced motion (the flag cleared): both sides ringed and named at once, nothing moving, held 2.6 to 3.6 s, then gone
// Run: node scripts/harness/nomad-n2b-pulses.mjs   (from apps/desktop, dist-web built; the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (x) => JSON.stringify(x);
const PAGE = 'nomad-pulses';
const EXPECTED = 7;
const W = 2560, H = 1250;
const FLAG = 'wrizo-nomad-doors-named';
// the recorder: every 50 ms, 140 looks, what the doors layer shows; written onto window.__n2b
const RECORD = `(() => { const out = []; window.__n2b = out; const t0 = performance.now(); let n = 0;
  const ring = (d) => { if (!d) return null; const g = d.querySelector('.nomad-door-ring'); if (!g) return { style: 'none', color: null, anim: 'none', op: 0 }; const s = getComputedStyle(g); return { style: 'ring', color: s.color, anim: s.animationName, op: parseFloat(s.opacity), bg: s.backgroundImage.slice(0, 40) }; };
  const look = () => { const L = document.querySelector('.nomad-doors'); const doors = [...document.querySelectorAll('.nomad-door')].filter((d) => d.getBoundingClientRect().width > 0);
    const left = doors.find((d) => d.getAttribute('data-side') === 'left'), right = doors.find((d) => d.getAttribute('data-side') === 'right');
    const names = [...document.querySelectorAll('.nomad-door-name')].filter((e) => parseFloat(getComputedStyle(e).opacity) > 0.05).map((e) => [e.getAttribute('data-side'), e.textContent]);
    out.push({ t: Math.round(performance.now() - t0), intro: L ? L.getAttribute('data-intro') : null, left: ring(left), right: ring(right), names, doors: doors.length });
    n += 1; if (n < 140) setTimeout(look, 50); };
  look(); })()`;
const drawn = (r) => !!r && r.style === 'ring' && r.op > 0.05;
const alphaOf = (c) => { const s = /\/\s*([\d.]+)\s*\)$/.exec(c || ''); if (s) return parseFloat(s[1]); const m = /rgba?\(([^)]*)\)/.exec(c || ''); if (!m) return 1; const p = m[1].split(',').map((x) => parseFloat(x)); return p.length > 3 ? p[3] : 1; };

await withHarness(async (app) => {
  await app.emulateDpr(1, W, H);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${J({ id: PAGE, text: 'The morning light came in low across the table. '.repeat(30), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); localStorage.removeItem('${FLAG}'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  const flag0 = await app.evalJs(`localStorage.getItem('${FLAG}')`);
  // her Page for the first time, the recorder started in the same breath
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); ${RECORD}; location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await sleep(7600);
  const rec = await app.evalJs('window.__n2b || []');
  const worn = await app.evalJs("[document.documentElement.getAttribute('data-theme'), document.documentElement.getAttribute('data-nomad-room')]");
  const sides = await app.evalJs("[...new Set([...document.querySelectorAll('.nomad-door')].filter((d) => d.getBoundingClientRect().width > 0).map((d) => d.getAttribute('data-side')))]");
  const lit = rec.filter((s) => s.intro);
  ok('P0 premise: Nomad by day, her Page, doors on both sides, and the first time played', worn[0] === 'nomad' && worn[1] === 'light' && sides.includes('left') && sides.includes('right') && flag0 === null && lit.length > 0, J({ worn, sides, flag0, looks: rec.length, lit: lit.length }));

  const L = rec.filter((s) => s.intro === 'left'), R = rec.filter((s) => s.intro === 'right');
  const firstAt = lit.length ? lit[0].t : null, lastAt = lit.length ? lit[lit.length - 1].t : null;
  const p1 = L.length > 0 && lit[0].intro === 'left' && L.some((s) => drawn(s.left)) && L.every((s) => !drawn(s.right)) && L.some((s) => s.names.some((n) => n[0] === 'left' && n[1] === 'Front Menu')) && L.every((s) => !s.names.some((n) => n[0] === 'right'));
  ok('P1 the left side first: its doors ringed and "Front Menu" named, no right door ringed', p1, J({ left: L.slice(0, 8) }));
  const p2 = R.length > 0 && R[0].t > (L.length ? L[L.length - 1].t : 0) && R.some((s) => drawn(s.right)) && R.some((s) => s.names.some((n) => n[0] === 'right' && n[1] === 'Back Menu')) && R.every((s) => !s.names.some((n) => n[0] === 'left'));
  ok('P2 then the right side: its doors ringed and "Back Menu" named, the left side\'s ring and name gone', p2, J({ right: R.slice(0, 8) }));
  const after = rec.filter((s) => lastAt !== null && s.t > lastAt + 120);
  const p3 = firstAt !== null && lastAt - firstAt >= 1200 && lastAt - firstAt <= 2200 && after.length > 5 && after.every((s) => !s.intro && !drawn(s.left) && !drawn(s.right) && s.names.length === 0);
  ok('P3 about 1.6 s in all, then no ring and no name', p3, J({ firstAt, lastAt, span: firstAt !== null ? lastAt - firstAt : null, after: after.slice(0, 3) }));

  const act = await app.evalJs("(() => { const d = document.createElement('div'); d.style.cssText = 'color:var(--nomad-act)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; })()");
  const rings = rec.flatMap((s) => [s.left, s.right]).filter(drawn).map((r) => r.color);
  const p4 = rings.length > 0 && rings.every((c) => c !== act && alphaOf(c) < 1);
  ok('P4 the ring is pale, not orange: never her act colour, and softened', p4, J({ act, rings: [...new Set(rings)].slice(0, 6) }));

  // P5: once. A reload, her Page again
  const flag1 = await app.evalJs(`localStorage.getItem('${FLAG}')`);
  // back to the front door, so the recorder is running before her Page opens (a reload on the Page itself shows no front door to wait for)
  await app.evalJs("history.replaceState(null, '', '/?reorg=1&nomad=1#/')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk, a second time', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); ${RECORD}; location.hash = '#/page/${PAGE}'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && document.querySelectorAll('.nomad-door').length > 0", { label: 'the page and its doors again', timeout: 20000 });
  await sleep(3200);
  const rec2 = await app.evalJs('window.__n2b || []');
  ok('P5 it plays once: after a reload, nothing ringed or named for 3 s', flag1 === '1' && rec2.length > 40 && rec2.every((s) => !s.intro && !drawn(s.left) && !drawn(s.right) && s.names.length === 0), J({ flag1, looks: rec2.length, seen: rec2.filter((s) => s.intro).slice(0, 3) }));

  // P6: reduced motion, the flag cleared
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await sleep(150);
  await app.evalJs(`localStorage.removeItem('${FLAG}'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk, reduced motion', timeout: 20000 });
  await app.evalJs(`document.documentElement.setAttribute('data-room', 'light'); ${RECORD}; location.hash = '#/page/${PAGE}'`);
  await sleep(7200);
  const rec3 = await app.evalJs('window.__n2b || []');
  await app.emulateMedia([]);
  const both = rec3.filter((s) => s.intro);
  const held = both.length ? both[both.length - 1].t - both[0].t : 0;
  const p6 = both.length > 0 && both.every((s) => s.intro === 'both') && both.some((s) => drawn(s.left) && drawn(s.right) && s.names.length === 2) && both.every((s) => (!s.left || s.left.anim === 'none') && (!s.right || s.right.anim === 'none')) && held >= 2600 && held <= 3600 && rec3.filter((s) => s.t > both[both.length - 1].t + 120).every((s) => !s.intro && s.names.length === 0);
  ok('P6 with reduced motion: both sides ringed and named at once, nothing moving, held 2.6 to 3.6 s, then gone', p6, J({ held, first: both[0], last: both[both.length - 1] }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : '  ' + c.detail}`);
const failed = checks.filter((c) => !c.pass).length;
const verdict = failed === 0 && checks.length === EXPECTED ? `NOMAD-N2B-PULSES VERIFY: PASS (${checks.length} checks)` : `NOMAD-N2B-PULSES VERIFY: FAIL (${failed} of ${checks.length}, expected ${EXPECTED})`;
console.log(verdict);
process.exit(verdict.includes(': PASS') ? 0 : 1);
