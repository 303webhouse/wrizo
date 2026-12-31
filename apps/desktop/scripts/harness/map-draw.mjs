// DRAW TERRAIN, THE BRUSHES' FIRST TOUCH (TUTOR-B; terrain-build-brief-dec23.md, part D). The real app, a real pointer, the kept heights read back.
//   D1  an empty Map offers Draw Terrain beside Randomize; pressed, the brushes are in her hand and nothing is saved
//   D2  Land: a stroke on the sea is kept as land, with the brush's ring on the sheet
//   D3  an outline whose ends meet fills
//   D4  Water takes land away; Raise lifts it; Lower presses it down
//   D5  each stroke is one Undo
//   D6  one tool at a time: the ruler puts the brushes away
//   D7  the eleven stand in a column beside the map, two across, covering none of it, each shown as the map draws it
//   D8  Woods paints trees on dry land, kept with the land; one Undo
//   D9  River, Road and Border are her own lines, marked; the river ends at the shore
//   D10 Place: a kind, a press, a name: an ordinary Place Card with its kind in the Size line; one Undo sends it to the Trash
//   D11 Clear takes woods and lines away, never land; one Undo brings both back
//   D13 the line she is dragging shows in the ink it will have, on a look's own paper (MAPS, Dec 24): Flux's look, its night sheet, under a light page
//   D12 Fable's five (Dec 24, 1:51 am), in Arbor and Nomad on a large screen with Place in hand: the whole column is seen, its × is at its head, a picture at rest has no line round it, and nothing lies over Water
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
  // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
  //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'light', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
  await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page: 'light', fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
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

  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>const under = await ev(`(() => { const b = document.querySelector('[data-board-ruler] button'); if (!b) return 'no button'; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return b.contains(e) ? 'the button' : String(e?.className?.baseVal ?? e?.className) + ' ' + e?.tagName; })()`);
  //>await press('[data-board-ruler] button', 800);
  const under = await ev(`(() => { const b = document.querySelector('[data-map-tool="ruler"]'); if (!b) return 'no button'; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return b.contains(e) ? 'the button' : String(e?.className?.baseVal ?? e?.className) + ' ' + e?.tagName; })()`);
  await press('[data-map-tool="ruler"]', 800);   // one Ruler now, the strip's
  const off = await ev("({ tray: !!document.querySelector('[data-draw-tray]'), sheet: !!document.querySelector('[data-draw-sheet]'), ruler: !!document.querySelector('[data-ruler-sheet]') })");
  await shot('ruler-after-brushes-1366');
  ok('D6 one tool at a time: the ruler puts the brushes away', !off.tray && !off.sheet && off.ruler, { ...off, under });

  // the ruler put away, the brushes come back by the dice tray's Terrain tab
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-board-ruler] button', 600);
  //>await press('[data-dice-mark]', 900); await press('[data-dice-tool="terrain"]', 1800);
  await press('[data-map-tool="ruler"]', 600);
  await press('[data-map-tool="shape"]', 1800);   // and the brushes come back by the strip's Shape
  const column = await ev(`(() => { const tray = document.querySelector('[data-draw-tray]')?.getBoundingClientRect(), wrap = document.querySelector('.board-canvas-wrap')?.getBoundingClientRect();
    const b = [...document.querySelectorAll('[data-draw-tool]')].map((x) => ({ tool: x.dataset.drawTool, l: Math.round(x.getBoundingClientRect().left) }));
    return { beside: !!tray && !!wrap && tray.left >= wrap.right - 1 && tray.right <= window.innerWidth, b, across: [...new Set(b.filter((x) => x.tool !== 'clear').map((x) => x.l))].length, pictures: [...document.querySelectorAll('[data-draw-picture]')].map((c) => c.dataset.of || '') }; })()`);
  await shot('column-1366');
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>ok('D7 the eleven stand in a column beside the map, two across, covering none of it, each with its picture', column.beside && column.b.map((x) => x.tool).join() === 'land,water,raise,lower,woods,marsh,river,road,border,place,clear' && column.across === 2 && column.pictures.length === 10 && column.pictures.every((o) => o === 'machina'), column);
  ok('D7s the seven shape brushes stand in a column beside the map, two across, covering none of it, each but Clear with its picture', column.beside && column.b.map((x) => x.tool).join() === 'land,water,raise,lower,woods,marsh,clear' && column.across === 2 && column.pictures.length === 6 && column.pictures.every((o) => o === 'machina'), column);

  const entry = () => ev(`(() => { window.wrizoFlushNow?.(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'md-b'); const meta = (e?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land ?? {};
    return { held: meta.held ?? '', cover: meta.cover, lines: (e?.strokes ?? []).filter((k) => k.line).map((k) => ({ line: k.line, a: [k.points[0].x, k.points[0].y], z: [k.points[k.points.length - 1].x, k.points[k.points.length - 1].y] })), cards: (e?.boxes ?? []).filter((b) => b.kind === 'text').map((b) => ({ text: b.text, kind: b.cardKind, fields: b.fields, x: b.x, y: b.y, gone: !!(b.deletedAt || b.purgedAt) })) }; })()`);
  // how many squares of a cover are marked so (studio/land/cover.ts: two bits a square)
  const marked = (cover, what) => { if (!cover) return 0; const b = Buffer.from(cover.slice(3), 'base64'); let n = 0; for (let i = 0; i < 96 * 60; i += 1) if (((b[i >> 2] >> ((i & 3) * 2)) & 3) === what) n += 1; return n; };
  const later = async (check, label) => { const t0 = Date.now(); for (;;) { const e = await entry(); if (check(e) || Date.now() - t0 > 7000) return e; await sleep(250); } };

  // a broad land to work on, drawn now: one outline round the middle of the sheet
  await press('[data-draw-tool=land]');
  const wide = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [0.45 + Math.cos(a) * 0.22, 0.27 + Math.sin(a) * 0.15]; });
  await draw(wide);
  const base = await entry();
  await press('[data-draw-tool=woods]');
  await draw([[0.34, 0.24], [0.42, 0.27]]);
  const woods = await later((e) => marked(e.cover, 1) > marked(base.cover, 1), 'woods');
  await shot('woods-1366');
  await undo();
  const unwooded = await later((e) => e.cover === base.cover, 'undone');
  await draw([[0.34, 0.24], [0.42, 0.27]]);
  const again = await later((e) => marked(e.cover, 1) > marked(base.cover, 1), 'woods again');
  ok('D8 Woods paints trees on dry land, kept with the land; one Undo', marked(woods.cover, 1) > marked(base.cover, 1) + 10 && woods.held === base.held && unwooded.cover === base.cover && again.cover === woods.cover, { before: marked(base.cover, 1), after: marked(woods.cover, 1), undone: unwooded.cover === base.cover });

  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-draw-tool=river]');
  await press('[data-map-tool="river"]');   // River, Road, Border and Place are the strip's own now
  await draw([[0.45, 0.25], [0.55, 0.3], [0.72, 0.4], [0.76, 0.43]]);
  const river = await later((e) => e.lines.some((k) => k.line === 'river'), 'river');
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-draw-tool=road]');
  await press('[data-map-tool="road"]');
  await draw([[0.3, 0.3], [0.4, 0.34], [0.52, 0.32]]);
  const road = await later((e) => e.lines.some((k) => k.line === 'road'), 'road');
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-draw-tool=border]');
  await press('[data-map-tool="border"]');
  await draw([[0.5, 0.16], [0.53, 0.24], [0.5, 0.34]]);
  const border = await later((e) => e.lines.some((k) => k.line === 'border'), 'border');
  await shot('lines-1366');
  const mouth = river.lines.find((k) => k.line === 'river');
  ok('D9 River, Road and Border are her own lines, marked; the river ends at the shore', border.lines.map((k) => k.line).join() === 'river,road,border' && !!mouth && at(river.held, mouth.z[0], mouth.z[1] * 1.6) < 0.03 && Math.abs(mouth.z[0] - 0.76) > 0.02 && border.held === base.held, { lines: border.lines, mouth: mouth && at(river.held, mouth.z[0], mouth.z[1] * 1.6) });

  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await press('[data-draw-tool=place]');
  await press('[data-map-tool="place"]');
  await press('[data-draw-kind=town]');
  const r = await rect('.board-canvas'), px = Math.round(r.l + 0.38 * r.w), py = Math.round(r.t + 0.19 * r.w);
  await app.mouseMove(px, py); await app.mouseDown(px, py); await app.mouseUp(px, py); await sleep(500);
  const asked = !!(await rect('[data-draw-name]'));
  await ev("(() => { const i = document.querySelector('[data-draw-name]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'Varn'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); return null; })()");
  const placed = await later((e) => e.cards.some((c) => c.text === 'Varn'), 'the place');
  await shot('place-1366');
  const varn = placed.cards.filter((c) => c.text === 'Varn');
  await undo();
  const taken = await later((e) => e.cards.filter((c) => c.text === 'Varn').every((c) => c.gone), 'taken back');
  ok('D10 Place: a kind, a press, a name: a Place Card with its kind in the Size line; one Undo', asked && varn.length === 1 && varn[0].kind === 'studio-place' && Object.values(varn[0].fields ?? {}).includes('Town') && Math.abs(varn[0].x - 0.38) < 0.01 && Math.abs(varn[0].y - 0.19) < 0.01 && taken.cards.filter((c) => c.text === 'Varn').every((c) => c.gone), { asked, varn });

  const before = await entry();
  await press('[data-draw-tool=clear]');
  await draw([[0.3, 0.3], [0.34, 0.25], [0.42, 0.27], [0.4, 0.34]]);
  const cleared = await later((e) => marked(e.cover, 1) < marked(before.cover, 1) && !e.lines.some((k) => k.line === 'road'), 'cleared');
  await shot('cleared-1366');
  await undo();
  const restored = await later((e) => e.cover === before.cover && e.lines.length === before.lines.length, 'restored');
  ok('D11 Clear takes woods and lines away, never land; one Undo brings both back', marked(cleared.cover, 1) < marked(before.cover, 1) && !cleared.lines.some((k) => k.line === 'road') && cleared.lines.some((k) => k.line === 'border') && cleared.held === before.held && restored.cover === before.cover && restored.lines.length === 3, { woods: [marked(before.cover, 1), marked(cleared.cover, 1)], lines: [before.lines.length, cleared.lines.map((k) => k.line), restored.lines.length] });

  const seen = {};
  for (const theme of ['plateau', 'nomad']) {
    await app.emulateDpr(1, 2560, 1250);
    await ev(`localStorage.setItem('wrizo-theme', ${J(theme)}); window.__was = 1; location.hash = '#/'; null`);
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function'", 'the theme', 45000);
    await ev("location.hash = '#/page/md-b'; null");
    await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Map again', 20000);
    // Arbor's room is chosen and read back, so no check depends on the hour it runs
    if (theme === 'plateau') await ev("document.documentElement.setAttribute('data-room', 'dark'); null");
    await sleep(1500);
    // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
    //>await ev("document.querySelector('[data-dice-mark]')?.click(); null"); await sleep(900);
    //>await ev("document.querySelector('[data-dice-tool=\"terrain\"]')?.click(); null");
    //>await until("!!document.querySelector('[data-draw-tool=place]')", 'the brushes', 20000);
    //>await sleep(900);
    //>await ev("document.querySelector('[data-draw-tool=place]').click(); null"); await sleep(900);
    await ev("document.querySelector('[data-map-tool=\"shape\"]')?.click(); null");
    await until("!!document.querySelector('[data-draw-tool=water]')", 'the brushes', 20000);
    await sleep(900);
    seen[theme] = await ev(`(() => { const tray = document.querySelector('[data-draw-tray]'), t = tray.getBoundingClientRect(), r = tray.querySelector('[data-draw-random]').getBoundingClientRect(), x = tray.querySelector('[data-draw-close]').getBoundingClientRect(), first = tray.querySelector('[data-draw-tool]').getBoundingClientRect(), water = tray.querySelector('[data-draw-tool=water]'), w = water.querySelector('[data-draw-tile]').getBoundingClientRect();
      const lined = [...tray.querySelectorAll('[data-draw-tool][aria-pressed="false"] [data-draw-tile]')].filter((e) => getComputedStyle(e).outlineStyle !== 'none' && parseFloat(getComputedStyle(e).outlineWidth) > 0).length;
      const over = [[0.5, 0.5], [0.9, 0.5], [0.9, 0.9], [0.1, 0.9]].filter(([a, b]) => !water.contains(document.elementFromPoint(w.left + a * w.width, w.top + b * w.height))).length;
      return { room: document.documentElement.getAttribute('data-room'), tall: tray.scrollHeight - tray.clientHeight, foot: r.bottom - Math.min(t.bottom, window.innerHeight), head: x.bottom <= first.top, lined, over }; })()`);
    await shot(`column-${theme}-2560`);
  }
  ok('D12 in Arbor and Nomad the whole column is seen, its × at its head, no line round a resting picture, nothing over Water', ['plateau', 'nomad'].every((k) => seen[k].tall <= 1 && seen[k].foot <= 1 && seen[k].head && seen[k].lined === 0 && seen[k].over === 0) && seen.plateau.room === 'dark', seen);

  // D13: Flux's theme with a light page, its own look on the map: her ink there is white, while she drags as after
  await app.emulateDpr(1, 1366, 768);
  await ev("localStorage.setItem('wrizo-theme', 'flux'); window.__was = 1; location.hash = '#/'; null");
  await app.reload();
  await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function'", 'Flux', 45000);
  await ev("location.hash = '#/page/md-b'; null");
  await until("!!document.querySelector('.board-canvas') && !document.querySelector('.wz-splash')", 'the Map in Flux', 20000);
  await until("!!document.querySelector('canvas[data-map-look=flux]')", 'Flux\'s picture', 40000);
  await sleep(800);
  // PARKED (MAPS, Dec 25, the Map's strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
  //>await ev("document.querySelector('[data-dice-mark]')?.click(); null"); await sleep(900);
  //>await ev("document.querySelector('[data-dice-tool=\"terrain\"]')?.click(); null");
  //>await until("!!document.querySelector('[data-draw-tool=road]')", 'the brushes', 20000);
  //>await sleep(900);
  //>await ev("document.querySelector('[data-draw-tool=road]').click(); null"); await sleep(700);
  await ev("document.querySelector('[data-map-tool=\"road\"]')?.click(); null");
  await until("!!document.querySelector('[data-draw-tool=clear]')", 'the road', 20000);
  await sleep(900);
  const q = await rect('.board-canvas'), pts = [[0.5, 0.1], [0.56, 0.13], [0.62, 0.11]].map(([x, y]) => [Math.round(q.l + x * q.w), Math.round(q.t + y * q.w)]);
  await app.mouseMove(pts[0][0], pts[0][1]); await app.mouseDown(pts[0][0], pts[0][1]);
  for (const [x, y] of pts.slice(1)) await app.mouseMove(x, y);
  await sleep(500);
  const lum = `(r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255`;
  const dragged = await ev(`(() => { const L = ${lum}; const c = document.querySelector('[data-draw-line]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const at = []; let sum = 0;
    const box = c.getBoundingClientRect();
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const p = i / 4; at.push([box.left + (((p % c.width) + 0.5) * box.width) / c.width, box.top + ((Math.floor(p / c.width) + 0.5) * box.height) / c.height]); sum += L(d[i], d[i + 1], d[i + 2]); }
    window.__pv = at; return { n: at.length, lum: at.length ? sum / at.length : null }; })()`);
  await app.mouseUp(pts[2][0], pts[2][1]);
  await sleep(3000);
  // her ink is on the pen's own sheet, which is as tall as the whole Board: each dot is found by where it stands on the screen, on whichever of the sheet's layers holds it
  const kept_ = await ev(`(() => { const L = ${lum}; const layers = [...document.querySelectorAll('.wz-board-ink-sheet canvas')].filter((c) => c.width).map((c) => ({ c, box: c.getBoundingClientRect(), d: c.getContext('2d').getImageData(0, 0, c.width, c.height).data })); let sum = 0, n = 0;
    for (const [x, y] of window.__pv) for (const { c, box, d } of layers) { const cx = Math.floor(((x - box.left) * c.width) / box.width), cy = Math.floor(((y - box.top) * c.height) / box.height); if (cx < 0 || cy < 0 || cx >= c.width || cy >= c.height) continue; const i = (cy * c.width + cx) * 4; if (d[i + 3] > 200) { sum += L(d[i], d[i + 1], d[i + 2]); n += 1; break; } }
    return { n, lum: n ? sum / n : null, layers: layers.map((l) => [l.c.width, l.c.height]) }; })()`);
  await shot('flux-road-1366');
  ok('D13 the road she is dragging shows in the ink it will have, on Flux\'s own paper', dragged.n > 20 && kept_.n > 5 && Math.abs(dragged.lum - kept_.lum) < 0.2 && dragged.lum > 0.7, { dragged, kept: kept_ });
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-DRAW VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-DRAW VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
