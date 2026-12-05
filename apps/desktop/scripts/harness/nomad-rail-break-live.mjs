// nomad-rail-break-live.mjs - NOMAD'S RAIL BREAK IS OPEN SPACE (Fable, Dec 4, 7:51 pm: "The rail's break is an element with a class of its own, wz-rail-break, so each theme can draw it: ... Nomad its own").
// A fresh device asks for Nomad (?nomad=1, the reorg on), takes a Page and opens the rail by a real press on the cairn. Read from what is on screen:
//   R0   premise: Nomad, the rail open, one break, between Boards and Journal.
//   R1   the break draws nothing: no ground of its own, no border, no shadow.
//   R2   it is seen as a break all the same: the space between Boards and Journal is clearly wider than between two neighbours.
//   R3   another theme (read back from <html>) keeps its line.
// Run: node scripts/harness/nomad-rail-break-live.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const PAGE = 'nomad-rail-break';
const READ = `(() => { const rail = document.querySelector('.wz-reorg-rail'); if (!rail) return null;
  const doors = [...rail.querySelectorAll('.wz-reorg-doors > .wz-strip-item')].map((el) => { const b = el.getBoundingClientRect(); return { id: el.dataset.category, top: b.top, bottom: b.bottom }; });
  const breaks = [...rail.querySelectorAll('.wz-rail-break')], br = breaks[0] || null, s = br ? getComputedStyle(br) : null;
  return { theme: document.documentElement.getAttribute('data-theme'), seen: getComputedStyle(rail).visibility, count: breaks.length, before: br?.previousElementSibling?.dataset.category ?? null, after: br?.nextElementSibling?.dataset.category ?? null,
    bg: s?.backgroundColor ?? null, image: s?.backgroundImage ?? null, borders: s ? [s.borderTopWidth, s.borderBottomWidth].join(' ') : null, shadow: s?.boxShadow ?? null, shown: s?.display ?? null, doors }; })()`;
const clear = (c) => c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c ?? '');

await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage(${JSON.stringify({ id: PAGE, text: 'The morning light came in low across the table.', createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })})`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/page/${PAGE}')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'the page and the cairn', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await sleep(1600);
  const at = await app.evalJs("(() => { const b = document.querySelector('.nomad-here').getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const hit = document.elementFromPoint(x, y); return { x: Math.round(x), y: Math.round(y), reach: !!(hit && hit.closest('.nomad-here')) }; })()");
  if (at.reach) { await app.mouseMove(at.x, at.y); await app.mouseDown(at.x, at.y); await sleep(50); await app.mouseUp(at.x, at.y); }
  await sleep(900);

  const n = await app.evalJs(READ);
  ok('R0 premise: Nomad, the rail open by the cairn, one break, between Boards and Journal', at.reach && !!n && n.theme === 'nomad' && n.seen === 'visible' && n.count === 1 && n.before === 'plan' && n.after === 'journal', JSON.stringify(n && { ...n, doors: n.doors?.map((d) => d.id) }));
  ok('R1 the break draws nothing: no ground of its own, no border, no shadow', !!n && n.count === 1 && clear(n.bg) && n.image === 'none' && n.borders === '0px 0px' && n.shadow === 'none', JSON.stringify(n && { bg: n.bg, image: n.image, borders: n.borders, shadow: n.shadow }));
  const gaps = n?.doors ? n.doors.slice(1).map((d, i) => ({ from: n.doors[i].id, to: d.id, gap: Math.round(d.top - n.doors[i].bottom) })) : [];
  const across = gaps.find((g) => g.to === 'journal'), others = gaps.filter((g) => g.to !== 'journal').map((g) => g.gap);
  ok('R2 it is seen as a break all the same: Boards to Journal is at least 16 px wider than between any two neighbours', !!across && others.length >= 3 && across.gap >= Math.max(...others) + 16, JSON.stringify(gaps));

  await app.evalJs("document.documentElement.setAttribute('data-theme', 'machina')");
  await sleep(500);
  const m = await app.evalJs(READ);
  ok('R3 another theme keeps its line', !!m && m.theme === 'machina' && m.count === 1 && m.shown !== 'none' && !clear(m.bg), JSON.stringify(m && { theme: m.theme, shown: m.shown, bg: m.bg }));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length >= 4 ? `NOMAD-RAIL-BREAK-LIVE VERIFY: PASS (${checks.length} checks)` : `NOMAD-RAIL-BREAK-LIVE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length >= 4 ? 0 : 1);
