// THE ARBOR SPLASH, v2.1, THE RHIZOME (VISUAL-B; Fable, Dec 16, 4:19 am item 3: Nick approved wrizors-dec15-arbor-rhizome / wrizors-dec16-arbor-resume). Read live on the redesign as it ships, signed out, 1366 x 768.
// One clock drives the splash and the front door's copy of the same drawing (window.wrizoArborFrontClock(ms) holds it at ms after the run's start), so every moment below is read at an exact time.
//
//   R1  no arrows: the sketch is the cut without them, and no arrow picture is drawn
//   R2  the vines grow: nothing at 0 s, some at 1 s, more at 3.3 s; brown at rest
//   R3  each stage's outline turns brass as its first vine arrives: IDEAS by 0.6 s, TEXT not before 1.6 s, FINAL DRAFT not before 3.05 s, all five at rest
//   R4  the whole rhizome flashes brass: dark at 3.2 s, lit at 4.5 s, dark again at 6.8 s
//   R5  the logo, the tagline and both doors come in together: none at 3.2 s, part way and lower at 3.6 s, all whole and in place at 4.05 s; the tagline is whole, with no caret
//   R6  the doors are his own hand, "write" and "resume", as masks filled cream; the words stay for a screen reader and are not drawn as type
//   R7  Resume, pressed by a real pointer at rest, opens sign-in
//   R8  reduced motion: the finished frame at once, no flash
//   R9  CONTROL: Arbor without the redesign keeps its arrows
//   C1  cost: the rhizome's shapes are built in 120 ms or less, and drawing one frame of it takes 25 ms or less at the median (both printed)
//   M1  (mutant, asserted landed) the vines' path emptied: R2's read says nothing is drawn
//
// Run (repo root; the Actions harness, or a box turn):  node apps/desktop/scripts/harness/arbor-splash-rhizome-dec16.mjs
import { withHarness } from '../runtime-verify.mjs';

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitSoft = async (app, expr, opts) => { try { await app.waitFor(expr, opts); return true; } catch { return false; } };

const READ = `(() => {
  const front = document.querySelector('.arbor2-front'); if (!front) return { front: false };
  const svg = front.querySelector('.wz-splash-arbor');
  const vines = svg && svg.querySelector('[data-rhizome="vines"]'), flash = svg && svg.querySelector('[data-rhizome="flash"]');
  const op = (e) => (e ? Math.round(parseFloat(getComputedStyle(e).opacity) * 1000) / 1000 : null);
  const stage = {};
  for (const k of ['ideas', 'text', 'feedback', 'page', 'final']) stage[k] = op(svg && svg.querySelector('[data-stage="' + k + '"]'));
  const lay = (e) => { if (!e) return null; const s = getComputedStyle(e); const m = s.transform && s.transform !== 'none' ? new DOMMatrix(s.transform) : null; return { seen: s.visibility !== 'hidden' && s.display !== 'none', op: op(e), dy: m ? Math.round(m.m42 * 10) / 10 : 0 }; };
  const doors = [...front.querySelectorAll('.arbor2-front-doors .arbor2-door')];
  const tag = front.querySelector('.arbor2-top-tagline');
  return { front: true, theme: document.documentElement.getAttribute('data-theme'),
    base: svg ? [...svg.querySelectorAll('image')].map((i) => i.getAttribute('href')).join(' ') : '', edges: svg ? svg.querySelectorAll('[data-edge]').length : -1,
    vines: vines ? (vines.getAttribute('d') || '').length : -1, fill: vines ? getComputedStyle(vines).fill : null, flash: op(flash), stage,
    logo: lay(front.querySelector('.arbor2-top-logo')), tag: lay(tag), tagText: tag ? tag.textContent : null, caret: !!front.querySelector('.arbor2-tag-caret'),
    doors: doors.map((b) => { const h = b.querySelector('.arbor2-door-hand'), w = b.querySelector('.arbor2-door-word'), hs = h && getComputedStyle(h), ws = w && getComputedStyle(w);
      return { ...lay(b), name: (b.textContent || '').trim(), mask: hs ? (hs.maskImage || hs.webkitMaskImage) : null, ink: hs ? hs.backgroundColor : null, ring: hs ? hs.borderTopStyle : null,
        typed: ws ? !(ws.clipPath && ws.clipPath !== 'none') : null, w: Math.round(b.getBoundingClientRect().width) }; }) };
})()`;

async function front(app, { search = '', reduced = false } = {}) {
  await app.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-theme','plateau'); history.replaceState(null, '', '/${search}#/'); null`);
  await app.reload();
  await app.waitFor('!!window.wrizoTheme', { label: 'the theme seam', timeout: 20000 });
  await waitSoft(app, "!document.querySelector('.wz-splash')", { label: 'the splash gone', timeout: 25000 });
  await sleep(1200);
}
const at = async (app, ms) => { await app.evalJs(`window.wrizoArborFrontClock && window.wrizoArborFrontClock(${ms}); null`); await sleep(450); return app.evalJs(READ); };

Object.assign(process.env, { WS_ANON: '1', WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default' });
try {
  await withHarness(async (app) => {
    await front(app);
    const t = {};
    for (const ms of [0, 600, 1000, 1500, 2900, 3200, 3300, 3600, 4050, 4500, 6800]) t[ms] = await at(app, ms);
    const rest = t[6800];
    ok('R1 the sketch is the cut without the arrows, and no arrow picture is drawn', rest.front && rest.theme === 'plateau' && /splash-base-rhizome\.png/.test(rest.base) && rest.edges === 0, rest);
    ok('R2 the vines grow: none at 0 s, some at 1 s, more at 3.3 s', t[0].vines === 0 && t[1000].vines > 200 && t[3300].vines > t[1000].vines * 1.5, { at0: t[0].vines, at1: t[1000].vines, at33: t[3300].vines });
    ok('R2 the vines are brown at rest', rest.fill === 'rgb(107, 81, 57)', rest.fill);
    ok('R3 IDEAS is brass by 0.6 s', t[600].stage && t[600].stage.ideas > 0.9 && t[0].stage.ideas === 0, { at0: t[0].stage, at06: t[600].stage });
    ok('R3 TEXT is not brass before 1.6 s', t[1500].stage && t[1500].stage.text === 0, t[1500].stage);
    ok('R3 FINAL DRAFT is not brass before 3.05 s', t[2900].stage && t[2900].stage.final === 0, t[2900].stage);
    ok('R3 all five are brass at rest', rest.stage && Object.values(rest.stage).every((v) => v === 1), rest.stage);
    ok('R4 the flash is dark at 3.2 s, lit at 4.5 s, dark again at 6.8 s', t[3200].flash === 0 && t[4500].flash > 0.9 && rest.flash === 0, { at32: t[3200].flash, at45: t[4500].flash, rest: rest.flash });
    const three = (r) => [r.logo, r.tag, ...(r.doors || [])];
    ok('R5 at 3.2 s the logo, the tagline and both doors are not there', t[3200].doors && t[3200].doors.length === 2 && three(t[3200]).every((e) => e && (!e.seen || e.op < 0.02)), three(t[3200]));
    ok('R5 at 3.6 s all four are part way in, lower than their place, together', t[3600].doors && t[3600].doors.length === 2 && three(t[3600]).every((e) => e && e.seen && e.op > 0.3 && e.op < 0.97 && e.dy > 0.2 && Math.abs(e.op - t[3600].logo.op) < 0.06), three(t[3600]));
    ok('R5 at 4.05 s all four are whole and in place', t[4050].doors && t[4050].doors.length === 2 && three(t[4050]).every((e) => e && e.seen && e.op > 0.99 && Math.abs(e.dy) < 0.2), three(t[4050]));
    ok('R5 the tagline is whole, with no caret', t[3600].tagText === 'For humans who write.' && !t[3600].caret && !rest.caret, { text: t[3600].tagText, caret: rest.caret });
    for (const [i, word, file] of [[0, 'Write', 'arbor-hand-write.png'], [1, 'Resume', 'arbor-hand-resume.png']]) {
      const d = (rest.doors || [])[i];
      ok(`R6 the ${word} door is his own hand (${file}), filled cream, with no typed word and no typed box`, !!d && d.name === word && String(d.mask).includes(file) && d.ink === 'rgb(239, 228, 203)' && d.ring === 'none' && d.typed === false && d.w > 60, d);
    }
    const files = await app.evalJs("Promise.all(['/brand/arbor2/hand/arbor-hand-write.png', '/brand/arbor2/hand/arbor-hand-resume.png', '/brand/arbor2/splash-base-rhizome.png', '/brand/arbor2/splash-ideas-rhizome.png'].map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = u; })))");
    ok('R6 the four pictures load', JSON.stringify(files) === JSON.stringify([798, 1136, 3374, 608]), files);
    const cost = await app.evalJs(`(async () => {
      const c = window.wrizoArborRhizomeCost; if (!c) return null;
      const out = c(); return { build: Math.round(out.build), frame: Math.round(out.frame * 10) / 10, stems: out.stems };
    })()`);
    console.log(`INFO  C1 cost: ${JSON.stringify(cost)}`);
    ok('C1 the shapes are built in 120 ms or less and a frame is drawn in 25 ms or less at the median', !!cost && cost.stems > 20 && cost.build <= 120 && cost.frame <= 25, cost);
    await at(app, 6800);
    const mut = await app.evalJs(`(() => { document.querySelector('.arbor2-front [data-rhizome="vines"]')?.setAttribute('d', ''); return ${READ}; })()`);
    ok('M1 (mutant) the vines\' path emptied: R2\'s read says nothing is drawn', mut.vines === 0, mut.vines);
    await app.evalJs('window.wrizoArborFrontClock && window.wrizoArborFrontClock(null); null');
    await front(app);
    await sleep(4500);
    const p = await app.evalJs("(() => { const b = document.querySelectorAll('.arbor2-front-doors .arbor2-door')[1]; if (!b || b.disabled) return null; const r = b.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const h = document.elementFromPoint(x, y); return h && (h === b || b.contains(h)) ? { x, y } : null; })()");
    if (p) { await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await app.mouseUp(p.x, p.y); }
    const opened = !!p && await waitSoft(app, "!!document.querySelector(\".wz-arrival input.wz-field[type='password']\")", { label: 'sign-in', timeout: 15000 });
    ok('R7 Resume, pressed by a real pointer at rest, opens sign-in', opened, { p, opened });
  }, { label: 'arbor splash rhizome' });
} catch (e) { ok('RUN the walk ran to its end', false, String(e && e.message || e)); }

try {
  await withHarness(async (app) => {
    await front(app, { reduced: true });
    const r = await app.evalJs(READ);
    ok('R8 reduced motion: the finished frame at once, no flash', r.front && r.vines > 500 && r.flash === 0 && r.stage && Object.values(r.stage).every((v) => v === 1) && r.doors.length === 2 && r.doors.every((d) => d.seen && d.op > 0.99), r);
  }, { label: 'arbor splash reduced' });
} catch (e) { ok('RUN reduced ran to its end', false, String(e && e.message || e)); }

Object.assign(process.env, { WS_ARBOR2: '' });
try {
  await withHarness(async (app) => {
    // the old sketch is read while its splash is up: the old front door draws no sketch
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','9000'); localStorage.setItem('wrizo-theme','plateau'); history.replaceState(null, '', '/?arbor2=0#/'); null");
    await app.reload();
    await waitSoft(app, "!!document.querySelector('.wz-splash .wz-splash-arbor')", { label: 'the old splash', timeout: 20000 });
    const n = await app.evalJs("({ edges: document.querySelectorAll('.wz-splash-arbor [data-edge]').length, rhizome: document.querySelectorAll('[data-rhizome]').length, on: document.documentElement.hasAttribute('data-arbor2') })");
    ok('R9 CONTROL: Arbor without the redesign keeps its six arrows and draws no rhizome', !n.on && n.edges >= 6 && n.rhizome === 0, n);
  }, { label: 'arbor splash control' });
} catch (e) { ok('RUN control ran to its end', false, String(e && e.message || e)); }

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  -- ${c.detail.slice(0, 700)}`}`);
if (process.env.HARNESS_PARKED === '1') console.log('\nARBOR-SPLASH-RHIZOME-DEC16 PARKED: PASS (0 records) - a new file; it parks nothing of its own');
const EXPECTED = 20;
const pass = checks.length === EXPECTED && checks.every((c) => c.pass);
console.log(pass ? `\nARBOR-SPLASH-RHIZOME-DEC16 VERIFY: PASS (${checks.length} checks)` : `\nARBOR-SPLASH-RHIZOME-DEC16 VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed${checks.length === EXPECTED ? '' : ` (expected ${EXPECTED} checks)`}`);
process.exit(pass ? 0 : 1);
