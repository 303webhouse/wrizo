// THE MAP'S 2D, 3D AND LOOK IN THE WORLD ROOM, IN EVERY THEME (MAPS; Dec 24). Seen at 1366 in Nomad's room: the Map's zoom buttons sat on "3D" and "Look", because the room's bar makes every button in it a round of 26 px.
//   B1  in each theme's room, at 2560 and at 1366, the three stand clear: no button of the Map's head or bar lies on another, and no word is cut
//   B2  which of 2D and 3D is chosen can be seen
// Frames go to $RUNNER_TEMP/suite/map-bar. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-looks-bar-dec24.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-bar');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const SRC = new URL('../../src/studio/', import.meta.url);
const js = (name) => ts.transpileModule(fs.readFileSync(new URL(`${name}.ts`, SRC), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const here = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', js('land/land'))(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const LAND = here.hold(here.roll('coast', 9));
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (s) => app.evalJs(s);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const at = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } : null; })()`);
  const press = async (sel) => { const p = await at(sel); if (!p) return false; await app.mouseMove(p.x, p.y); await app.mouseDown(p.x, p.y); await sleep(40); await app.mouseUp(p.x, p.y); await sleep(450); return true; };

  // a Page of a set in a Drawer, with a Map Board that keeps a land; then the World room from the Page
  const room = async (theme, width, height) => {
    await app.emulateDpr(1, width, height);
    await app.goto('/');
    await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
    if (theme === 'nomad') await q("localStorage.setItem('wrizo-nomad', '1'); localStorage.setItem('wrizo-nomad-doors-named', '1'); null");
    await q('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && !!window.wrizoCreateProject && !!window.wrizoTheme && !document.querySelector('.wz-splash')", 'a new document', 45000);
    await q(`window.wrizoTheme.set('${theme}'); null`);
    await sleep(400);
    await q(`(() => { const W = window, at = '${T}'; const d = W.wrizoCreateDrawer('The Salt Road'); const set = W.wrizoCreateProject('Salt Road', 'creative'); W.wrizoSetProjectDrawer(set.id, d.id);
      const page = (e) => W.wrizoCreateJournalPage({ ...e, projectId: set.id, createdAt: at, origin: 'project', source: 'page' });
      page({ id: 'mb-page', text: 'The tide was early.' });
      page({ id: 'mb-board', pageType: 'board', text: 'Map', boxes: [{ id: 'mb-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at, land: { held: ${J(LAND)}, at } }, { id: 'mb-card', kind: 'text', text: 'Varn', x: 0.42, y: 0.36, w: 0.14, h: 0.06, z: 1 }] });
      return true; })()`);
    await q('window.wrizoFlushNow(); null');
    await q("location.hash = '#/page/mb-page'; null");
    await until("!!document.querySelector('.forward-only-editor')", 'her Page');
    await sleep(500);
    if (theme === 'nomad') { await q("document.querySelector('.nomad-here')?.click(); null"); await sleep(700); }
    await until("!!document.querySelector('[data-world-door]')", 'the door', 10000);
    await q("document.querySelector('[data-world-door]')?.click(); null");
    const came = await until("!!document.querySelector('[data-world] [data-map-looks] [data-map-look-door]')", 'the room with the three', 25000);
    await sleep(1400);
    return came;
  };

  // every button of the Map's head and bar; the three's own words measured against their boxes
  const read = () => q(`(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: Math.round(r.width), h: Math.round(r.height) }; };
    const all = [...document.querySelectorAll('[data-world] :is(.wz-world-head, .wz-split-board-bar) button')].filter((b) => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden' && b.getBoundingClientRect().width > 0);
    const name = (b) => (b.textContent.trim() || b.getAttribute('aria-label') || b.className).slice(0, 24);
    const mine = all.filter((b) => b.closest('[data-map-looks]'));
    const lies = [];
    for (const m of mine) for (const o of all) { if (o === m) continue; const a = R(m), c = R(o); const x = Math.min(a.r, c.r) - Math.max(a.l, c.l), y = Math.min(a.b, c.b) - Math.max(a.t, c.t); if (x > 1 && y > 1) lies.push([name(m), name(o), Math.round(x)]); }
    const cut = mine.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => [name(b), b.scrollWidth, b.clientWidth]);
    const seen = (b) => { const s = getComputedStyle(b); return [s.color, s.borderBottomColor, s.borderBottomWidth, s.backgroundColor, s.fontWeight].join('|'); };
    const two = document.querySelector('[data-world] [data-map-view="2d"]'), three = document.querySelector('[data-world] [data-map-view="3d"]');
    return { mine: mine.map((b) => [name(b), R(b).w, R(b).h]), lies, cut, two: two && seen(two), three: three && seen(three) }; })()`);

  const got = [];
  for (const theme of ['nomad', 'machina', 'flux', 'plateau']) {
    for (const [width, height] of [[2560, 1250], [1366, 768]]) {
      const came = await room(theme, width, height);
      const flat = came ? await read() : null;
      fs.writeFileSync(path.join(OUT, `${theme}-${width}.png`), Buffer.from(await app.screenshot(), 'base64'));
      let pressed = null;
      if (came) {
        await press('[data-world] [data-map-view="3d"]');
        await app.mouseMove(8, 700); await sleep(500);
        pressed = await read();
        fs.writeFileSync(path.join(OUT, `${theme}-${width}-3d.png`), Buffer.from(await app.screenshot(), 'base64'));
      }
      got.push({ tag: `${theme}-${width}`, came, flat, pressed });
    }
  }

  ok('B1 in each theme\'s room, at 2560 and at 1366, no button of the Map\'s lies on another and no word of the three is cut',
    got.length === 8 && got.every((g) => g.came && g.flat?.mine.length >= 3 && !g.flat.lies.length && !g.flat.cut.length && !g.pressed.lies.length && !g.pressed.cut.length),
    J(got.map((g) => [g.tag, g.came, g.flat?.mine, g.flat?.lies, g.flat?.cut])));
  ok('B2 which of 2D and 3D is chosen can be seen', got.every((g) => g.pressed?.two && g.pressed.three !== g.pressed.two), J(got.map((g) => [g.tag, g.pressed?.two === g.pressed?.three, g.pressed?.three])));
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 1800)}]`}`);
const failed = checks.filter((c) => !c.pass).length + (checks.length === 2 ? 0 : 1);
console.log(failed ? `\nMAP-LOOKS-BAR-DEC24 VERIFY: FAIL (${failed} of ${checks.length})` : `\nMAP-LOOKS-BAR-DEC24 VERIFY: PASS (${checks.length} checks)`);
process.exitCode = failed ? 1 : 0;
