// nomad-no-milky.mjs - NOMAD: NO MILKY WAY (Nick, Dec 17, 8:22 pm, ruling 4: "We need to lose the Milky Way effect --- a slight gradient the color of the ground could work there, but not the
// whitish color"; Fable's order item 2c: "In its place at most a slight gradient in the ground's own colour; nothing whitish. The fixed stars that are doors stay.").
// The night's galaxy (nomad/land.ts) was a cream glow (--nomad-ink at .065) across the sky with two paths of cream dust over it. Read live, from the browser's computed styles, on a Page in Nomad:
//   N1  night: none of the galaxy's dust is drawn
//   N2  night: the band's glow is the ground's own colour (its hue within 20 degrees of the ground's, saturation 0.3 or more), and slight: over the ground it stays under 1.25:1
//   N3  night: nothing in the room's land layer is whitish where it is drawn (no painted fill, stroke or stop with lightness over 0.6, whatever its hue: the cream ink is whitish too)
//   N4  night: the fixed stars that are doors still stand (the doors layer is drawn and holds at least one door)
//   N5  day: unchanged - the dune lines are drawn and no galaxy
// Every opening reads back the theme and the room it wears. Verdict: `NOMAD-NO-MILKY VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box.
import { withHarness } from '../runtime-verify.mjs';

process.env.WS_REORG = '1';   // the look she has: without it the harness opens the old one (Fable, Dec 22, 9:19 pm: every check of Nomad's)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = JSON.stringify;

const PAGES = ['The bell rang at low water.', 'Mara counted the steps.', 'The ferry stopped running.', 'Nobody owned up to it.'];

const lum = ([r, g, b]) => { const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 1000) / 1000; };
const hsl = ([r, g, b]) => {
  const R = r / 255, G = g / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === R ? ((G - B) / d + (G < B ? 6 : 0)) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: h * 60, s, l };
};
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (expr, timeout = 10000) => { try { await app.waitFor(expr, { label: expr.slice(0, 60), timeout }); return true; } catch { return false; } };

  const open = async (room) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','4'); localStorage.setItem('wrizo-nomad','1'); localStorage.setItem('wrizo-theme','nomad'); history.replaceState(null, '', '/#/')");
    await app.reload();
    await app.waitFor("typeof window.wrizoCreateJournalPage === 'function'", { label: 'the seams', timeout: 20000 });
    await soft("!document.querySelector('.wz-splash')", 20000);
    await ev(`(() => { ${J(PAGES)}.forEach((text, i) => window.wrizoCreateJournalPage({ id: 'nm-' + i, text, createdAt: '2026-12-0' + (i + 1) + 'T00:00:00.000Z' })); window.wrizoFlushNow && window.wrizoFlushNow(); })()`);
    await sleep(400);
    await ev("location.hash = '#/page/nm-0'");
    if (!(await soft("!!document.querySelector('.mode-page .forward-only-editor')", 20000))) throw new Error('the Page did not open');
    const worn = await ev("document.documentElement.getAttribute('data-theme')");
    if (worn !== 'nomad') throw new Error(`the page wears ${worn}, not nomad`);
    await ev(`document.documentElement.setAttribute('data-room', '${room}')`);
    if (!(await soft(`document.documentElement.getAttribute('data-nomad-room') === '${room}'`))) throw new Error(`the room is not ${room}`);
    await app.mouseMove(1360, 400);
    await sleep(2600);
  };

  const READ = `(() => {
    const rgb = (s) => { const m = /^rgba?\\(([^)]+)\\)/.exec(s || ''); if (!m) return null; const p = m[1].split(',').map((x) => parseFloat(x)); return { c: p.slice(0, 3).map(Math.round), a: p.length > 3 ? p[3] : 1 }; };
    const shown = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false; } return true; };
    const land = document.querySelector('#nomad-room svg.nomad-land');
    const ground = rgb(getComputedStyle(document.documentElement).getPropertyValue('--nomad-ground').trim().replace(/^#(..)(..)(..)$/, (m, r, g, b) => 'rgb(' + parseInt(r, 16) + ',' + parseInt(g, 16) + ',' + parseInt(b, 16) + ')'));
    const dust = [...document.querySelectorAll('.nomad-dust')];
    const mid = document.querySelector('.nomad-galaxy-mid');
    const ms = mid && getComputedStyle(mid);
    const paints = [];
    if (land) for (const el of land.querySelectorAll('*')) {
      if (el.tagName === 'stop') { if (!shown(el.closest('g, svg') || el)) continue; const s = getComputedStyle(el); const c = rgb(s.stopColor); if (c) paints.push({ what: 'stop.' + el.getAttribute('class'), c: c.c, a: c.a * parseFloat(s.stopOpacity) }); continue; }
      if (!/^(path|circle|rect|line|polyline|polygon|ellipse)$/.test(el.tagName) || !shown(el)) continue;
      const s = getComputedStyle(el);
      for (const [k, op] of [['fill', 'fillOpacity'], ['stroke', 'strokeOpacity']]) { const c = rgb(s[k]); if (c && c.a > 0) paints.push({ what: el.tagName + '.' + (el.getAttribute('class') || '') + ' ' + k, c: c.c, a: c.a * parseFloat(s[op]) * parseFloat(s.opacity) }); }
    }
    const doors = document.querySelector('.nomad-doors');
    return { room: document.documentElement.getAttribute('data-nomad-room'), theme: document.documentElement.getAttribute('data-theme'), land: !!land, ground: ground && ground.c,
      dust: dust.length, dustShown: dust.filter(shown).length,
      mid: ms ? { c: rgb(ms.stopColor) && rgb(ms.stopColor).c, a: (rgb(ms.stopColor) ? rgb(ms.stopColor).a : 1) * parseFloat(ms.stopOpacity), galaxyShown: shown(mid.closest('g')) } : null,
      paints,
      doors: doors ? { shown: shown(doors), n: doors.querySelectorAll('.nomad-door').length } : null,
      dunes: [...document.querySelectorAll('.nomad-dunes')].filter(shown).length, galaxy: [...document.querySelectorAll('.nomad-galaxy')].filter(shown).length };
  })()`;

  await open('dark');
  const night = await ev(READ);
  console.log('night', J(night));
  await open('light');
  const day = await ev(READ);
  console.log('day', J(day));

  ok('N1 night: none of the galaxy\'s dust is drawn', night.room === 'dark' && night.land && night.dust > 0 && night.dustShown === 0, J({ room: night.room, dust: night.dust, shown: night.dustShown }));
  let n2 = false, n2d = {};
  if (night.mid && night.mid.c && night.ground) {
    const g = hsl(night.ground), m = hsl(night.mid.c);
    const a = night.mid.a, mixed = night.ground.map((v, i) => Math.round(v + (night.mid.c[i] - v) * a));
    n2d = { mid: night.mid.c, alpha: a, ground: night.ground, hueGap: Math.round(hueGap(g.h, m.h)), sat: Math.round(m.s * 100) / 100, over: ratio(mixed, night.ground) };
    n2 = night.mid.galaxyShown === false || (n2d.hueGap <= 20 && m.s >= 0.3 && n2d.over < 1.25);
  }
  ok('N2 night: the band\'s glow is the ground\'s own colour, and slight (under 1.25:1 over the ground)', night.room === 'dark' && n2, J(n2d));
  const whitish = night.paints.filter((p) => p.a > 0.005 && hsl(p.c).l > 0.6);
  ok('N3 night: nothing drawn in the land layer is whitish', night.room === 'dark' && night.land && whitish.length === 0, J({ whitish: whitish.slice(0, 6), painted: night.paints.length }));
  ok('N4 night: the fixed stars that are doors still stand', night.room === 'dark' && !!night.doors && night.doors.shown && night.doors.n >= 1, J(night.doors));
  ok('N5 day: unchanged - the dune lines are drawn and no galaxy', day.room === 'light' && day.dunes >= 1 && day.galaxy === 0, J({ room: day.room, dunes: day.dunes, galaxy: day.galaxy }));
});

for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}  ${c.detail}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 5 ? 0 : 1);
console.log(failed ? `NOMAD-NO-MILKY VERIFY: FAIL (${failed} of ${checks.length})` : `NOMAD-NO-MILKY VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
