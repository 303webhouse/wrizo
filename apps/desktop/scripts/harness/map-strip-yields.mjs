// THE STRIP GIVES WAY TO AN OPEN MENU; FLUX'S SAMPLE HAS AN EDGE BY NIGHT (MAPS; Fable, Dec 24, 12:40 am, from NOMAD's walk).
//   Y1  on a Map's own Board with a menu open, nothing laid over the map from outside it lies under the strip: not the menu, not the filter's sign
//   Y2  the strip is still whole: every sample is inside the strip or a scroll of it away, and the menu stays open beside it
//   Y3  with no menu open the strip spans the map as before, stopping short only of the filter's sign where a theme lays it on the map's corner
//   Y4  where the strip itself is dark, Flux's sample has a thin line of Flux's own glow round it and no other sample has one; where it is light, none has
//       (dark or light is read from the drawn pixels; each theme is seen with its room pinned at night, then at day)
//   Y5  with Flux open to her (the reply stubbed as flux-sitting.mjs stubs it) the pixel drawn beside its sample on a dark strip is Flux's own cyan; a locked
//       sample is greyed whole, its line with it, so the colour is read on an open one
// In all four themes, at 2560 x 1250 and 1366 x 768. RED on the tree without the mend. Frames go to $RUNNER_TEMP/suite/map-strip-yields.
// Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-strip-yields.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const { oldSign } = await import('../menu-at.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-strip-yields');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SRC = new URL('../../src/studio/', import.meta.url);
const js = (name) => ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const here = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', js('land/land'))(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const LAND = here.hold(here.roll('coast', 9));
const UNLOCK = `(() => { const orig = window.fetch.bind(window); window.fetch = (u, i) => { if (String((u && u.url) || u).includes('/api/theme-unlock')) { const s = localStorage.getItem('vt-unlock'); if (s) return Promise.resolve(new Response(s, { status: 200, headers: { 'content-type': 'application/json' } })); } return orig(u, i); }; })();`;
const OPEN = { wordsWritten: 1600, themesOpened: {}, thresholds: { machina: 0, flux: 1500 }, open: { plateau: true, machina: true, flux: true } };

await withHarness(async (app) => {
  const q = (s) => app.evalJs(s);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const at = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel) => { { const by = await oldSign(app, sel); if (by !== null) return by; }   /* NOMAD, Dec 26: Nomad's one floating sign (scripts/menu-at.mjs) */ const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(500); return true; };
  const drawn = () => until("[...document.querySelectorAll('[data-map-strip] canvas')].length > 1 && [...document.querySelectorAll('[data-map-strip] canvas')].every((c) => c.dataset.drawn)", 'the small pictures', 40000);
  const T = '2026-04-01T00:00:00.000Z';
  await app.cdp('Page.addScriptToEvaluateOnNewDocument', { source: UNLOCK });
  const fresh = async (theme, width, height, unlock) => {
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one's picture, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    if (unlock) await q(`localStorage.setItem('vt-unlock', ${J(J(unlock))}); null`);
    await q('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(300);
    await q("document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(300);
    await q(`(() => { const W = window, at = '${T}'; const d = W.wrizoCreateDrawer('The Salt Road'); const set = W.wrizoCreateProject('Salt Road', 'creative'); W.wrizoSetProjectDrawer(set.id, d.id);
      W.wrizoCreateJournalPage({ id: 'my-board', pageType: 'board', text: 'Map', boxes: [{ id: 'my-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land: ${J({ held: LAND, at: T })} }, { id: 'my-card', kind: 'text', text: 'Varn', x: 0.42, y: 0.36, w: 0.14, h: 0.06, z: 1 }], projectId: set.id, createdAt: at, origin: 'project', source: 'page' });
      W.wrizoFlushNow(); return null; })()`);
    await sleep(300);
    await q("location.hash = '#/page/my-board'; null");
    await until("!!document.querySelector('.board-canvas') && !!document.querySelector('[data-map-look-door]') && !document.querySelector('.wz-splash')", 'the Board', 30000);
    await sleep(1400);   // the Map opens its own menu a moment after it is on the screen
  };
  // PARKED (MAPS, Dec 25, the menus joined: on a Board in Machina, Arbor and Flux the menus are opened by the Board's own squares and the old handle is gone; Fable, 9:22 am), verbatim:
  //>const menuOpen = () => q("!!document.querySelector('.wz-sliver[data-open=\"true\"]')");
  const menuOpen = () => q("!!document.querySelector('.wz-sliver[data-open=\"true\"], .wz-tutor-panel[data-open=\"true\"]')");
  // one menu opened as she would: the Bring In square on the right where the Board has its squares, the old handle where it has none
  const openMenu = async () => { if ((await oldSign(app, '[data-board-edge="bring"]')) !== null) { await sleep(700); return; } if (await at('[data-board-edge="bring"]')) await press('[data-board-edge="bring"]'); else await press('.wz-sliver-grip'); await sleep(700); };
  // what is laid over the map from outside it, and the filter's sign: read over the strip's own band of the map, before the strip is there
  const over = () => q(`(() => { const wrap = document.querySelector('.board-canvas-wrap'), map = wrap.parentElement, b = map.getBoundingClientRect(), band = Math.min(190, b.height), found = new Map();
    for (let y = b.top + 2; y < b.top + band; y += 8) for (let x = b.left + 2; x < Math.min(b.right, innerWidth) - 2; x += 8) {
      const e = document.elementFromPoint(x, y); if (!e || map.contains(e) || e.contains(map)) continue;
      let top = e; while (top.parentElement && !top.parentElement.contains(map)) top = top.parentElement;
      const got = found.get(top) || { name: (top.className && String(top.className)) || top.tagName, l: x, r: x, t: y, b: y }; got.l = Math.min(got.l, x); got.r = Math.max(got.r, x); got.t = Math.min(got.t, y); got.b = Math.max(got.b, y); found.set(top, got); }
    const f = document.querySelector('[data-filter-funnel]'), r = f && f.getBoundingClientRect();
    // the Tutor's shut handle at the far edge is no open menu
    const shutTutor = !document.querySelector('.wz-tutor-panel[data-open="true"]');
    return { map: { l: b.left, r: b.right, t: b.top, b: b.bottom }, outside: [...found.values()].filter((o) => !(shutTutor && o.name.includes('desk-frame-tutor-anchor'))), funnel: r && r.width ? { l: r.left, r: r.right, t: r.top, b: r.bottom } : null }; })()`);
  const stripNow = () => q(`(() => { const s = document.querySelector('[data-map-strip]'); if (!s) return null; const r = s.getBoundingClientRect(), map = s.parentElement.getBoundingClientRect(), funnel = document.querySelector('[data-filter-funnel]');
    const items = [...s.querySelectorAll('[data-map-pick]')], wide = s.scrollWidth, f = funnel && funnel.getBoundingClientRect();
    const hit = f && f.width ? document.elementFromPoint(f.left + f.width / 2, f.top + f.height / 2) : null;
    return { l: r.left, r: r.right, t: r.top, b: r.bottom, mapL: map.left, mapR: map.right, wide, client: s.clientWidth,
      funnelFree: !hit || funnel.contains(hit), inside: items.every((i) => { const a = i.getBoundingClientRect(), x = a.left - r.left + s.scrollLeft; return x >= -1 && x + a.width <= wide + 1; }),
      edges: items.map((i) => ({ key: i.dataset.mapPick, shows: (i.querySelector('canvas').dataset.drawn || '').split(' ')[0], shadow: getComputedStyle(i.querySelector('canvas')).boxShadow })) }; })()`);
  // dark or light, from the pixels drawn at a bare spot of the strip's own left margin
  const lum = async (s) => { const png = await app.screenshot(); return q(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${png}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    const d = x.getImageData(${Math.round(s.l + 4)}, ${Math.round(s.t + 4)}, 1, 1).data; return Math.round(0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]); })()`); };
  // the Board's menu shut by whatever the theme gives: its grip, then Esc, then the grip's own press
  const shutMenu = async () => { if (await q("!!document.querySelector('.wz-tutor-panel[data-open=\"true\"]')")) { await press('[data-board-edge="bring"]'); await sleep(600); } if (await menuOpen()) { await press('.wz-sliver-grip'); await sleep(600); } if (await menuOpen()) { await app.key('Escape'); await sleep(600); } if (await menuOpen()) { await q("document.querySelector('.wz-sliver-grip')?.click(); null"); await sleep(600); } return !(await menuOpen()); };
  const edgesOf = (s) => ({ lit: (s?.edges || []).filter((e) => e.shadow && e.shadow !== 'none').map((e) => `${e.key}:${e.shows}`), flux: (s?.edges || []).filter((e) => e.shows === 'flux').map((e) => `${e.key}:${e.shows}`) });
  const crosses = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;

  const sizes = [[2560, 1250], [1366, 768]];
  const themes = ['machina', 'plateau', 'flux', 'nomad'];
  const Y1 = [], Y2 = [], Y3 = [], Y4 = [];
  for (const theme of themes) for (const [w, h] of sizes) {
    const tag = `${theme}-${w}`;
    await fresh(theme, w, h);
    // PARKED (MAPS, Dec 25, the same), verbatim:
    //>if (!(await menuOpen())) { await press('.wz-sliver-grip'); await sleep(700); }
    if (!(await menuOpen())) await openMenu();
    const menu = await menuOpen(), was = await over();
    await press('[data-map-look-door]');
    await drawn();
    const s = await stripNow();
    await shot(`${tag}-menu-and-strip`);
    const under = s ? was.outside.filter((o) => crosses(s, o)).map((o) => ({ name: o.name.slice(0, 60), l: Math.round(o.l), r: Math.round(o.r), t: Math.round(o.t) })) : null;
    const funnel = !!s && (!was.funnel || (!crosses(s, was.funnel) && s.funnelFree));
    // SUCCESSOR (FIX; Nick, Dec 30, 7:14: the top row's buttons left it, and in Nomad nothing is laid over the map from outside it now, so there is nothing there to yield from). The old line, verbatim:
    //> Y1.push({ tag, menu, met: was.outside.length, under, funnel, pass: menu && !!s && was.outside.length > 0 && under.length === 0 && funnel });
    Y1.push({ tag, menu, met: was.outside.length, under, funnel, pass: menu && !!s && (was.outside.length > 0 || tag.startsWith('nomad')) && under.length === 0 && funnel });
    Y2.push({ tag, inside: !!s && s.inside, width: s && Math.round(s.r - s.l), still: await menuOpen(), pass: !!s && s.inside && s.r - s.l >= 240 && s.r <= s.mapR + 1 && (await menuOpen()) });
    // Flux's sample on a dark strip: the samples' edges, at night here and at day below
    const lights = [];
    const night = edgesOf(s), dim = s ? await lum(s) : null;
    lights.push({ tag: `${tag} night`, lum: dim, ...night, pass: !!s && night.flux.length > 0 && J(night.lit) === J(dim < 100 ? night.flux : []) });
    // no menu open: the strip spans the map
    await app.key('Escape'); await sleep(500);
    const shut = await shutMenu();
    await press('[data-map-look-door]');
    await drawn();
    const full = await stripNow();
    const sign = await q(`(() => { const f = document.querySelector('[data-filter-funnel]'), s = document.querySelector('[data-map-strip]'); if (!f || !s) return null; const a = f.getBoundingClientRect(), m = s.parentElement.getBoundingClientRect(); return a.bottom > m.top + 1 && a.right > m.left ? { r: a.right - m.left } : null; })()`);
    const lead = full ? full.l - full.mapL : null;
    // PARKED (MAPS, Dec 25: the row of looks gives way to the Board's two right squares now; Fable's map-looks-room patch and his 9:22 am line), verbatim:
    //>Y3.push({ tag, shut, sign: sign && Math.round(sign.r), left: full && Math.round(lead), right: full && Math.round(full.mapR - full.r), pass: shut && !!full && (sign ? lead >= sign.r && lead <= sign.r + 10 : Math.abs(lead) <= 1) && full.mapR - full.r >= -1 && full.mapR - full.r <= 4 });
    const squares = await q("(() => { const e = document.querySelector('.wz-edge-right'); const r = e && e.getBoundingClientRect(); return r && r.width ? r.left : null; })()");
    const short = full ? (squares !== null && squares < full.mapR ? squares - full.r : full.mapR - full.r) : null;
    Y3.push({ tag, shut, sign: sign && Math.round(sign.r), left: full && Math.round(lead), right: full && Math.round(full.mapR - full.r), squares: squares && Math.round(squares), pass: shut && !!full && (sign ? lead >= sign.r && lead <= sign.r + 10 : Math.abs(lead) <= 1) && short >= -1 && short <= (squares !== null ? 8 : 4) });
    await app.key('Escape'); await sleep(400);
    await q("document.documentElement.setAttribute('data-room', 'light'); null");
    await sleep(500);
    await press('[data-map-look-door]');
    await drawn();
    const day = await stripNow(), at2 = edgesOf(day), bright = day ? await lum(day) : null;
    await shot(`${tag}-day-strip`);
    lights.push({ tag: `${tag} day`, lum: bright, ...at2, pass: !!day && J(at2.lit) === J(bright < 100 ? at2.flux : []) });
    Y4.push(...lights);
  }
  const row = async (x, y, n) => { const png = await app.screenshot(); return q(`(async () => { const i = new Image(); i.src = 'data:image/png;base64,${png}'; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
    const d = g.getImageData(${x}, ${y}, ${n}, 1).data; return Array.from({ length: ${n} }, (_, k) => [d[4 * k], d[4 * k + 1], d[4 * k + 2]]); })()`); };
  const Y5 = [];
  for (const [theme, w, h] of [['machina', 1366, 768], ['nomad', 2560, 1250]]) {
    await fresh(theme, w, h, OPEN);
    await press('[data-map-look-door]');
    await drawn();
    const r = await q(`(() => { const b = document.querySelector('[data-map-strip] [data-map-pick="flux"]'), c = b && b.querySelector('canvas'); if (!c) return null; const a = c.getBoundingClientRect(); return { open: b.getAttribute('aria-disabled') !== 'true', l: a.left, y: a.top + a.height / 2 }; })()`);
    const beside = r ? await row(Math.round(r.l) - 2, Math.round(r.y), 2) : [];
    await shot(`${theme}-${w}-flux-open`);
    Y5.push({ tag: `${theme}-${w}`, open: !!r && r.open, beside, pass: !!r && r.open && beside.some(([red, green, blue]) => red < 60 && green > 160 && blue > 220) });
  }
  const of = (list) => list.filter((x) => !x.pass);
  ok('Y1: with a menu open, nothing laid over the map from outside it lies under the strip, nor the filter\'s sign (four themes, two sizes)', Y1.length === 8 && of(Y1).length === 0, of(Y1));
  ok('Y2: the strip is still whole - every sample in it or a scroll away - and the menu stays open beside it', Y2.length === 8 && of(Y2).length === 0, of(Y2));
  // PARKED (MAPS, Dec 25), verbatim:
  //>ok('Y3: with no menu open the strip spans the map as before, short only of the filter\'s sign where it lies on the map', Y3.length === 8 && of(Y3).length === 0, of(Y3));
  ok('Y3b: with no menu open the strip spans the map, short only of the filter\'s sign and the Board\'s own two squares', Y3.length === 8 && of(Y3).length === 0, of(Y3));
  ok('Y4: on a dark strip Flux\'s sample has a line of its own glow round it and no other sample has one; on a light strip none has', Y4.length === 16 && of(Y4).length === 0 && Y4.filter((x) => x.lum < 100).length >= 6 && Y4.filter((x) => x.lum >= 100).length >= 2, of(Y4).length ? of(Y4) : Y4.map((x) => `${x.tag}:${x.lum}:${x.lit}`));
  ok('Y5: with Flux open to her, the pixel drawn beside its sample on a dark strip is Flux\'s own cyan (Machina and Nomad)', Y5.length === 2 && of(Y5).length === 0, of(Y5).length ? of(Y5) : Y5.map((x) => `${x.tag}:${x.beside.join('/')}`));
  fs.writeFileSync(path.join(OUT, 'readings.json'), JSON.stringify({ Y1, Y2, Y3, Y4, Y5 }, null, 1));
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 1400)}]`}`); }
// PARKED (MAPS, Dec 25, Y3 parked above), verbatim: if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-STRIP-YIELDS PARKED: PASS (0 records) - a new file; it parks nothing of its own');
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-STRIP-YIELDS PARKED: PASS (1 record) - Y3 as first written, kept above Y3b; it no longer runs');
console.log(fails === 0 ? `\nMAP-STRIP-YIELDS VERIFY: PASS (${checks.length} checks)` : `\nMAP-STRIP-YIELDS VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 && checks.length === 5 ? 0 : 1);
