// THE LOOK'S SHEET AND ITS TOOLS (MAPS; Fable, Dec 23, 9:16 pm, items 2 and 3). The real app, by the styles the screen ends up with.
//   T1  2D, 3D and Look ▾ by a Board's zoom read at 4.5 to 1 or better on what they stand on: every theme, by day and by night, on a light page and on a dark one
//   T2  the strip's names do too
//   P1  under a look the sheet takes that look's paper: no white round a torn edge or a clear one (Ink and Wash here; Arbor's and Flux's where their files are on the tree)
//   P2  with Machina's lines the sheet keeps the theme's own paper
// RED on the tree without the mend. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-looks-sheet.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-sheet');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SRC = new URL('../../src/studio/', import.meta.url);
const module_ = (name) => { const out = ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText; const m = { exports: {} }; new Function('require', 'module', 'exports', out)(() => { throw new Error(`${name} imports`); }, m, m.exports); return m.exports; };
const L = module_('land/land');
const LAND = L.hold(L.roll('coast', 9));
const { LOOK_COLOURS } = module_('map/looks/names');
const has = (file) => fs.existsSync(new URL(`map/looks/${file}.ts`, SRC));
const rgbOf = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

// each word's ink against what it stands on (WCAG's ratio), and the sheet's own colour
const MEASURE = (sel) => `(() => {
  const read = (s) => { const n = s.match(/-?[\\d.]+/g); if (!n) return null; const unit = s.startsWith('color(') ? 255 : 1; return [n[0] * unit, n[1] * unit, n[2] * unit, n.length > 3 ? Number(n[3]) : 1]; };
  const ground = (el) => { for (let e = el; e; e = e.parentElement) { const c = read(getComputedStyle(e).backgroundColor); if (c && c[3] > 0.98) return c; } return [255, 255, 255, 1]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  return [...document.querySelectorAll(${J(sel)})].map((e) => {
    const g = ground(e), f = read(getComputedStyle(e).color), on = [0, 1, 2].map((i) => f[i] * f[3] + g[i] * (1 - f[3])), a = lum(on), b = lum(g);
    return { what: e.textContent.trim(), ratio: Math.floor(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100, ink: getComputedStyle(e).color, ground: 'rgb(' + g.slice(0, 3).join(', ') + ')' };
  });
})()`;

await withHarness(async (app) => {
  const q = (s) => app.evalJs(s);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const at = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(350); return true; };

  const T = '2026-04-01T00:00:00.000Z';
  const fresh = async (theme) => {
    await app.emulateDpr(1, 1366, 768);
    await app.goto('/');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one's picture, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    await q('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(400);
    await q(`(() => { const W = window, at = '${T}'; const set = W.wrizoCreateProject('Salt Road', 'creative');
      const meta = (land) => ({ id: 'mt-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land });
      const board = (id, look) => W.wrizoCreateJournalPage({ id, pageType: 'board', text: id, boxes: [meta({ held: ${J(LAND)}, at: at, ...(look ? { look } : {}) })], projectId: set.id, createdAt: at, origin: 'project', source: 'page' });
      board('mt-own'); board('mt-ink', 'ink'); board('mt-lines', 'machina'); W.wrizoFlushNow(); return set.id; })()`);
    await sleep(300);
  };
  const open = async (id) => { await q("location.hash = '#/'; null"); await sleep(300); await q(`location.hash = '#/page/${id}'; null`); await until("!!document.querySelector('.board-canvas [data-map-land]') && !document.querySelector('.wz-splash')", 'the Board'); await sleep(500); };
  const room = async (theme, when) => {
    if (theme === 'machina') await q(`window.machina2Clock && window.machina2Clock('${when === 'day' ? '12:00' : '23:00'}'); null`);
    else if (theme !== 'flux') await q(`document.documentElement.setAttribute('data-room', '${when === 'day' ? 'light' : 'dark'}'); null`);
    await sleep(250);
  };
  const sheet = () => q("getComputedStyle(document.querySelector('.board-canvas')).backgroundColor");
  const drawn = (look) => until(`!!document.querySelector('canvas[data-map-look="${look}"][data-shown="true"]:not([data-plain])')`, `the ${look} picture`, 40000);

  await app.cdp('Runtime.enable');
  const tools = [], names = [], low = { tools: 99, names: 99 };
  for (const theme of ['machina', 'plateau', 'flux', 'nomad']) {
    await fresh(theme);
    await open('mt-lines');
    await until("!!document.querySelector('[data-map-looks] [data-map-look-door]')", 'the three', 8000);
    await press('[data-map-look-door]');
    await until("!!document.querySelector('[data-map-strip]')", 'the strip', 8000);
    for (const when of ['day', 'night']) for (const page of ['light', 'dark']) {
      await room(theme, when);
      await q(`document.documentElement.setAttribute('data-page', '${page}'); null`);
      await sleep(250);
      const here = `${theme} ${when} ${page}`;
      const three = await q(MEASURE('[data-map-looks] button'));
      const strip = await q(MEASURE('[data-map-strip] button > span:not(.wz-map-strip-note)'));
      for (const [list, got, key, n] of [[tools, three, 'tools', 3], [names, strip, 'names', 2]]) {
        if (got.length < n) list.push(`${here}: only ${got.length} found`);
        for (const m of got) { low[key] = Math.min(low[key], m.ratio); if (!(m.ratio >= 4.5)) list.push(`${here} ${m.what} ${m.ratio} (${m.ink} on ${m.ground})`); }
      }
      if (when === 'night' && page === 'light') await shot(`${theme}-night-light`);
    }
  }
  ok(`T1: 2D, 3D and Look by the zoom read at 4.5 to 1 or better in every theme, room and page (lowest ${low.tools})`, tools.length === 0, tools.slice(0, 8).join(' | '));
  ok(`T2: and the strip's names do (lowest ${low.names})`, names.length === 0, names.slice(0, 8).join(' | '));

  const wrong = [], cases = [['machina', 'mt-ink', 'ink'], ...(has('arbor') ? [['plateau', 'mt-own', 'arbor']] : []), ...(has('flux') ? [['flux', 'mt-own', 'flux']] : [])];
  for (const [theme, board, look] of cases) {
    await fresh(theme);
    await open(board);
    const shown = await drawn(look);
    await sleep(400);
    const paper = await sheet(), want = rgbOf(LOOK_COLOURS[look].paper);
    if (!shown || paper !== want) wrong.push(`${look}: ${shown ? '' : 'no picture, '}sheet ${paper}, its paper ${want}`);
    await shot(`${theme}-${look}-sheet`);
  }
  ok(`P1: under a look the sheet takes its paper (${cases.map((c) => c[2]).join(', ')})`, wrong.length === 0, wrong.join(' | '));

  await fresh('machina');
  await open('mt-ink');
  await drawn('ink');
  await open('mt-lines');
  await sleep(600);
  const own = await q("(() => { const s = document.querySelector('.board-canvas'); const was = s.getAttribute('style'); const p = document.createElement('div'); p.style.background = 'var(--paper)'; s.appendChild(p); const want = getComputedStyle(p).backgroundColor; p.remove(); return { sheet: getComputedStyle(s).backgroundColor, want, looks: document.querySelectorAll('canvas[data-map-look]').length, was }; })()");
  ok('P2: with Machina\'s lines the sheet keeps the theme\'s own paper', own.looks === 0 && own.sheet === own.want, own);
});

let fails = 0;
for (const c of checks) { if (!c.pass) fails += 1; console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail.slice(0, 900)}]`}`); }
if (process.env.HARNESS_PARKED === '1') console.log('\nMAP-LOOKS-SHEET PARKED: PASS (0 records) - a new file; it parks nothing of its own');
console.log(fails === 0 ? `\nMAP-LOOKS-SHEET VERIFY: PASS (${checks.length} checks)` : `\nMAP-LOOKS-SHEET VERIFY: FAIL - ${fails}/${checks.length} failed`);
process.exit(fails === 0 && checks.length === 4 ? 0 : 1);
