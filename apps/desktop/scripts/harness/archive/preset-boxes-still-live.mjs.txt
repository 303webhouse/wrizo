// THE PRESET BOXES HOLD STILL, IN THE BROWSER (PRESETS-B, Dec 13; Nick 2:58 am, Fable's order 4). Real pointer moves over the six door cards in Machina, Arbor and Flux.
// "the animated preset boxes sort of jump or shift their location on screen every so slightly as the cursor moves over them quickly. The boxes should be static while only
// the animated door element changes." Browserless twin: preset-boxes-still-unit.mjs.
//   SWEEP    the pointer crosses all six boxes fast (a move every 25 ms, a read after each): not one box's left, top, width or height differs from where it stood at rest, by any amount
//   SETTLED  each box hovered and held for 600 ms, then the pointer taken away: while held, the box is where it was, and its own transform is none; after, the same
//   DOOR     the door inside still plays when hovered (Arbor's doorway, Flux's icon) and the box around it does not change
// Run: node scripts/harness/preset-boxes-still-live.mjs   (from apps/desktop; dist-web built; needs a box turn on the PC, or the Actions harness)
import fs from 'node:fs';

// the live defaults, asked for before the driver reads them
process.env.WS_REORG = '1';
process.env.WS_ARBOR2 = 'default';
process.env.WS_MACHINA2 = 'default';
process.env.WS_FLUX3 = 'default';
const PAGES = ['./visual-ink/page.js', './visual-ink/page-1a3.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const { withHarness } = await import('../runtime-verify.mjs');

const WORDS = 'The train was late and the coat stayed on the seat.';
const checks = [];
const J = (v) => JSON.stringify(v);
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (app, js) => app.evalJs(`(async () => { ${js} })()`);
const read = (app, js) => run(app, `return ${js};`);

const PAGE_D = `(() => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const r2 = (n) => Math.round(n * 100) / 100;
  window.__s = {
    openDocs: async () => { if (!q('.desk-frame-cascade-anchor .wz-reorg-docs')) { q('[data-reorg-rail] [data-category="reorg-docs"]').click(); await sleep(700); } return !!q('[data-new-doors]'); },
    rects: () => all('[data-new-doors] [data-door]').map((c) => { const r = c.getBoundingClientRect(); return [c.getAttribute('data-door'), r2(r.left), r2(r.top), r2(r.width), r2(r.height)]; }),
    centers: () => all('[data-new-doors] [data-door]').map((c) => { const r = c.getBoundingClientRect(); return [c.getAttribute('data-door'), r.left + r.width / 2, r.top + r.height / 2]; }),
    own: (d) => { const c = q('[data-new-doors] [data-door="' + d + '"]'); const s = getComputedStyle(c); return { transform: s.transform, translate: s.translate, scale: s.scale, played: c.hasAttribute('data-play') }; },
    art: (d) => { const c = q('[data-new-doors] [data-door="' + d + '"]'); return [c.querySelector('.wz-door-art'), ...c.querySelectorAll('.wz-door-art *')].map((n) => getComputedStyle(n).animationName).filter((a) => a && a !== 'none'); },
  };
})()`;

const inject = async (app) => { for (const p of PAGES) await app.evalJs(p); await app.evalJs(PAGE_D); };
const boot = async (app, width, height) => {
  await app.goto('/');
  await app.evalJs("localStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1')");
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival')", { label: 'Desk before fixture' });
  await app.emulateDpr(1, width, height);
  await inject(app);
};
const origin = async (app, theme) => {
  const id = await run(app, `return await window.__vi3.buildPage(${J(theme)}, ${J(WORDS)});`);
  await sleep(700);
  await read(app, 'await window.__s.openDocs()');
  return id;
};
const DOORS = ['blank', 'story', 'script', 'paper', 'work', 'guide'];
const same = (a, b) => J(a) === J(b);
const diff = (rest, now) => rest.map((r, i) => { const n = now[i]; return r[0] + ':' + [1, 2, 3, 4].map((k) => r2(n[k] - r[k])).join('/'); }).filter((s) => !/:0\/0\/0\/0$/.test(s));
const r2 = (n) => Math.round(n * 100) / 100;

async function suite(app, theme) {
  const tag = ` [${theme}]`;
  await boot(app, 1366, 768);
  await origin(app, theme);
  await sleep(500);
  // the pointer starts clear of every box
  await app.mouseMove(2, 2); await sleep(400);
  const rest = await read(app, 'window.__s.rects()');
  const centers = await read(app, 'window.__s.centers()');
  ok('REST: the six door cards are on the page' + tag, rest.length === 6 && DOORS.every((d) => rest.some((r) => r[0] === d)), { n: rest.length });

  // SWEEP: through every card in order, four points between each pair, a move every 25 ms and a read after each
  const path = [];
  for (let i = 0; i < centers.length; i++) {
    const [, x, y] = centers[i];
    path.push([x, y]);
    const next = centers[i + 1];
    if (next) for (let k = 1; k <= 4; k++) path.push([x + (next[1] - x) * k / 5, y + (next[2] - y) * k / 5]);
  }
  const back = path.slice().reverse();
  const seen = [];
  for (const [x, y] of [...path, ...back]) {
    await app.mouseMove(x, y); await sleep(25);
    seen.push(diff(rest, await read(app, 'window.__s.rects()')));
  }
  const moved = seen.map((d, i) => ({ step: i, d })).filter((s) => s.d.length);
  ok('SWEEP: the pointer crosses all six cards, there and back, and not one card moves or changes size, by any amount' + tag, moved.length === 0, moved.slice(0, 4));
  await app.mouseMove(2, 2); await sleep(500);
  ok('SWEEP: with the pointer gone every card is back exactly where it was' + tag, same(rest, await read(app, 'window.__s.rects()')), diff(rest, await read(app, 'window.__s.rects()')));

  // SETTLED: held, then gone
  const held = [];
  for (const d of DOORS) {
    const at = centers.find((c) => c[0] === d);
    await app.mouseMove(at[1], at[2]); await sleep(600);
    const now = await read(app, 'window.__s.rects()');
    const own = await read(app, `window.__s.own(${J(d)})`);
    const dd = diff(rest, now);
    const idle = own.transform === 'none' && (own.translate === 'none' || own.translate === '') && (own.scale === 'none' || own.scale === '');
    if (dd.length || !idle) held.push({ door: d, moved: dd, own });
    await app.mouseMove(2, 2); await sleep(500);
    const gone = diff(rest, await read(app, 'window.__s.rects()'));
    if (gone.length) held.push({ door: d, after: gone });
  }
  ok('SETTLED: each card held under the pointer for 600 ms stays where it was, with no transform of its own, and is back after' + tag, held.length === 0, held.slice(0, 4));

  // DOOR: the motion inside still plays, the box around it does not
  if (theme !== 'machina') {
    const d = theme === 'plateau' ? 'story' : 'paper';
    const at = centers.find((c) => c[0] === d);
    await app.mouseMove(at[1], at[2]); await sleep(120);
    const art = await read(app, `window.__s.art(${J(d)})`);
    const now = await read(app, 'window.__s.rects()');
    ok('DOOR: the door inside ' + d + ' plays on hover while its box does not move' + tag, art.length > 0 && diff(rest, now).length === 0, { art: art.slice(0, 4), moved: diff(rest, now) });
    await app.mouseMove(2, 2); await sleep(300);
  }
}

await withHarness(async (app) => {
  for (const theme of ['machina', 'plateau', 'flux']) {
    try { await suite(app, theme); }
    catch (e) { ok(`RUN [${theme}]: the sweep ran to the end`, false, String(e && e.message).slice(0, 900)); }
  }
  return checks;
});

const pass = checks.length > 0 && checks.every((c) => c.pass);
for (const c of checks) console.log(`${c.pass ? 'ok  ' : 'FAIL'} ${c.name}${c.pass ? '' : '  ' + c.detail.slice(0, 900)}`);
console.log(pass ? `\nPRESET-BOXES-STILL-LIVE VERIFY: PASS (${checks.length} checks)` : `\nPRESET-BOXES-STILL-LIVE VERIFY: FAIL - ${checks.filter((c) => !c.pass).length}/${checks.length} failed`);
process.exit(pass ? 0 : 1);
