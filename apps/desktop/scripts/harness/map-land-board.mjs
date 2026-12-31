// THE KEPT LAND UNDER HER INK ON A MAP BOARD (TUTOR-B; Fable, Dec 23, 5:51 pm: "the land under her ink on the Map Board, its picture painted once, Keep, Undo, two devices"). The real app, a real Board. No button
// asks for Keep yet (the Wrizors are drawing where it stands), so it is asked through the Board's own door, wrizoKeepLand.
//   K1  a Board with no land draws none
//   K2  Keep lays the land on the sheet: at its head, as wide as the sheet, the sheet tall enough for all of it, under her Cards, and it takes no press
//   K3  painted once: a scroll paints nothing again
//   K4  Keep is one Undo, through the Board's own Undo
//   K5  a land kept on another device comes to the open Board
//   K6  on a dark page the land is drawn dark, on a light page light
//   K7  beside her Page, in Split Screen, the Map shows the same land under the same Cards
//   K8  a map in Arbor's look wears Arbor's border, rose and the Board's name, on the Board and beside her Page; it takes no press (Fable, Dec 23, 8:41 pm)
// RED on the tree without the build. Frames go to $RUNNER_TEMP/suite/map-board. Run (from apps/desktop; dist-web built; needs a box turn on the PC): node scripts/harness/map-land-board.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1' });
const { withHarness } = await import('../runtime-verify.mjs');

const require = createRequire(import.meta.url);
const ts = require('typescript');
const OUT = path.join(process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite') : os.tmpdir(), 'map-board');
fs.mkdirSync(OUT, { recursive: true });
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: typeof detail === 'string' ? detail : J(detail) });
// another land, rolled here, for the "other device"
const landModule = (() => { const m = { exports: {} }; new Function('require', 'module', 'exports', ts.transpileModule(fs.readFileSync(new URL('../../src/studio/land/land.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(() => { throw new Error('no imports'); }, m, m.exports); return m.exports; })();
const OTHER = landModule.hold(landModule.roll('islands', 5));
const LAND = '[data-map-land]';

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 20000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64'));
  const state = () => ev(`(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    const sheet = document.querySelector('.board-canvas'), c = document.querySelector(${J(LAND)}), card = document.querySelector('.board-box[data-box-id="ml-card"]');
    let luma = null, ink = 0;
    if (c && c.width) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const seen = new Map(); for (let i = 0; i < d.length; i += 64) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; seen.set(k, (seen.get(k) || 0) + 1); } const [most] = [...seen].sort((a, b) => b[1] - a[1])[0]; luma = (0.2126 * (most >> 16) + 0.7152 * ((most >> 8) & 255) + 0.0722 * (most & 255)) / 255; ink = seen.size; }
    // a Map opens as a drawing surface, its ink sheet over everything: so "under her Card" is read from the order things are painted in, not from what a press would hit
    let onTop = null; if (card && c) onTop = Number(getComputedStyle(card).zIndex) > Number(getComputedStyle(c).zIndex) && !!(c.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING);
    else if (card) onTop = true;
    const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ml-b'), meta = (e?.boxes ?? []).find((b) => b.kind === 'board-meta');
    return { sheet: sheet && R(sheet), land: c && R(c), painted: c ? Number(c.dataset.painted || 0) : 0, tone: c?.dataset.mapLand ?? null, press: c ? getComputedStyle(c).pointerEvents : null, first: c ? sheet.firstElementChild === c : null, luma, colours: ink, onTop, stored: meta?.land ?? null, kind: meta?.boardKind ?? null }; })()`);
  const undoButton = () => ev(`(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Undo' && x.getBoundingClientRect().width); if (!b) return false; b.click(); return true; })()`);
  const flush = () => ev('window.wrizoFlushNow?.(); null');

  const board = async (page) => {
    await app.emulateDpr(1, 1366, 768);
    await ev("location.hash = '#/'; null"); await sleep(300);
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme-prefs', ${J(J({ voice: 'serif', page, fade: 'on' }))}); localStorage.setItem('wrizo-theme', 'machina'); history.replaceState(null, '', '/?reorg=1#/'); null`);
    await ev('window.__was = 1; null');
    await app.reload();
    await until("!window.__was && document.readyState === 'complete' && typeof window.wrizoCreateProject === 'function' && !!localStorage.getItem('wz.owner')", 'a new document, signed in', 45000);
    await ev(`(() => { const W = window, at = '2026-04-01T00:00:00.000Z'; const p = W.wrizoCreateProject('Salt Road');
      W.wrizoCreateJournalPage({ id: 'ml-b', text: 'The Salt Road', pageType: 'board', projectId: p.id, origin: 'project', source: 'page', createdAt: at, boxes: [
        { id: 'ml-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: at },
        { id: 'ml-card', kind: 'text', text: 'Varn', x: 0.42, y: 0.18, w: 0.16, h: 0.06, z: 1 },
      ] });
      W.wrizoFlushNow(); return null; })()`);
    await ev("location.hash = '#/page/ml-b'; null");
    await until("!!document.querySelector('.board-box[data-box-id=\"ml-card\"]') && !document.querySelector('.wz-splash')", 'the Board');
    await sleep(1200);
  };
  // the Board saves a moment after an act: waited for, so that what is read and patched is what she has
  const saved = () => until(`((JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ml-b')?.boxes ?? []).find((b) => b.kind === 'board-meta')?.land?.held || '').length > 100`, 'the Board saved', 8000);
  const keep = async (shape, seed) => { await until("typeof window.wrizoKeepLand === 'function'", 'the door', 8000); const done = await ev(`window.wrizoKeepLand ? window.wrizoKeepLand(${J(shape)}, ${seed}) : false`); await until(`Number(document.querySelector(${J(LAND)})?.dataset.painted || 0) > 0`, 'the picture', 8000); await saved(); await flush(); await sleep(700); return done; };

  await board('dark');
  const bare = await state();
  ok('K1 a Board with no land draws none', !bare.land && !bare.stored && !!bare.sheet, bare);
  const kept = await keep('coast', 7);
  const s = await state();
  await shot('machina-dark-1366');
  ok('K2 Keep lays the land at the head of the sheet, as wide as it, the sheet tall enough, under her Card, taking no press',
    kept === true && !!s.land && Math.abs(s.land.l - s.sheet.l) <= 1 && Math.abs(s.land.t - s.sheet.t) <= 1 && Math.abs(s.land.w - s.sheet.w) <= 1 && Math.abs(s.land.h - s.land.w / 1.6) <= 1 && s.sheet.h >= s.land.h - 1 && s.onTop === true && s.press === 'none' && s.first === true && s.colours > 3, s);
  await ev("(() => { const w = document.querySelector('.board-canvas-wrap'); w.scrollTop = 120; return null; })()"); await sleep(400);
  await ev("(() => { document.querySelector('.board-canvas-wrap').scrollTop = 0; return null; })()"); await sleep(400);
  const scrolled = await state();
  ok('K3 painted once: a scroll paints nothing again', s.painted === 1 && scrolled.painted === 1, { before: s.painted, after: scrolled.painted });
  const before = (await state()).stored;
  const pressed = await undoButton(); await sleep(900); await flush(); await sleep(300);
  const undone = await state();
  ok('K4 Keep is one Undo: the land goes, and is kept as taken back, later than it came', pressed && !undone.land && !!before && !!undone.stored && undone.stored.held === '' && undone.stored.at > before.at, { pressed, before: before?.at, after: undone.stored && { held: undone.stored.held.length, at: undone.stored.at } });

  await keep('coast', 7); await flush();
  const mine = await state();
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'ml-b'); const at = new Date(Date.parse(${J('2030-01-01T00:00:00.000Z')})).toISOString();
    window.wrizoPatchEntry('ml-b', { boxes: e.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, land: { held: ${J(OTHER)}, at } } : b)) }); window.wrizoFlushNow(); return null; })()`);
  await until(`Number(document.querySelector(${J(LAND)})?.dataset.painted || 0) > ${mine.painted}`, 'painted again', 8000); await sleep(600);
  const theirs = await state();
  ok('K5 a land kept elsewhere comes to the open Board, and her Card stays', theirs.painted > mine.painted && theirs.stored?.held === OTHER && theirs.onTop === true, { mine: mine.painted, theirs: theirs.painted, same: theirs.stored?.held === OTHER });

  await board('light');
  await keep('coast', 7);
  const day = await state();
  await shot('machina-light-1366');
  ok('K6 dark on a dark page, light on a light one', s.tone === 'night' && s.luma < 0.25 && day.tone === 'day' && day.luma > 0.85, { dark: [s.tone, s.luma], light: [day.tone, day.luma] });

  await ev(`(() => { const p = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((x) => x.id === 'ml-b').projectId; window.wrizoCreateJournalPage({ id: 'ml-p', text: 'The road to Varn', projectId: p, origin: 'project', source: 'page', createdAt: '2026-04-01T00:00:00.000Z' }); window.wrizoFlushNow(); location.hash = '#/page/ml-p'; return null; })()`);
  await until("!!window.wrizoSplit && !document.querySelector('.board-canvas')", 'her Page', 10000); await sleep(1200);
  await ev("window.wrizoSplit.open('ml-p', { entryId: 'ml-b' }); null");
  await until("!!document.querySelector('.wz-split-board [data-map-land]')", 'the land beside her Page', 10000); await sleep(900);
  const beside = await ev(`(() => { const b = document.querySelector('.wz-split-board'), c = b?.querySelector('[data-map-land]'), sheet = b?.querySelector('[data-split-board-canvas]'), card = b?.querySelector('[data-split-box="ml-card"]'); if (!c || !sheet || !card) return { there: !!c, card: !!card };
    const d = c.getContext('2d').getImageData(0, 0, Math.max(1, c.width), Math.max(1, c.height)).data; const seen = new Set(); for (let i = 0; i < d.length; i += 256) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return { there: true, card: true, first: sheet.firstElementChild === c, under: Number(getComputedStyle(card).zIndex) > Number(getComputedStyle(c).zIndex || 0), wide: Math.round(c.offsetWidth), sheet: Math.round(sheet.offsetWidth), tall: sheet.offsetHeight >= c.offsetHeight - 1, colours: seen.size }; })()`);
  await shot('beside-her-page-1366');
  const frame = (within) => ev(`(() => { const f = document.querySelector('${within} .wz-arbor-frame'); return f ? { words: f.textContent || '', press: getComputedStyle(f).pointerEvents, w: Math.round(f.getBoundingClientRect().width) } : null; })()`);
  const unframed = await frame('.wz-split-board');
  await ev(`(() => { const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries')).find((x) => x.id === 'ml-b'); window.wrizoPatchEntry('ml-b', { boxes: e.boxes.map((b) => (b.kind === 'board-meta' ? { ...b, land: { ...b.land, look: 'arbor', at: '2031-01-01T00:00:00.000Z' } } : b)) }); window.wrizoFlushNow(); return null; })()`);
  await until("!!document.querySelector('.wz-split-board .wz-arbor-frame')", 'the frame beside her Page', 10000); await sleep(1500);
  const besideFrame = await frame('.wz-split-board');
  await shot('arbor-beside-her-page-1366');
  await ev("location.hash = '#/page/ml-b'; null");
  await until("!!document.querySelector('.board-canvas .wz-arbor-frame')", 'the frame on the Board', 10000); await sleep(1500);
  const onBoard = await frame('.board-canvas');
  await shot('arbor-on-her-board-1366');
  ok('K8 Arbor\'s map wears its frame with the Board\'s name, on the Board and beside her Page, and takes no press', !unframed && !!besideFrame && !!onBoard && /The Salt Road/i.test(onBoard.words) && /The Salt Road/i.test(besideFrame.words) && onBoard.press === 'none' && besideFrame.press === 'none', { unframed, besideFrame, onBoard });
  ok('K7 beside her Page the Map shows its land, under her Card, as wide as its sheet', beside.there && beside.card && beside.first && beside.under && Math.abs(beside.wide - beside.sheet) <= 1 && beside.tall && beside.colours > 3, beside);
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${String(c.detail).slice(0, 900)}]`}`);
const fails = checks.filter((c) => !c.pass).length;
console.log(fails || !checks.length ? `\nMAP-LAND-BOARD VERIFY: FAIL - ${fails}/${checks.length} failed` : `\nMAP-LAND-BOARD VERIFY: PASS (${checks.length} checks)`);
process.exit(fails || !checks.length ? 1 : 0);
