// THE PORTRAIT THAT TRIES A SHAPE ON (PRESETS-B; silhouettes-build-brief-dec23.md, section 4; the seam is INK's studio/people/tried.ts). Machina:
//   T1  while somebody is pointed at, the opened Person Card's Portrait draws them whole on paper, with the green Rolled tag by the word Person
//   T2  pointed away, her own picture (or letter) is back and the tag is gone; nothing is saved
//   T3  a House's Card does not try a person on
//   T4  the Silhouettes row opens the tray on its fifth tool with the Card still open beside it, and pointing at somebody there dresses the Portrait (INK's tray)
// Run (needs a box turn, or Actions):  node apps/desktop/scripts/harness/portrait-tries.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), DESKTOP = path.resolve(here, '..', '..'), require = createRequire(path.join(DESKTOP, 'package.json'));
const { build } = createRequire(require.resolve('vite'))('esbuild');
const res = await build({ stdin: { contents: "export { throwTwelve } from './studio/people/throw';", resolveDir: path.join(DESKTOP, 'src'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const people = await import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
const somebody = people.throwTwelve({ world: null, locks: {}, seed: 7 })[0];

const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);
process.env.WS_PLACE = '1'; process.env.WS_REORG = '1';
const { withHarness } = await import('../runtime-verify.mjs');
const fs = await import('node:fs'); const FRAMES = process.env.WR_FRAMES;
const WANT = 4;
const T = '2026-04-01T00:00:00.000Z';

await withHarness(async (app) => {
  const q = (js) => app.evalJs(js);
  const shot = async (name) => { if (FRAMES) fs.writeFileSync(path.join(FRAMES, `${name}.png`), Buffer.from(await app.screenshot(), 'base64')); };
  const waitSoft = async (expr, label) => { try { await app.waitFor(expr, { label, timeout: 12000 }); return true; } catch { return false; } };
  const card = (id, words, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text: words, updatedAt: T, ...extra });
  const def = (id, name, fields = []) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: T, cardKindDef: { id, name, fields } });
  const boxes = [def('person', 'Person', [{ id: 'portrait', name: 'Portrait', type: 'link' }]), def('house', 'House', [{ id: 'crest', name: 'Crest', type: 'link' }]), card('ilse', 'Brother Ilse', { cardKind: 'person' }), card('abbey', 'Glass Abbey', { cardKind: 'house', x: 0.5 })];

  await app.emulateDpr(1, 2560, 1250);
  await app.goto('/');
  await q("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-faces','0'); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); null");
  await app.reload();
  await waitSoft("!!document.querySelector('.wz-arrival')", 'front door');
  await waitSoft("!document.querySelector('.wz-splash')", 'splash gone');
  await q("window.wrizoTheme.set('machina'); null"); await sleep(400);
  await q(`(() => { window.wrizoCreateJournalPage(${J({ id: 'board-cast', pageType: 'board', text: 'People', boxes, createdAt: T, origin: 'loose', source: 'page' })}); window.wrizoFlushNow(); return null; })()`);
  await sleep(400);
  const openCard = async (id) => {
    await q("location.hash = '#/'"); await sleep(300); await q("location.hash = '#/page/board-cast'");
    await waitSoft(`!!document.querySelector('[data-box-id="${id}"]')`, 'the Board'); await sleep(900);
    const at = await q(`(() => { const r = document.querySelector('[data-box-id="${id}"]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + 14) }; })()`);
    await app.doubleClick(at.x, at.y);
    await waitSoft("!!document.querySelector('.board-popup-backdrop [role=\"dialog\"]')", 'the Card'); await sleep(700);
  };
  const seen = () => q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'); if (!d) return null; const f = d.querySelector('.wz-cf-face-open'); const s = f?.querySelector('[data-tried]'); const r = s?.getBoundingClientRect(), b = f?.getBoundingClientRect(); return { tried: !!s, paths: s ? s.querySelectorAll('path').length : 0, fits: s ? r.width <= b.width + 1 && r.height <= b.height + 1 : null, words: f?.textContent.trim() ?? null, rolled: d.querySelector('[data-rolled]')?.textContent.trim() ?? null }; })()");
  const stored = () => q("(() => { window.wrizoFlushNow(); return JSON.stringify(window.wrizoStoredBoxes('board-cast')); })()");

  await openCard('ilse');
  const before = await stored();
  await q(`window.wrizoTryOn?.(${J(somebody)}); null`); await sleep(1500);
  const on = await seen();
  await shot('portrait-tries-2560');
  ok('T1: the Portrait draws whoever is pointed at, whole on paper, with the Rolled tag by the word Person', !!on?.tried && on.paths > 3 && on.fits && /rolled/i.test(on.rolled ?? ''), J(on));
  await q('window.wrizoTryOn?.(null); null'); await sleep(900);
  const off = await seen();
  ok('T2: pointed away, her own letter is back, the tag is gone, and nothing is saved', !off.tried && off.words === 'B' && off.rolled === null && (await stored()) === before, J(off));
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);
  // the row under the Card opens the tray itself, and the tray's own pointing dresses the Portrait
  await openCard('ilse');
  const row = await q("(() => { const b = document.querySelector('.board-popup-backdrop [data-silhouettes-row]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), word: b.textContent.trim() }; })()");
  if (row) { await app.mouseMove(row.x, row.y); await app.mouseDown(row.x, row.y); await sleep(50); await app.mouseUp(row.x, row.y); }
  await waitSoft("!!document.querySelector('.wz-dice-tray:not([hidden]) [data-ppl-sheet]')", 'the tray'); await sleep(2500);
  const up = await q("(() => { const d = document.querySelector('.board-popup-backdrop [role=\"dialog\"]'), sheet = document.querySelector('.wz-dice-tray:not([hidden]) [data-ppl-sheet]'), tool = document.querySelector('[data-dice-tool=\"people\"]'); if (!d || !sheet) return { card: !!d, sheet: !!sheet }; const a = d.getBoundingClientRect(), b = sheet.getBoundingClientRect(); return { card: true, sheet: true, pressed: tool?.getAttribute('aria-pressed'), over: a.bottom > b.top + 2 && a.right > b.left && a.left < b.right, p: { x: Math.round(b.left + b.width * 0.3), y: Math.round(b.top + b.height * 0.6) } }; })()");
  if (up.p) { await app.mouseMove(up.p.x, up.p.y); await sleep(1500); }
  const dressed = await seen();
  await shot('portrait-from-tray-2560');
  ok('T4: the Silhouettes row opens the tray on its fifth tool, the Card still open above it, and whoever she points at stands in the Portrait', row?.word === 'Silhouettes' && up.card && up.sheet && up.pressed === 'true' && !up.over && !!dressed?.tried, J({ row: row?.word ?? null, up, dressed }));
  await app.mouseMove(5, 5); await sleep(500);
  await q("document.querySelector('.board-popup-done')?.click(); null"); await sleep(900);
  await openCard('abbey');
  await q(`window.wrizoTryOn?.(${J(somebody)}); null`); await sleep(900);
  const house = await seen();
  await q('window.wrizoTryOn?.(null); null');
  ok('T3: a House does not try a person on', !!house && !house.tried && house.rolled === null, J(house));
});

const failed = checks.filter((c) => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  [${String(c.detail).slice(0, 700)}]`);
const good = !failed.length && checks.length === WANT;
console.log(`\nPORTRAIT-TRIES VERIFY: ${good ? `PASS (${checks.length} checks)` : `FAIL - ${failed.length}/${checks.length} failed`}`);
process.exit(good ? 0 : 1);
