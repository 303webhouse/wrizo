// map-foot-clear-dec24.mjs - THE RULER AND 2D, 3D, LOOK LIE ON NOTHING (VISUAL-B's walk, Dec 24: in Flux the open Ink menu pushed the ruler along, to where the Look row already stood, and the ruler lay under it;
// studio/map/MapRuler.tsx, looks/map-looks.css). On a Map's own Board with a drawn land, the Ink menu open as it arrives, at 2560, in Machina, Arbor and Flux:
//   F1..F3  the ruler and each of 2D, 3D and Look take a press at their own middle, and no two of them overlap
// Verdict: `MAP-FOOT-CLEAR VERIFY: PASS|FAIL`. Run on Actions (harness.yml), never on the box without a turn.
import { readFileSync } from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('MAP-FOOT-CLEAR PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 600) });
const LAND = readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];
const MAP = [{ id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: LAND, view: '3d', at: AT } },
  { id: 'varn', kind: 'text', x: 0.5, y: 0.2, w: 0.1, h: 0.06, z: 1, text: 'Varn', updatedAt: AT }];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  await app.emulateDpr(1, 2560, 1250);
  let n = 0;
  for (const theme of ['machina', 'plateau', 'flux']) {
    n += 1;
    await app.goto('/?reorg=1');
    // SUCCESSOR (FIX; Nick's yes, Dec 30, 10:51 am: the new map stands where the old one did, and this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await app.reload(); await soft("typeof window.wrizoCreateJournalPage === 'function'"); await sleep(600);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'mf-map', text: 'Map', pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes: ${J(MAP)} }); window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/mf-map'); null"); await app.reload();
    const stood = await soft("!!document.querySelector('.wz-map-looks--foot [data-map-view=\"2d\"]') && !!document.querySelector('[data-board-ruler] button')", 20000);
    await soft("!document.querySelector('.wz-splash')"); await sleep(1800);
    // PARKED (MAPS, Dec 25, the Map's strip: the Ruler stands in the strip; Nick's yes 12:41 am, the menus, piece I), verbatim:
    //>const m = await ev(`(() => { const all = [['ruler', '[data-board-ruler] button'], ['2D', '.wz-map-looks--foot [data-map-view="2d"]'], ['3D', '.wz-map-looks--foot [data-map-view="3d"]'], ['Look', '.wz-map-looks--foot [data-map-look-door]']].map(([name, sel]) => { const e = document.querySelector(sel); if (!e) return { name }; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { name, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), takes: !!t && (t === e || e.contains(t)) }; });
    //>const meet = []; for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) { const a = all[i], b = all[j]; if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) meet.push(a.name + '+' + b.name); }
    //>return { theme: document.documentElement.getAttribute('data-theme'), menu: document.querySelector('.wz-drawer-slide--left')?.parentElement?.getAttribute('data-open') ?? null, all, meet }; })()`);
    //>ok(`F${n} ${theme}: the ruler, 2D, 3D and Look each take a press and none lies on another, the Ink menu open`, stood && m.theme === theme && m.all.every((x) => x.takes) && m.meet.length === 0, J({ stood, m }));
    // (MAPS: a Map opens with its menu shut now, and in the Board's frame its Pen opens it, beside the strip)
    const pen = await ev("(() => { if (document.querySelector('.wz-sliver')?.getAttribute('data-open') === 'true') return null; const e = document.querySelector('[data-map-tool=\"pen\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()");
    if (pen) { await app.mouseMove(pen.x, pen.y); await app.mouseDown(pen.x, pen.y); await app.mouseUp(pen.x, pen.y); await sleep(1200); }
    const m = await ev(`(() => { const all = [['ruler', '.wz-map-tools [data-map-tool="ruler"]'], ['2D', '.wz-map-looks--foot [data-map-view="2d"]'], ['3D', '.wz-map-looks--foot [data-map-view="3d"]'], ['Look', '.wz-map-looks--foot [data-map-look-door]']].map(([name, sel]) => { const e = document.querySelector(sel); if (!e) return { name }; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { name, l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), takes: !!t && (t === e || e.contains(t)) }; });
      const meet = []; for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) { const a = all[i], b = all[j]; if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) meet.push(a.name + '+' + b.name); }
      return { theme: document.documentElement.getAttribute('data-theme'), menu: document.querySelector('.wz-drawer-slide--left')?.parentElement?.getAttribute('data-open') ?? null, all, meet }; })()`);
    ok(`F${n} ${theme}: the strip\'s Ruler and 2D, 3D and Look each take a press and none lies on another, the Ink menu open`, stood && m.theme === theme && m.all.every((x) => x.takes) && m.meet.length === 0, J({ stood, m }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 3 ? `MAP-FOOT-CLEAR VERIFY: FAIL (${failed} of ${checks.length})` : `MAP-FOOT-CLEAR VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 3 ? 1 : 0);
