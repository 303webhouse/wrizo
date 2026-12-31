// world-map-whole-dec24.mjs - THE WORLD'S MAP OPENS SHOWING ITS WHOLE WIDTH (VISUAL-B's walk, Dec 24: beside her Page at 2560 the Map ran past the side and its right-hand places were cut off; reorg/split/SplitBoard.tsx).
// Machina, a drawn land:
//   M1  in the room at 1366: the land stands whole inside the Map's place
//   M2  beside her Page at 2560: the same
//   M3  beside her Page at 1366 (one of the three, the Map first): the same
// Verdict: `WORLD-MAP-WHOLE VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { readFileSync } from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('WORLD-MAP-WHOLE PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 500) });
const LAND = readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.05, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: LAND, view: '3d', at: AT } };
const BOARDS = [['wm-cast', 'People', [def('person', 'Person'), card('maren', 'Maren Oake\nHarbourmaster.', 0.05, { cardKind: 'person' })]], ['wm-map', 'Map', [META, card('light', 'Tern Light', 0.5, { x: 0.86, w: 0.1, h: 0.06 })]]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await sleep(wait); return true; };
  let n = 0;
  for (const [where, w, h] of [['room', 1366, 768], ['beside', 2560, 1250], ['beside', 1366, 768]]) {
    n += 1;
    await app.emulateDpr(1, w, h); await app.goto('/?reorg=1');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); null");
    await ev("localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', 'machina'); null");
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'"); await sleep(600);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'wm-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoPatchEntry('wm-page', { pageSettings: { menuType: 'paper' } }); localStorage.setItem('wrizo-mode-page-wm-page', 'drafting');
      window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/wm-page'); null"); await app.reload();
    await soft("!!document.querySelector('[data-world-door]') && !!document.querySelector('.forward-only-editor')"); await soft("!document.querySelector('.wz-splash')"); await sleep(600);
    await press('[data-world-door]', 2200);
    if (where === 'beside') await press('[data-world-split="all"]', 600);
    const root = where === 'beside' ? '.wz-split-asset [data-world]' : '.wz-world';
    const stood = await soft(`!!document.querySelector('${root} .wz-split-board-canvas canvas[data-map-land]')`);
    await sleep(1600);
    const m = await ev(`(() => { const w = document.querySelector('${root}'); if (!w) return null; const wrap = w.querySelector('.wz-split-board-wrap'), sheet = w.querySelector('.wz-split-board-canvas'), land = w.querySelector('canvas[data-map-land]'); if (!wrap || !sheet || !land) return null;
      const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(r.right) }; }; return { wrap: R(wrap), land: R(land), scale: w.querySelector('[data-split-scale]')?.textContent ?? null }; })()`);
    ok(`M${n} ${where} at ${w}: the land stands whole inside the Map's place`, stood && m && m.land.l >= m.wrap.l - 1 && m.land.r <= m.wrap.r + 1, J({ stood, m }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 3 ? `WORLD-MAP-WHOLE VERIFY: FAIL (${failed} of ${checks.length})` : `WORLD-MAP-WHOLE VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 3 ? 1 : 0);
