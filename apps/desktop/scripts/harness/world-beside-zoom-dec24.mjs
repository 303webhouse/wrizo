// world-beside-zoom-dec24.mjs - BESIDE HER PAGE AT 1366 THE MAP'S ZOOM LIES ON NOTHING (VISUAL-B; Fable, Dec 24, 12:55 am: NOMAD found the World's zoom lying on 2D, 3D and Look, and mended Nomad; Machina,
// Arbor and Flux set it on the same line). In each of the three, from the World room's split mark, with a drawn land:
//   Z1..Z3  the side is narrow; the zoom stands in the Map's own corner, inside the Map, meets none of 2D, 3D, Look or the names across its head, and its + takes a press
// Verdict: `WORLD-BESIDE-ZOOM VERIFY: PASS|FAIL`. Run on Actions, never on the box without a turn.
import { readFileSync } from 'node:fs';
import { withHarness } from '../runtime-verify.mjs';

if (process.env.HARNESS_PARKED === '1') { console.log('WORLD-BESIDE-ZOOM PARKED: PASS (0 records)'); process.exit(0); }
Object.assign(process.env, { WS_REORG: '1', WS_PLACE: '1', WS_ANON: '1' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), J = JSON.stringify, AT = '2026-04-01T00:00:00.000Z';
const checks = [], ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail: String(detail).slice(0, 600) });
const LAND = readFileSync(new URL('../frames/arbor-world-frames.mjs', import.meta.url), 'utf8').match(/^const LAND = '(.*)';/m)[1];
const card = (id, text, y, extra = {}) => ({ id, kind: 'text', x: 0.05, y, w: 0.2, h: 0.1, z: 1, text, updatedAt: AT, ...extra });
const def = (id, name) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: AT, cardKindDef: { id, name, fields: [] } });
const META = { id: 'meta-map', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT, land: { held: LAND, view: '3d', at: AT } };
const BOARDS = [['wz-cast', 'People', [def('person', 'Person'), card('maren', 'Maren Oake\nHarbourmaster.', 0.05, { cardKind: 'person' })]], ['wz-map', 'Map', [META, card('varn', 'Varn', 0.2, { x: 0.4, w: 0.14, h: 0.08 })]]];

await withHarness(async (app) => {
  const ev = (js) => app.evalJs(js);
  const soft = async (e, timeout = 15000) => { try { await app.waitFor(e, { label: e.slice(0, 60), timeout }); return true; } catch { return false; } };
  const press = async (sel, wait = 1400) => { const p = await ev(`(() => { const b = [...document.querySelectorAll(${J(sel)})].find((e) => e.getBoundingClientRect().width > 0); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); if (!p) return false; await app.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await app.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await app.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 }); await sleep(wait); return true; };
  await app.emulateDpr(1, 1366, 768);
  let n = 0;
  for (const theme of ['machina', 'plateau', 'flux']) {
    n += 1;
    await app.goto('/?reorg=1');
    // SUCCESSOR (FIX, Dec 31; the new map stands where the old one did, L132, and in the World room since L133; this check reads the old one, which a machine with no WebGL 2 still draws). The old line, verbatim:
    //> await ev(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await ev(`localStorage.clear(), localStorage.setItem('wrizo-atlas', '0'); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete', '1'); localStorage.setItem('wrizo-splash-hold', '50'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-theme', ${J(theme)}); null`);
    await app.reload();
    await soft("typeof window.wrizoCreateJournalPage === 'function'"); await sleep(600);
    await ev(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'); const set = window.wrizoCreateProject('Chapters', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
      window.wrizoCreateJournalPage({ id: 'wz-page', text: 'The harbour book, counted twice.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
      for (const [id, text, boxes] of ${J(BOARDS)}) window.wrizoCreateJournalPage({ id, text, pageType: 'board', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id, boxes });
      window.wrizoPatchEntry('wz-page', { pageSettings: { menuType: 'paper' } }); localStorage.setItem('wrizo-mode-page-wz-page', 'drafting');   // in Draft: a Free Write Page takes no split
      window.wrizoFlushNow(); return true; })()`);
    await sleep(400);
    await ev("history.replaceState(null, '', '/?reorg=1#/page/wz-page'); null"); await app.reload();
    await soft("!!document.querySelector('[data-world-door]') && !!document.querySelector('.forward-only-editor')"); await soft("!document.querySelector('.wz-splash')"); await sleep(600);
    const typed = await ev(`!!document.querySelector('.mode-scroll[data-typewriter="true"], .mode-pagecol[data-zoom="true"]')`);
    await press('[data-world-door]', 2200);
    const marks = await ev("[...document.querySelectorAll('[data-world-split]')].map((e) => e.dataset.worldSplit).join(',')");
    const at = await ev("[location.hash, !!document.querySelector('.wz-world'), document.documentElement.getAttribute('data-theme')].join(' ')");
    await press('[data-world-split="all"]', 600);
    const stood = await soft("!!document.querySelector('.wz-split-asset [data-world] [data-map-looks]') && !!document.querySelector('.wz-split-asset .wz-split-board-bar')");
    await sleep(1800);
    const m = await ev(`(() => { const w = document.querySelector('.wz-split-asset [data-world]'); if (!w) return null; const R = (e) => { const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) }; };
      const bar = w.querySelector('.wz-split-board-bar'), wrap = w.querySelector('.wz-split-board-wrap'); if (!bar || !wrap) return null; const B = R(bar), W = R(wrap);
      const meet = [...w.querySelectorAll('.wz-world-head button, .wz-world-head h2, [data-map-looks] button')].filter((e) => e.getBoundingClientRect().width > 0 && !bar.contains(e)).filter((e) => { const r = R(e); return r.l < B.r && r.r > B.l && r.t < B.b && r.b > B.t; }).map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 12));
      const plus = [...bar.querySelectorAll('button')].pop(), p = plus && R(plus), top = p && document.elementFromPoint((p.l + p.r) / 2, (p.t + p.b) / 2);
      return { tier: w.getAttribute('data-tier'), theme: document.documentElement.getAttribute('data-theme'), inside: B.l >= W.l - 1 && B.r <= W.r + 1 && B.t >= W.t - 1 && B.b <= W.b + 1, meet, presses: !!top && (top === plus || plus.contains(top)), bar: B, wrap: W }; })()`);
    ok(`Z${n} ${theme}: beside her Page at 1366 the zoom stands in the Map's corner, on none of 2D, 3D, Look or the names, and takes a press`, stood && m && m.theme === theme && m.tier === 'narrow' && m.inside && m.meet.length === 0 && m.presses, J({ stood, typed, marks, at, m }));
  }
});

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${c.detail}]`}`);
const failed = checks.filter((c) => !c.pass).length;
console.log(failed || checks.length !== 3 ? `WORLD-BESIDE-ZOOM VERIFY: FAIL (${failed} of ${checks.length})` : `WORLD-BESIDE-ZOOM VERIFY: PASS (${checks.length} checks)`);
process.exit(failed || checks.length !== 3 ? 1 : 0);
