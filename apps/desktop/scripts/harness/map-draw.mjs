// DRAW TERRAIN, THE BRUSHES' FIRST TOUCH (TUTOR-B; terrain-build-brief-dec23.md, part D). The real app, a real pointer, the kept heights read back.
//   D1  an empty Map offers Draw Terrain beside Randomize; pressed, the brushes are in her hand and nothing is saved
//   D2  Land: a stroke on the sea is kept as land, with the brush's ring on the sheet
//   D3  an outline whose ends meet fills
//   D4  Water takes land away; Raise lifts it; Lower presses it down
//   D5  each stroke is one Undo
//   D6  one tool at a time: the ruler puts the brushes away
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-draw. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-draw.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const L = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/studio/land/land.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-draw');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
const dry = (held) => { const l = held ? L.read(held) : null; return l ? l.z.reduce((n, v) => n + (v >= L.SEA ? 1 : 0), 0) : 0; };
const tall = (held) => { const l = held ? L.read(held) : null; return l ? l.z.reduce((n, v) => n + Math.max(0, v - L.SEA), 0) : 0; };
// 0 or more is land (heightAt reads from the shore)
const at = (held, x, y) => { const l = held ? L.read(held) : null; return l ? L.heightAt(l, x, y) : -1; };

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 15000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const rect = (sel) => ev(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, w: r.width, h: r.height } : null; })()`);
  const press = async (sel, wait = 600) => { const r = await rect(sel); if (!r) return false; const x = Math.round(r.l + r.w / 2), y = Math.round(r.t + r.h / 2); await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(wait); return true; };
  // across and down both a share of the sheet's width, through the points given
  const raw = () => ev("(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'md-b')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held ?? ''");
  // a stroke is kept when she lifts and the Board saves a moment later (2 s): waited for
  const settled = async (before) => { await until(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'md-b')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held ?? '') !== ${J(before)}`, 'saved', 7000); await sleep(500); };
  const draw = async (points) => { const before = await raw(); const r = await rect('.board-canvas'); if (!r) return; const p = points.map(([x, y]) => [Math.round(r.l + x * r.w), Math.round(r.t + y * r.w)]);
    await app.mouseMove(p[0][0], p[0][1]); await app.mouseDown(p[0][0], p[0][1]);
    for (let k = 1; k < p.length; k += 1) for (let i = 1; i <= 5; i += 1) await app.mouseMove(Math.round(p[k - 1][0] + ((p[k][0] - p[k - 1][0]) * i) / 5), Math.round(p[k - 1][1] + ((p[k][1] - p[k - 1][1]) * i) / 5));
    await app.mouseUp(p[p.length - 1][0], p[p.length - 1][1]); await settled(before); };
  const stored = () => ev(`(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'md-b'); return (e?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held ?? ''; })()`);
  const undo = async () => { const before = await raw(); const did = await ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`); await settled(before); return did; };

  await app.emulateDpr(1, 1366, 768);
  await ev("location.hash = '#/'; null"); await sleep(300);
  await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'light', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await ev('window.__was = 1; null');
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
  await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
    W.wrizoCreateJournalPage({ id: 'md-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [ { id: 'md-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at } ] });
    W.wrizoFlushNow(); return null; })()`);
  await ev("location.hash = '#/page/md-b'; null");
  await until("!!document.querySelector('[data-beginning=draw]') && !document.querySelector('.wz-splash')", 'the door', 20000);
  await sleep(1200);

  const offers = await ev("[...document.querySelectorAll('.wz-beginnings [data-beginning]')].map((b) => b.dataset.beginning)");
  await press('[data-beginning=draw]', 1200);
  const hand = await ev("({ tray: !!document.querySelector('[data-draw-tray]'), tool: document.querySelector('[data-draw-sheet]')?.dataset.drawSheet ?? null, offers: document.querySelectorAll('.wz-beginnings [data-beginning]').length })");
  await shot('brushes-1366');
  ok('D1 an empty Map offers Draw Terrain beside Randomize; pressed, the brushes are in her hand and nothing is saved', offers[0] === 'terrain' && offers[1] === 'draw' && hand.tray && hand.tool === 'land' && hand.offers === 0 && (await stored()) === '', { offers, hand });

  await app.mouseMove(600, 300); await sleep(300);
  const ring = !!(await rect('[data-draw-ring]'));
  await draw([[0.45, 0.3], [0.55, 0.32]]);
  const first = await stored();
  ok('D2 a stroke of Land on the sea is kept as land, with the ring on the sheet', ring && dry(first) > 20 && at(first, 0.5, 0.31 * 1.6) >= 0, { ring, dry: dry(first), mid: at(first, 0.5, 0.31 * 1.6) });

  // a ring drawn round a place far from any land, its ends meeting
  // high on the sheet: the brushes' own bar lies along its foot
  const circle = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [0.72 + Math.cos(a) * 0.09, 0.22 + Math.sin(a) * 0.09]; });
  await draw(circle);
  const filled = await stored();
  ok('D3 an outline whose ends meet fills', at(filled, 0.72, 0.22 * 1.6) >= 0 && dry(filled) > dry(first) + 80, { middle: at(filled, 0.72, 0.22 * 1.6), dry: [dry(first), dry(filled)] });
  await shot('filled-1366');

  await press('[data-draw-tool=raise]');
  await draw([[0.68, 0.2], [0.76, 0.24]]);
  const raised = await stored();
  await press('[data-draw-tool=lower]');
  await draw([[0.7, 0.2], [0.74, 0.22]]);
  const lowered = await stored();
  await press('[data-draw-tool=water]');
  await draw([[0.64, 0.22], [0.8, 0.22]]);
  const watered = await stored();
  await shot('water-1366');
  ok('D4 Water takes land away, Raise lifts it, Lower presses it down', tall(raised) > tall(filled) && tall(lowered) < tall(raised) && dry(watered) < dry(lowered), { tall: [tall(filled), tall(raised), tall(lowered)], dry: [dry(lowered), dry(watered)] });

  const undid = await undo();
  const back = await stored();
  ok('D5 one Undo takes back the last stroke and no more', undid && back === lowered, { undid, same: back === lowered });

  const under = await ev(`(() => { const b = document.querySelector('[data-board-ruler] button'); if (!b) return 'no button'; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return b.contains(e) ? 'the button' : String(e?.className?.baseVal ?? e?.className) + ' ' + e?.tagName; })()`);
  await press('[data-board-ruler] button', 800);
  const off = await ev("({ tray: !!document.querySelector('[data-draw-tray]'), sheet: !!document.querySelector('[data-draw-sheet]'), ruler: !!document.querySelector('[data-ruler-sheet]') })");
  await shot('ruler-after-brushes-1366');
  ok('D6 one tool at a time: the ruler puts the brushes away', !off.tray && !off.sheet && off.ruler, { ...off, under });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-DRAW VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-DRAW VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
