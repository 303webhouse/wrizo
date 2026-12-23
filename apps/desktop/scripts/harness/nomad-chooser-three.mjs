// nomad-chooser-three.mjs - THE FIRST-OPEN CHOOSER ON A DEVICE THAT ASKED FOR NOMAD (?nomad=1): it offers three themes there, and two across wrapped them to a second row that scrolled at 1366 x 768
// (Fable, Dec 4, 2:47 pm: "three across on a gated device at 1366 by 768: yes, gated only").
//   C1  1366 x 768: the three tiles stand in one row, and nothing of the chooser scrolls or falls outside the window
//   C2  1536 x 706: the same
//   C3  1920 x 1080: the same
//   C4  at 1366 x 768 a real pointer reaches each of the three tiles, and each start line is whole inside its tile
//   C5  a device that never asked is as it was: two tiles, two across, in the 760 px column
//   C6  a narrow window (600 px) still stacks them one under another
//   C7  a real press on Nomad's tile picks it
// Every opening chooses Arbor's front-door room and reads it back (no hour decides it).
// Run: node scripts/harness/nomad-chooser-three.mjs   (from apps/desktop, dist-web built; a box turn on the box, or the harness job on Actions)
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });

const READ = `(() => {
  const d = document.querySelector('[data-theme-chooser]'); if (!d) return null;
  const box = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
  const tiles = [...d.querySelectorAll('.wz-chooser-tile')];
  const parts = [...d.querySelectorAll('h1, p, .wz-chooser-tile, [data-locked-tile]')].map(box);
  return {
    view: { w: innerWidth, h: innerHeight }, scroll: d.scrollHeight - d.clientHeight, col: box(d.querySelector('.wz-chooser-col')).w,
    outside: parts.filter((p) => p.l < 0 || p.t < 0 || p.r > innerWidth || p.b > innerHeight).length,
    tiles: tiles.map((t) => ({ id: t.getAttribute('data-pick-theme'), ...box(t) })),
    starts: tiles.map((t) => { const s = t.querySelector('[data-start-label]'), a = t.getBoundingClientRect(), r = s.getBoundingClientRect(); return r.left >= a.left - 1 && r.right <= a.right + 1 && r.bottom <= a.bottom + 1 && s.scrollWidth <= s.clientWidth + 1 && s.scrollHeight <= s.clientHeight + 1; }),
    reach: tiles.map((t) => { const r = t.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && t.contains(hit); }),
  };
})()`;
const oneRow = (s, n) => !!s && s.tiles.length === n && s.tiles.every((t) => t.t === s.tiles[0].t) && s.tiles.every((t, i) => i === 0 || t.l >= s.tiles[i - 1].r);
const whole = (s) => oneRow(s, 3) && s.scroll <= 1 && s.outside === 0;

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 12000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await sleep(60); await app.mouseUp(x, y); };
  // PARKED (was, Dec 6: the door reads Start Writing / Resume Writing since L57, polish/door-words; the old word "Write" no longer starts the door's text): const WRITE = "[...document.querySelectorAll('button')].find((b) => /^write/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  // PARKED Dec 16, Nick 2:02 and 2:04 pm: the doors lose "Writing" - New and Continue, Write and Resume in Arbor. Was, verbatim:
  //> const WRITE = "[...document.querySelectorAll('button')].find((b) => /^(start writing|write)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  const WRITE = "[...document.querySelectorAll('button')].find((b) => /^(new$|write$)/i.test((b.getAttribute('aria-label') || b.textContent || '').trim()) && !b.disabled)";
  const REACH = `(() => { const b = ${WRITE}; if (!b) return null; const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && b.contains(hit) ? { x, y } : null; })()`;

  // the first Write on a fresh device, at a window size: the chooser
  const chooser = async (w, h, gate = true) => {
    await app.emulateDpr(1, w, h);
    await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
    await app.goto('/');
    await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); history.replaceState(null,'','/?${gate ? 'nomad=1' : 'nomad=0'}#/')`);
    await app.reload();
    await soft("!document.querySelector('.wz-splash')", 20000);
    await sleep(600);
    await ev("document.documentElement.setAttribute('data-room','dark')");
    await soft("document.documentElement.getAttribute('data-arbor2-room') === 'night'");
    const worn = await ev("document.documentElement.getAttribute('data-arbor2-room')");
    if (worn !== 'night') throw new Error(`the front door wears ${worn}, not night`);
    await soft(`!!(${REACH})`, 25000); await sleep(700);
    const door = await ev(REACH);
    if (!door) throw new Error('Write cannot be reached by a pointer');
    await press(door.x, door.y);
    if (!(await soft("!!document.querySelector('[data-theme-chooser]')"))) throw new Error('the chooser did not open');
    await app.mouseMove(4, 4);
    await sleep(1200);
    return ev(READ);
  };
  const part = async (name, fn) => { try { await fn(); } catch (e) { ok(`${name}: threw`, false, String((e && e.message) || e).slice(0, 220)); } };

  for (const [name, w, h] of [['C2', 1536, 706], ['C3', 1920, 1080]]) {
    await part(name, async () => {
      const s = await chooser(w, h);
      ok(`${name} ${w} x ${h}: the three tiles stand in one row, nothing scrolls or falls outside`, whole(s), JSON.stringify(s));
    });
  }
  await part('C1', async () => {
    const s = await chooser(1366, 768);
    ok('C1 1366 x 768: the three tiles stand in one row, nothing scrolls or falls outside', whole(s), JSON.stringify(s));
    ok('C4 a real pointer reaches each of the three tiles, and each start line is whole inside its tile',
      oneRow(s, 3) && s.reach.every(Boolean) && s.starts.every(Boolean), JSON.stringify({ reach: s?.reach, starts: s?.starts }));
    const at = await ev(`(() => { const t = document.querySelector('[data-theme-chooser] [data-pick-theme="nomad"]'); const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; const hit = document.elementFromPoint(x, y); return hit && t.contains(hit) ? { x, y } : null; })()`);
    if (at) await press(at.x, at.y);
    await soft("!document.querySelector('[data-theme-chooser]')");
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    ok('C7 a real press on Nomad\'s tile picks it', !!at && worn === 'nomad', JSON.stringify({ at, worn }));
  });
  await part('C5', async () => {
    const s = await chooser(1366, 768, false);
    ok('C5 a device that never asked is as it was: two tiles, two across, in the 760 px column', oneRow(s, 2) && s.col === 760 && s.scroll <= 1 && s.outside === 0, JSON.stringify(s));
  });
  await part('C6', async () => {
    const s = await chooser(600, 900);
    ok('C6 a narrow window still stacks the three one under another',
      !!s && s.tiles.length === 3 && s.tiles.every((t) => t.l === s.tiles[0].l) && s.tiles.every((t, i) => i === 0 || t.t >= s.tiles[i - 1].b), JSON.stringify(s?.tiles));
    await app.cdp('Emulation.setEmulatedMedia', { features: [] });
  });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${c.detail}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length && checks.length === 7 ? 'NOMAD-CHOOSER-THREE VERIFY: PASS (7 checks)' : `NOMAD-CHOOSER-THREE VERIFY: FAIL (${checks.length - passed} of ${checks.length})`);
process.exit(passed === checks.length && checks.length === 7 ? 0 : 1);
