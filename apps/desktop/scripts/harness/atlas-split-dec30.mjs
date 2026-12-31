// THE NEW MAP BESIDE A PAGE AND IN THE WORLD ROOM (MAPS; Fable, Dec 30: it stands there as it does on its own Board, and she loses nothing by it). One component draws a map in both (reorg/split/SplitBoard.tsx).
//   B1  World room: the new map stands in the Map's column, with its own two presses on an empty Map; today's Draw door, its zoom buttons and a tool that would do nothing are not there
//   B2  her brush paints land there, and it is kept on the Map Board        B3  a place set down there is her Place Card
//   B4  Ctrl+Z in the map takes the place back, and the land stays          B5  Delete pressed outside the map takes nothing; in the map it takes what is picked
//   B6  beside a Page: the same map stands, and the Page is beside it       B7  New Card there makes a Card, kept with her words
// RED before SplitBoard mounts studio/atlas (B1). Run (from apps/desktop; dist-web built): WS_WEBGL=1 node scripts/harness/atlas-split-dec30.mjs.
import fs from 'node:fs';
import path from 'node:path';
Object.assign(process.env, { WS_REORG: '1', WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_PLACE: '1', WS_FLOURISH: '1', WS_WEBGL: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const J = (v) => JSON.stringify(v);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const AT = '2026-04-01T00:00:00.000Z';
const OUT = process.env.RUNNER_TEMP ? path.join(process.env.RUNNER_TEMP, 'suite', 'shots') : process.env.WS_SHOTS;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const checks = [];
// said as it goes, so that a run that is cut short shows how far it came
const ok = (name, pass, detail = '') => { checks.push({ name, pass: !!pass }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  [${J(detail).slice(0, 900)}]`}`); };

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const until = (cond, label, timeout = 30000) => app.waitFor(cond, { label, timeout }).then(() => true, () => false);
  const shot = async (name) => { if (OUT) fs.writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const small = () => q('window.wrizoAtlasSize = { tw: 512, jw: 256, ratio: 0.6 }; null');
  const go = async (hash) => {
    await q(`window.__was = 1; history.replaceState(null, '', '/?reorg=1${hash}'); null`);
    await app.reload();
    const came = await until("!window.__was && document.readyState === 'complete' && !document.querySelector('.wz-splash')", hash, 60000);
    await small();
    return came;
  };
  const centre = (sel) => q(`(() => { const e = document.querySelector(${J(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: r.width, h: r.height, left: r.left, top: r.top }; })()`);
  const press = async (x, y) => { await app.mouseMove(x, y); await app.mouseDown(x, y); await app.mouseUp(x, y); await sleep(500); };
  const tap = async (sel) => { const p = await centre(sel); if (!p) return false; await press(p.x, p.y); return true; };
  const drag = async (from, to, steps = 14) => { await app.mouseMove(from.x, from.y); await app.mouseDown(from.x, from.y); for (let i = 1; i <= steps; i += 1) { await app.mouseMove(Math.round(from.x + ((to.x - from.x) * i) / steps), Math.round(from.y + ((to.y - from.y) * i) / steps)); await sleep(30); } await app.mouseUp(to.x, to.y); await sleep(600); };
  let map = null;
  const spot = (fx, fy) => ({ x: Math.round(map.left + map.w * fx), y: Math.round(map.top + map.h * fy) });
  const A = '[data-split-atlas] [data-atlas]';
  const kept = () => q("(() => { window.wrizoFlushNow(); const e = JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]').find((v) => v.id === 'sp-map'); const live = (e?.boxes || []).filter((b) => !b.deletedAt && !b.purgedAt), meta = live.find((b) => b.kind === 'board-meta'); return { held: meta?.land?.held?.length || 0, cards: live.filter((b) => b.kind === 'text').map((b) => b.text) }; })()");
  const after = async (ms = 2600) => { await sleep(ms); return kept(); };
  const key = (k, ctrl = false) => q(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: ${J(k)}, ctrlKey: ${ctrl}, bubbles: true, cancelable: true })); null`);

  await app.emulateDpr(1, 1366, 768);
  await app.emulateMedia([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-theme','plateau'); null");
  await app.goto('/?reorg=1');
  await until("typeof window.wrizoCreateJournalPage === 'function'", 'the seams');
  const meta = { id: 'sp-meta', kind: 'board-meta', x: 0, y: 0, w: 0, h: 0, z: 0, boardKind: 'map', updatedAt: AT };
  const drawer = await q(`(() => { const d = window.wrizoCreateDrawer('The Salt Road'), set = window.wrizoCreateProject('Salt Road', 'creative'); window.wrizoSetProjectDrawer(set.id, d.id);
    window.wrizoCreateJournalPage({ id: 'sp-page', text: 'The harbour book.', createdAt: ${J(AT)}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoCreateJournalPage({ id: 'sp-map', text: 'The Salt Coast', createdAt: ${J(AT)}, pageType: 'board', boxes: ${J([meta])}, source: 'page', origin: 'project', projectId: set.id });
    window.wrizoFlushNow(); return d.id; })()`);
  await go(`#/world/${drawer}`);
  const stood = () => until(`!!document.querySelector('${A}[data-stands]')`, 'the new map stands', 60000);
  const up = await stood();
  ok('B1: the World room: the new map stands, with its two presses; no Draw door, no zoom buttons, no Add Page', up && await q(`!!document.querySelector('${A} [data-atlas-start=land]') && !document.querySelector('[data-world-first=map], .wz-world-draw') && !document.querySelector('.wz-world-map [data-split-zoom]') && !document.querySelector('${A} [data-atlas-tool=page]') && !!document.querySelector('${A} [data-atlas-tool=card]')`), { up });
  await shot('world-1366-empty');

  await tap(`${A} [data-atlas-start=land]`);
  map = await centre(`${A} canvas`);
  if (map) await drag(spot(.4, .42), spot(.62, .48));
  const painted = await after(4000);
  ok('B2: her brush paints land in the World room, kept on the Map Board', painted.held > 100, painted);

  await tap(`${A} [data-atlas-tool=site]`);
  if (map) await press(spot(.5, .45).x, spot(.5, .45).y);
  const placed = await after();
  ok('B3: a place set down there is her Place Card', placed.cards.length === 1, placed);
  await shot('world-1366-place');

  await q(`document.querySelector('${A}')?.focus(); null`);
  await key('z', true);
  const undone = await after();
  ok('B4: Ctrl+Z in the map takes the place back, and the land stays', placed.cards.length === 1 && undone.cards.length === 0 && undone.held > 100, undone);

  if (map) await press(spot(.44, .4).x, spot(.44, .4).y);
  const again = await after();
  await q('document.activeElement?.blur(); null');
  await key('Delete');
  const outside = await after();
  await q(`document.querySelector('${A}')?.focus(); null`);
  await key('Delete');
  const inside = await after();
  ok('B5: Delete outside the map takes nothing; in the map it takes what is picked', again.cards.length === 1 && outside.cards.length === 1 && inside.cards.length === 0, { again, outside, inside });

  await app.emulateDpr(1, 2048, 1152);
  await go('#/page/sp-page');
  await until("typeof window.wrizoSplit?.open === 'function' && !!document.querySelector('[contenteditable=true], textarea')", 'her Page and the split seam');
  await sleep(1500);
  await q("window.wrizoSplit.open('sp-page', { entryId: 'sp-map' }); null");
  const beside = await stood();
  const sides = await q(`(() => { const a = document.querySelector('${A}')?.getBoundingClientRect(); return a && { w: Math.round(a.width), h: Math.round(a.height), page: !!document.querySelector('[contenteditable=true], textarea') }; })()`);
  ok('B6: beside a Page the same map stands, and her Page with it', beside && !!sides && sides.w > 250 && sides.h > 300 && sides.page, sides);
  await shot('split-2048');

  await tap(`${A} [data-atlas-tool=card]`);
  const open = await until("!!document.querySelector('[role=dialog] textarea, [role=dialog] [contenteditable=true]')", 'the Card pop-up', 15000);
  if (open) { await app.type('The bell rang twice.'); await sleep(1500); await key('Escape'); }
  const carded = await after();
  ok('B7: New Card there makes a Card of her words', carded.cards.some((c) => c.includes('The bell rang twice.')), { open, carded });
  await shot('split-2048-card');
});

let fails = 0;
for (const c of checks) if (!c.pass) fails += 1;
console.log(fails === 0 && checks.length === 7 ? `\nATLAS-SPLIT-DEC30 VERIFY: PASS (${checks.length} checks)` : `\nATLAS-SPLIT-DEC30 VERIFY: FAIL - ${fails}/${checks.length} failed`);
if (process.env.HARNESS_PARKED === '1') console.log('\nATLAS-SPLIT-DEC30 PARKED: PASS (0 records) - a new file; it parks nothing');
process.exit(fails === 0 && checks.length === 7 ? 0 : 1);
